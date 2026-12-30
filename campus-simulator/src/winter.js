import { polished, wetGround } from './shine.js'
import { lit } from './night.js'
// How much snow lies on the campus, and 1 while the trees are bare.
export const snow = { value: 0 }
export const bare = { value: 0 }
export const SNOW = 'vec3(.8,.85,.93)'
export const snowNoise = `
uniform float snow;
float drifts(vec2 p){
  return .5+.25*sin(p.x*.9+1.7*sin(p.y*.7))+.25*sin(p.y*1.3+1.9*sin(p.x*.53));
}
`
// Settle snow on every surface that faces up, using the side turned to the camera.
export function frost(shader) {
  shader.uniforms.snow = snow
  shader.fragmentShader =
    snowNoise +
    shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
if(snow>0.){
  float up=dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
  vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
  diffuseColor.rgb=mix(diffuseColor.rgb,${SNOW},snow*smoothstep(.3,.6,up+.12*drifts(at.xz*2.))*.94);
}`,
    )
  lit(shader)
  polished(shader)
}
// Lawns lie under snow. Paving is ploughed, with drifts left along the edges. c is the painted
// colour, lawn is 1 on grass and edge is the share of grass nearby.
export const snowGround = `
vec3 snowGround(vec3 c,float lawn,float edge,vec2 p){
  float d=drifts(p*.55)*.6+drifts(p.yx*1.9)*.4;
  float kept=smoothstep(.35,.9,edge*1.25+d*.6);
  vec3 cleared=c*mix(1.,.86,snow);
  return mix(cleared,${SNOW}*(.95+.07*d),snow*max(lawn,kept*.96));
}
`
export const lawnAt = `
float lawnAt(vec3 c){ return smoothstep(.018,.095,c.g-c.r)*smoothstep(.04,.15,c.g-c.b); }
// Yellowed grass counts as well when snow falls on it.
float grassAt(vec3 c){ return smoothstep(-.06,-.01,c.g-c.r)*smoothstep(.03,.1,c.g-c.b); }
`
// Ground that is only a painted map, as on West Campus.
export function snowyMap(shader) {
  shader.uniforms.snow = snow
  shader.fragmentShader =
    snowNoise +
    snowGround +
    lawnAt +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
if(snow>0.){
  float edge=grassAt(diffuse);
  #if defined(PAVED)
  edge=snowEdge;
  #elif defined(USE_MAP)
  edge=grassAt(textureLod(map,vMapUv,4.).rgb);
  #endif
  vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
  diffuseColor.rgb=snowGround(diffuseColor.rgb,grassAt(diffuseColor.rgb),edge,at.xz);
}`,
    )
  wetGround(shader)
}
