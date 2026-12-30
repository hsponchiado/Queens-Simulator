// Distance haze. Far things fade into the very part of the sky that stands behind them.
import * as T from 'three'

// Plain arrays are shared, not copied, when three.js sets up a material, so one write reaches them all.
const top = new Float32Array(3),
  glow = new Float32Array(3),
  sun = new Float32Array(3)
for (const { uniforms } of Object.values(T.ShaderLib))
  if (uniforms.fogColor)
    Object.assign(uniforms, { hazeTop: { value: top }, hazeGlow: { value: glow }, hazeSun: { value: sun } })

function swap(chunk, from, to) {
  if (!T.ShaderChunk[chunk].includes(from)) throw new Error('Cannot change ' + chunk)
  T.ShaderChunk[chunk] = T.ShaderChunk[chunk].replace(from, to)
}
// Measure to the point itself, not along the view, or the haze would shift with every turn of the head.
swap('fog_pars_vertex', 'varying float vFogDepth;', 'varying vec3 vHaze;')
swap('fog_vertex', 'vFogDepth = - mvPosition.z;', 'vHaze = mvPosition.xyz * mat3( viewMatrix );')
swap(
  'fog_pars_fragment',
  'varying float vFogDepth;',
  'uniform vec3 hazeTop, hazeGlow, hazeSun; varying vec3 vHaze;',
)
// The cube keeps the near and middle distance clear and still hides the edge of the world.
swap(
  'fog_fragment',
  'float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );',
  'float hazeFar = length( vHaze ), hazeDeep = fogDensity * hazeFar;',
)
// The scene is drawn in linear light, where pale fog would swallow dark buildings. Mix it by eye instead.
// The colour follows the dome in outdoors.js. Up close there is nothing to see, so skip the work.
swap(
  'fog_fragment',
  'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',
  `if ( hazeDeep > .12 ) {
    vec3 hazeWay = vHaze / hazeFar;
    // A little mist far out on the ground softens the horizon.
    hazeDeep *= 1. + .7 * max( 1. - abs( hazeWay.y + .008 ) * 45., 0. ) * smoothstep( 130., 240., hazeFar );
    float hazeUp = max( hazeWay.y, 0. ), hazeNear = max( dot( hazeWay, hazeSun ), 0. );
    hazeNear *= hazeNear * hazeNear;
    vec3 haze = mix( fogColor, hazeTop, 1. - exp( - 3.6 * hazeUp ) ) + hazeGlow * hazeNear * hazeNear * ( 1. - hazeUp );
    gl_FragColor.rgb = mix( sqrt( max( gl_FragColor.rgb, 0. ) ), sqrt( haze ), 1. - exp( - hazeDeep * hazeDeep * hazeDeep ) );
    gl_FragColor.rgb *= gl_FragColor.rgb;
  }`,
)

export function haze({ zenith, sunColor, sunDir, night, cover }) {
  zenith.value.toArray(top)
  sunDir.value.toArray(sun)
  sunColor.value.toArray(glow)
  const strength = 0.16 * (1 - night.value * 0.75) * (1 - cover.value)
  for (let i = 0; i < 3; i++) glow[i] *= strength
}
