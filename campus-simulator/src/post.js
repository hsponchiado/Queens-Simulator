import * as T from 'three'
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'

// Colour finish by time of day. Tints are multipliers for dark and bright areas. Glow starts at the
// threshold, which sits above sunlit snow by day and above moonlit snow at night.
const looks = [
  { dark: [0.95, 0.99, 1.08], bright: [1.03, 1, 0.95], saturation: 1.1, threshold: 1.2, glow: 0.3 },
  { dark: [0.95, 1, 1.07], bright: [1.02, 1.005, 0.97], saturation: 1.07, threshold: 1.25, glow: 0.25 },
  { dark: [0.95, 0.97, 1.09], bright: [1.04, 1, 0.94], saturation: 1.08, threshold: 1.25, glow: 0.6 },
  { dark: [0.94, 0.99, 1.08], bright: [1.04, 1, 0.94], saturation: 1.08, threshold: 0.5, glow: 0.28 },
]
const LEVELS = 5
// The scene is drawn in linear light, where pale fog would swallow dark buildings. Mix it by eye instead.
T.ShaderChunk.fog_fragment = T.ShaderChunk.fog_fragment.replace(
  'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',
  'gl_FragColor.rgb = mix( sqrt( max( gl_FragColor.rgb, 0. ) ), sqrt( fogColor ), fogFactor ); gl_FragColor.rgb *= gl_FragColor.rgb;',
)
const vertexShader = 'varying vec2 at; void main(){ at=uv; gl_Position=vec4(position.xy,1.,1.); }'

function pass(fragmentShader, uniforms, options = {}) {
  for (const key in uniforms) uniforms[key] = { value: uniforms[key] }
  return new FullScreenQuad(
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader: 'varying vec2 at;\n' + fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
      ...options,
    }),
  )
}

// Draws the scene to an antialiased texture, then adds contact shadows, glow and the colour finish.
// Low quality keeps only the colour finish.
export function post(renderer, scene, camera) {
  // Light brighter than white needs a floating point texture. Take the smallest one on offer.
  const float = renderer.extensions.has('EXT_color_buffer_float'),
    half = float || renderer.extensions.has('EXT_color_buffer_half_float'),
    plain = { colorSpace: T.SRGBColorSpace },
    deep = float
      ? { type: T.UnsignedInt101111Type, format: T.RGBFormat }
      : half
        ? { type: T.HalfFloatType }
        : plain
  const pixel = new T.Vector2(),
    size = new T.Vector2()
  let frame,
    contact,
    glow = [],
    rich

  const occlusion = pass(
    `uniform sampler2D depths; uniform vec2 pixel, lens; uniform float near, far;
    float reach(vec2 p){ float d=texture2D(depths,p).r; return near*far/(far-d*(far-near)); }
    // Work from the exact centres of depth texels, or flat walls seen at an angle turn streaky.
    vec3 place(vec2 p){ p=(floor(p/pixel*2.+.01)+.5)*pixel*.5; return vec3((p*2.-1.)*lens,1.)*reach(p); }
    void main(){
      vec3 p=place(at);
      if(p.z>75.){ gl_FragColor=vec4(1.,75.,0.,1.); return; }
      // Take the flatter neighbour on each side, so outlines do not bend the surface.
      vec3 r=place(at+vec2(pixel.x,0.))-p,l=p-place(at-vec2(pixel.x,0.));
      vec3 u=place(at+vec2(0.,pixel.y))-p,d=p-place(at-vec2(0.,pixel.y));
      vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
      if(dot(n,p)>0.) n=-n;
      // Sixteen turns in a 4 by 4 tile. The final pass averages exactly one tile.
      vec2 cell=mod(gl_FragCoord.xy,4.);
      float turn=(floor(cell.x)*4.+floor(cell.y))*.3927;
      float radius=.75+.03*p.z,wide=min(radius/p.z,.24),dark=0.;
      for(int i=0;i<7;i++){
        float s=(float(i)+.5)/7.,a=turn+float(i)*2.4;
        vec3 v=place(at+vec2(cos(a),sin(a))*s*wide*.5/lens)-p;
        float far2=dot(v,v);
        // Anything much further than the radius is a separate object in front and casts nothing here.
        dark+=max(dot(v,n)-.05-.001*p.z,0.)/(far2+.03)*max(1.-far2/(radius*radius),0.);
      }
      gl_FragColor=vec4(max(1.-dark*radius*.52,.3),p.z,0.,1.);
    }`,
    { depths: null, pixel, lens: new T.Vector2(), near: camera.near, far: camera.far },
  )
  const gather = pass(
    `uniform sampler2D map; uniform vec2 step1; uniform float threshold;
    vec4 light(vec2 o){
      vec3 c=min(texture2D(map,at+o*step1).rgb,vec3(6.)); float b=max(c.r,max(c.g,c.b));
      // Weigh single bright pixels down so that they do not flicker.
      float w=1./(1.+b);
      return vec4(c*smoothstep(threshold,threshold*1.5,b)*w,w);
    }
    void main(){
      vec4 sum=light(vec2(-1.))+light(vec2(1.))+light(vec2(-1.,1.))+light(vec2(1.,-1.));
      gl_FragColor=vec4(sum.rgb/sum.a,1.);
    }`,
    { map: null, step1: new T.Vector2(), threshold: 1 },
  )
  const shrink = pass(
    `uniform sampler2D map; uniform vec2 step1;
    void main(){
      vec4 o=vec4(step1,-step1);
      gl_FragColor=(texture2D(map,at)*4.+texture2D(map,at+o.xy)+texture2D(map,at+o.zy)
        +texture2D(map,at+o.xw)+texture2D(map,at+o.zw))*.125;
    }`,
    { map: null, step1: new T.Vector2() },
  )
  const spread = pass(
    `uniform sampler2D map; uniform vec2 step1;
    void main(){
      vec4 o=vec4(step1,-step1); vec2 q=vec2(0.);
      gl_FragColor=((texture2D(map,at+o.xy)+texture2D(map,at+o.zy)+texture2D(map,at+o.xw)+texture2D(map,at+o.zw))*2.
        +texture2D(map,at+vec2(o.x*2.,0.))+texture2D(map,at+vec2(o.z*2.,0.))
        +texture2D(map,at+vec2(0.,o.y*2.))+texture2D(map,at+vec2(0.,o.w*2.)))*.06;
    }`,
    { map: null, step1: new T.Vector2() },
    { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor },
  )
  const finish = pass(
    `uniform sampler2D map, contact, glow; uniform vec2 tile; uniform vec3 dark, bright;
    uniform float saturation, strength, threshold;
    void main(){
      vec3 c=texture2D(map,at).rgb;
      #ifdef RICH
      // Average one tile of contact shadow, keeping to surfaces at the same distance.
      vec2 mid=texture2D(contact,at).rg,corner=floor(at/tile+.5)*tile; vec4 o=vec4(tile,-tile);
      vec2 near=vec2(0.); vec2 taps[4]; taps[0]=o.xy; taps[1]=o.zy; taps[2]=o.xw; taps[3]=o.zw;
      for(int i=0;i<4;i++){
        vec2 t=texture2D(contact,corner+taps[i]).rg;
        near+=vec2(t.x,1.)*clamp(2.-abs(t.y-mid.y)*2.5/(1.+mid.y*.08),.001,1.);
      }
      float shade=near.x/near.y;
      // Lamps and lit windows keep their light, and distance fades the effect.
      shade=mix(shade,1.,max(smoothstep(threshold,threshold*1.5,max(c.r,c.g)),smoothstep(30.,70.,mid.y)));
      // Blades of grass and leaves would turn it into blotches.
      shade=mix(shade,1.,.85*smoothstep(.35,.7,(c.g-c.b)/max(dot(c,vec3(.33)),.001)));
      c*=mix(vec3(shade),vec3(1.),(1.-shade)*vec3(0.,.04,.12));
      c+=texture2D(glow,at).rgb*strength*(1.-min(c,.9));
      #endif
      float level=dot(c,vec3(.2126,.7152,.0722));
      c=max(mix(vec3(level),c,saturation),0.);
      c*=mix(dark,bright,smoothstep(.02,.6,level));
      // Round off the brightest light instead of clipping it.
      c=mix(c,.8+.24*(1.-exp((.8-c)/.24)),step(.8,c));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      // A little noise hides steps in smooth skies.
      gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
    }`,
    {
      map: null,
      contact: null,
      glow: null,
      tile: new T.Vector2(),
      dark: new T.Color(),
      bright: new T.Color(),
      saturation: 1,
      strength: 0,
      threshold: 1,
    },
  )
  function draw(quad, target) {
    renderer.setRenderTarget(target)
    quad.render(renderer)
  }
  function release() {
    frame?.depthTexture?.dispose()
    for (const target of [frame, contact, ...glow]) target?.dispose()
    contact = undefined
    glow = []
  }
  return {
    look(period) {
      const { dark, bright, saturation, threshold, glow } = looks[period],
        u = finish.material.uniforms
      u.dark.value.setRGB(...dark)
      u.bright.value.setRGB(...bright)
      u.saturation.value = saturation
      u.strength.value = glow
      u.threshold.value = gather.material.uniforms.threshold.value = threshold
    },
    resize(quality) {
      renderer.getDrawingBufferSize(size)
      release()
      rich = quality >= 1
      const { x: w, y: h } = size
      // Low quality has no use for light brighter than white, so half the memory will do.
      frame = new T.WebGLRenderTarget(w, h, {
        samples: 4,
        ...(rich ? deep : plain),
        ...(rich && { depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }),
      })
      const u = finish.material.uniforms
      u.map.value = frame.texture
      if (rich === !finish.material.defines.RICH) {
        finish.material.defines = rich ? { RICH: 1 } : {}
        finish.material.needsUpdate = true
      }
      u.contact.value = u.glow.value = null
      if (!rich) return
      const part = (n, options) =>
        new T.WebGLRenderTarget(Math.ceil(w / n), Math.ceil(h / n), { ...options, depthBuffer: false })
      contact = part(2, { type: half ? T.HalfFloatType : T.UnsignedByteType })
      glow = Array.from({ length: LEVELS }, (_, i) => part(4 << i, deep))
      occlusion.material.uniforms.depths.value = frame.depthTexture
      pixel.set(2 / w, 2 / h)
      u.tile.value.set(1 / contact.width, 1 / contact.height)
      u.contact.value = contact.texture
      u.glow.value = glow[0].texture
      gather.material.uniforms.map.value = frame.texture
      gather.material.uniforms.step1.value.set(1 / w, 1 / h)
    },
    render() {
      renderer.setRenderTarget(frame)
      renderer.render(scene, camera)
      if (rich) {
        const tall = Math.tan((camera.fov * Math.PI) / 360)
        occlusion.material.uniforms.lens.value.set(tall * camera.aspect, tall)
        draw(occlusion, contact)
        draw(gather, glow[0])
        for (let i = 1; i < LEVELS; i++) {
          shrink.material.uniforms.map.value = glow[i - 1].texture
          shrink.material.uniforms.step1.value.set(1 / glow[i - 1].width, 1 / glow[i - 1].height)
          draw(shrink, glow[i])
        }
        renderer.autoClear = false
        for (let i = LEVELS - 1; i > 0; i--) {
          spread.material.uniforms.map.value = glow[i].texture
          spread.material.uniforms.step1.value.set(0.5 / glow[i].width, 0.5 / glow[i].height)
          draw(spread, glow[i - 1])
        }
        renderer.autoClear = true
      }
      draw(finish, null)
    },
  }
}
