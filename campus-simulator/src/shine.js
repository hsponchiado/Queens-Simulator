// Everything that catches the light: glass, metal, wet paving, puddles and snow crystals.
// Each reflects a small painted version of the sky rather than the real scene.
import { Color, MathUtils, Vector3 } from 'three'
import { lampUniforms, lamplight } from './night.js'

const shared = {
  skyTop: { value: new Color() },
  skyEdge: { value: new Color() },
  skySun: { value: new Color() },
  skySunDir: { value: new Vector3(0, 1, 0) },
  skyCloud: { value: new Color() },
  skyCover: { value: 0 },
  skyNight: { value: 0 },
  skyTime: { value: 0 },
  // How wet the ground is, how hard it rains, and 0 on low quality.
  wet: { value: 0 },
  drops: { value: 0 },
  fine: { value: 1 },
}
export const wetness = shared.wet
const { drops, fine } = shared

// Reflections read the colours of the sky dome itself, so they always match the hour.
export function reflectSky({ zenith, horizon, sunColor, sunDir, cloudColor, night, wind }) {
  shared.skyTop.value = zenith.value
  shared.skyEdge.value = horizon.value
  shared.skySun.value = sunColor.value
  shared.skySunDir.value = sunDir.value
  shared.skyCloud.value = cloudColor.value
  shared.skyNight = night
  shared.skyTime = wind
}

// Paving darkens first and then puddles spread. Drying takes longer and runs the other way.
let arrived = false
export function soak(dt, { rain, cover }, quality) {
  if (!arrived) wetness.value = rain
  arrived = true
  wetness.value = MathUtils.clamp(wetness.value + dt * (rain > 0.3 ? 1 / 14 : -1 / 40), 0, 1)
  drops.value = rain
  shared.skyCover.value = cover
  fine.value = Number(quality >= 1)
}

const declare = `
uniform vec3 skyTop,skyEdge,skySun,skySunDir,skyCloud;
uniform float skyCover,skyNight,skyTime,wet,drops,fine;
float speck(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float blotch(vec2 p){
  vec2 i=floor(p),f=p-i; f*=f*(3.-2.*f);
  return mix(mix(speck(i),speck(i+vec2(1.,0.)),f.x),mix(speck(i+vec2(0.,1.)),speck(i+1.),f.x),f.y);
}
// The dome of outdoors.js in short: clouds in soft blobs and a dark band of trees and roofs.
vec3 mirrorSky(vec3 d,float skyline){
  float h=max(d.y,0.),s=max(dot(d,skySunDir),0.);
  vec3 k=mix(skyEdge,skyTop,1.-exp(-4.6*h));
  k+=skySun*(pow(s,6.)*.14*(1.-h)+pow(s,90.)*.45)*(1.-.75*skyNight)*(1.-skyCover);
  float puff=blotch(d.xz/(h+.25)*2.3+skyTime*.01);
  k=mix(k,skyCloud,smoothstep(.45,.85,puff)*smoothstep(.02,.25,h)*.5*(1.-.5*skyNight));
  float roofs=.1+.05*sin(d.x*11.+1.7*sin(d.z*7.))+.03*sin(d.z*29.);
  return mix(k,k*vec3(.3,.36,.4),skyline*smoothstep(roofs+.03,roofs-.03,d.y));
}
`
// World position, normal and view direction, for the code that follows.
const setting = `
  vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
  vec3 up=normalize(normal*mat3(viewMatrix));
  vec3 eye=normalize(vViewPosition*mat3(viewMatrix));
`
// Panes: old glass is never quite flat. Lit rooms outshine the reflection.
const pane = `
  vec3 n=normalize(up+.022*sin(at.yzx*vec3(1.9,2.3,2.1)+at.zxy*1.3));
  float bend=1.-max(dot(n,eye),0.);
  float lit=min(1.,1.5*max(totalEmissiveRadiance.r-totalEmissiveRadiance.b,0.));
  float mirror=(.13+.6*bend*bend*bend)*(1.-.85*lit);
  // A broad slanted glint slides over the pane as the eye moves.
  float glint=smoothstep(.55,.95,sin((at.y*.9+at.x+at.z)*.6+dot(eye.xz,vec2(5.,-4.))));
  mirror+=.13*glint*(1.-lit);
  vec3 seen=mirrorSky(reflect(-eye,n),1.)*vec3(.84,.92,.98);
`
// Crystals wink as the eye moves, and fade out before they shrink to a pixel. The snow uniform is
// the one that winter.js and fields.js declare.
const sparkle = `
  if(snow>0.&&fine>0.){
    vec2 q=at.xz*6.;
    mat2 grid=mat2(dFdx(q),dFdy(q));
    float white=smoothstep(.5,.66,min(diffuseColor.r,diffuseColor.b))*smoothstep(.5,.8,up.y);
    float near=white*(1.-smoothstep(9.,20.,length(vViewPosition)))*(1.-smoothstep(.2,.45,max(length(grid[0]),length(grid[1]))));
    if(near>0.){
      vec2 cell=floor(q);
      float r=speck(cell);
      vec2 crystal=.5+.3*vec2(sin(r*90.),cos(r*70.));
      // Measured in pixels, so a crystal is always a small round point.
      float point=smoothstep(1.7,.3,length(inverse(grid)*(fract(q)-crystal)));
      float wink=smoothstep(.75,1.,sin(r*400.+dot(eye,vec3(31.,17.,23.))*1.5));
      vec3 light=reflectedLight.directDiffuse+totalEmissiveRadiance*.8;
      outgoingLight+=min(light*1.2,vec3(.7))*wink*point*near*snow;
    }
  }
`
// Skips the work wherever the condition says that nothing shines.
// Lake Ontario: open sky on slow waves, which flatten out in the distance.
const waves = `
  vec3 n=up;
  n.xz+=vec2(sin(at.x*.5+at.z*.9+skyTime*1.1),sin(at.z*.7-at.x*.3+skyTime*.8))*.07/(1.+length(vViewPosition)*.03);
  n=normalize(n);
  vec3 d=reflect(-eye,n);
  d.y=abs(d.y);
  float bend=1.-max(dot(n,eye),0.);
  outgoingLight=mix(outgoingLight,mirrorSky(d,0.),lake*(.1+.65*bend*bend*bend));
`
function add(shader, when, code) {
  Object.assign(shader.uniforms, shared)
  shader.fragmentShader =
    declare +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `if(${when}){${setting}${code}}\n#include <opaque_fragment>`,
    )
}
// mask is a GLSL expression, 1 on the panes.
export function glassy(shader, mask = '1.') {
  add(
    shader,
    mask + '>0.',
    `${pane}
  outgoingLight=mix(outgoingLight,seen,mirror*${mask});`,
  )
}
// The bluish colours of the window atlas are glass, the rest is frame and stone.
export const atlasGlass = 'smoothstep(.005,.036,diffuseColor.b-diffuseColor.r)'

// Painted colours that stand for car windows and bare metal in the shared batches.
const glossy = [
  [0x304c62, 1],
  ...[0x293241, 0xffc72e, 0xfffbed, 0xb8c4cc, 0xd9dee0, 0xc5cbd0, 0xb2bfc7].map((k) => [k, 0.35]),
]
const glossOf = glossy
  .map(([hex, amount]) => {
    const { r, g, b } = new Color(hex)
    return `if(distance(vColor.rgb,vec3(${[r, g, b].map((v) => v.toFixed(5))}))<.002) vGloss=${amount.toFixed(2)};`
  })
  .join('\n')
export function polished(shader) {
  shader.vertexShader =
    'varying float vGloss;\n' +
    shader.vertexShader.replace(
      '#include <color_vertex>',
      `#include <color_vertex>
vGloss=0.;
#ifdef USE_COLOR
${glossOf}
#endif`,
    )
  add(
    shader,
    'vGloss>0.||wet>0.',
    `
  float wetTop=wet*smoothstep(.4,.9,up.y);
  outgoingLight*=1.-.3*wetTop;
  float gloss=max(vGloss,wetTop*.3);
  if(gloss>.01){${pane}
    outgoingLight=mix(outgoingLight,seen,mirror*gloss);
  }`,
  )
  shader.fragmentShader = 'varying float vGloss;\n' + shader.fragmentShader
}

// Ground painted with a map: roads and paths get wet, lawns and pitches do not. Set shore
// where the map holds the lake.
export function wetGround(shader, shore) {
  lampUniforms(shader)
  add(
    shader,
    'wet>0.||snow*fine>0.&&length(vViewPosition)<20.' + (shore ? '||vMapUv.y<.27' : ''),
    `
  vec3 k=diffuse;
  #ifdef USE_MAP
  k=textureLod(map,vMapUv,1.5).rgb;
  #endif
  float lake=smoothstep(.2,.35,k.b-k.r);
  if(lake>0.){${waves}}
  if(wet>0.){
    // Grass is green or yellowed; ploughed drifts are white.
    float paved=1.-smoothstep(-.09,-.02,k.g-k.r)*smoothstep(.03,.1,k.g-k.b);
    paved*=1.-lake;
    paved*=1.-snow*smoothstep(.5,.66,min(diffuseColor.r,diffuseColor.b));
    if(paved>0.){
      float far=length(vViewPosition),puddle=0.,rings=0.;
      vec3 n=up;
      if(fine>0.&&far<90.){
        float bowl=blotch(at.xz*.45)*.68+blotch(at.xz*1.1+7.)*.32;
        float level=mix(.95,.62,smoothstep(.3,1.,wet));
        puddle=smoothstep(level,level+.05,bowl)*smoothstep(.985,.997,up.y)*smoothstep(.4,.9,paved);
        // Rings spread from drops that land on a jittered grid.
        if(puddle*drops>0.&&far<22.)
          for(float i=0.;i<2.;i++){
            vec2 q=at.xz*2.1+i*.5,c=floor(q);
            float r=speck(c+i*19.),t=fract(skyTime*(.8+.5*r)+r*9.);
            vec2 p=fract(q)-.5-.22*vec2(sin(r*70.),cos(r*50.));
            float l=length(p),ring=smoothstep(.07,0.,abs(l-t*.34))*(1.-t);
            ring*=drops*(1.-smoothstep(9.,22.,far));
            n.xz+=p/(l+.01)*ring*.1;
            rings+=ring;
          }
        n.xz+=.006*sin(at.zx*3.1+skyTime*1.3);
        n=normalize(n);
      }
      float bend=1.-max(dot(n,eye),0.);
      vec3 d=reflect(-eye,n);
      d.y=abs(d.y);
      outgoingLight*=1.-paved*mix(.44*wet,.7,puddle);
      float mirror=paved*mix(wet*(.03+.4*pow(bend,5.)),.26+.6*bend*bend,puddle);
      vec3 seen=mirrorSky(d,puddle*.7)*(1.+.45*rings);
      // Follow the reflected ray up to the height of the lantern there and measure how near it passes.
      if(lampGlow>0.){
        float steep=max(d.y,.05);
        vec4 lamp=nearestLamp(at.xz+d.xz*5./steep);
        if(lamp.w>0.){
          vec2 off=at.xz+d.xz*max(lamp.y-at.y,0.)/steep-lamp.xz;
          // Wet ground stretches each light towards the viewer.
          vec2 to=normalize(eye.xz+1e-5);
          float miss=length(vec2(dot(off,to)*.35,to.x*off.y-to.y*off.x));
          seen+=vec3(1.,.62,.25)*lampGlow*smoothstep(28.,16.,length(off))*mix(.5*exp(-miss*.32),1.2*exp(-miss*miss*1.6)+.25*exp(-miss*.5),puddle);
        }
      }
      outgoingLight=mix(outgoingLight,seen,mirror);
    }
  }${sparkle}`,
  )
  shader.fragmentShader = lamplight + shader.fragmentShader
}
