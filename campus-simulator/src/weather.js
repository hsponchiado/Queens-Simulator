import * as T from 'three'
import { kingstonDate } from './kingston.js'

export const conditions = ['Clear', 'Cloudy', 'Rain', 'Snow']

// Chance of cloud, rain and snow by month. The rest is clear.
const odds = [
  [0.32, 0.04, 0.2],
  [0.3, 0.04, 0.18],
  [0.3, 0.1, 0.1],
  [0.27, 0.16, 0.02],
  [0.24, 0.13, 0],
  [0.2, 0.12, 0],
  [0.17, 0.1, 0],
  [0.18, 0.1, 0],
  [0.22, 0.12, 0],
  [0.26, 0.15, 0],
  [0.32, 0.14, 0.06],
  [0.34, 0.06, 0.16],
]
// Simulated, not a forecast. Every player gets the same four-hour block of weather.
export function autoWeather(now) {
  const { year, month, day, minutes } = kingstonDate(now)
  let h = ((year * 12 + month) * 31 + day) * 6 + Math.floor(minutes / 240)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  const roll = ((h ^ (h >>> 16)) >>> 0) / 4294967296
  const [cloudy, rain, snow] = odds[month - 1]
  if (roll < snow) return 'Snow'
  if (roll < snow + rain) return 'Rain'
  return roll < snow + rain + cloudy ? 'Cloudy' : 'Clear'
}

const moods = {
  Clear: { cover: 0, light: 1, sun: 1, ambient: 1, fog: 1, rain: 0, snow: 0 },
  Cloudy: { cover: 0.75, light: 1.15, sun: 0.34, ambient: 1, fog: 1.2, rain: 0, snow: 0 },
  Rain: { cover: 0.95, light: 0.95, sun: 0.12, ambient: 0.86, fog: 1.6, rain: 1, snow: 0 },
  Snow: { cover: 0.9, light: 1.3, sun: 0.2, ambient: 1.05, fog: 1.75, rain: 0, snow: 1 },
}

// A layer over the time of day. light() sets base values, then calls capture().
export function weather(scene, { ambient, sun, skyMat }) {
  const { zenith, horizon, cloudColor, cloudShade, cloudOpacity, cover } = skyMat.uniforms
  const tinted = [
    // colour, share of cloud grey, brightness of that grey
    [zenith.value, 1, 1.05],
    [horizon.value, 1, 0.6],
    [scene.fog.color, 1, 0.6],
    [cloudColor.value, 1, 0.78],
    [cloudShade.value, 1, 1],
    [sun.color, 0.8, 1],
    [ambient.color, 0.5, 1],
  ].map(([color, share, level]) => ({ color, share, level, base: color.clone() }))
  const now = { ...moods.Clear }
  const rain = particles(scene, 6500, [30, 18, 30], [1.6, -17, 0.9], true)
  const snow = particles(scene, 7000, [32, 16, 32], [0.7, -1.35, 0.35], false)
  const grey = new T.Color()
  let target,
    sunBase,
    ambientBase,
    densityBase,
    density,
    open = 1
  return {
    now,
    set(name) {
      // Arrive in the weather, then drift between conditions.
      if (!target) Object.assign(now, moods[name])
      target = moods[name]
    },
    capture() {
      for (const item of tinted) item.base.copy(item.color)
      sunBase = sun.intensity
      ambientBase = ambient.intensity
    },
    update(dt, sheltered) {
      for (const key in now) now[key] = T.MathUtils.damp(now[key], target[key], 0.9, dt)
      open = T.MathUtils.damp(open, sheltered ? 0 : 1, 4, dt)
      for (const { color, share, level, base } of tinted) {
        const shine = 0.2126 * base.r + 0.7152 * base.g + 0.0722 * base.b,
          light = shine * level * now.light
        grey.setRGB(0.9 * light, light, 1.13 * light)
        // Dark skies keep some of their blue.
        color.copy(base).lerp(grey, now.cover * share * Math.min(1, 0.5 + 2 * shine))
      }
      sun.intensity = sunBase * now.sun
      ambient.intensity = ambientBase * now.ambient
      // Whoever set the density last supplied the base, unless that was us.
      if (scene.fog.density !== density) densityBase = scene.fog.density
      scene.fog.density = density = densityBase * now.fog
      cover.value = now.cover
      cloudOpacity.value = 1 - 0.45 * now.cover
      rain(dt, now.rain * open, scene.fog.color, 0.42)
      snow(dt, now.snow * open, scene.fog.color, 0.8)
    },
  }
}

// A box of drops wrapped around the camera. Each drop keeps its place in the
// world, so walking and turning move through the weather instead of dragging it.
function particles(scene, count, size, velocity, streaks) {
  const box = new T.Vector3(...size),
    fall = new T.Vector3(...velocity)
  const geometry = new T.InstancedBufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  const seeds = new Float32Array(count * 3)
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random()
  geometry.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 3))
  geometry.instanceCount = count
  const uniforms = {
    box: { value: box },
    drift: { value: new T.Vector3() },
    fall: { value: fall },
    time: { value: 0 },
    amount: { value: 0 },
    pixels: { value: 800 },
    color: { value: new T.Color() },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    defines: streaks ? { STREAKS: 1 } : {},
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
    uniform vec3 box, drift, fall; uniform float time, amount, pixels;
    attribute vec3 seed; varying vec2 p; varying float a;
    void main(){
      vec3 c = seed * box + drift;
      #ifndef STREAKS
      c.xz += .45 * sin(time * (.6 + seed.yz) + seed.zx * 40.);
      #endif
      c = mod(c - cameraPosition, box) - .5 * box;
      vec3 v = mat3(viewMatrix) * c;
      float d = length(c);
      p = position.xy;
      a = amount * smoothstep(1.4, 4.5, d) * (1. - smoothstep(.34, .49, length(c.xz) / box.x))
        * (1. - smoothstep(.36, .49, abs(c.y) / box.y));
      // Never thinner than a pixel: fade instead, so distant drops do not flicker.
      float pixel = 2. * d / (projectionMatrix[1][1] * pixels);
      #ifdef STREAKS
      float w = max(.0065, .6 * pixel);
      a *= .0065 / w * .5 + .5;
      vec3 along = mat3(viewMatrix) * fall * (.013 + .008 * seed.x);
      v += along * p.y + normalize(cross(along, v) + 1e-5) * p.x * w;
      #else
      float w = max(.02 + .026 * seed.x * seed.x, 1.1 * pixel);
      v.xy += p * w;
      #endif
      gl_Position = projectionMatrix * vec4(v, 1.);
    }`,
    fragmentShader: `
    uniform vec3 color; varying vec2 p; varying float a;
    void main(){
      #ifdef STREAKS
      float shape = (1. - p.x * p.x) * smoothstep(1., -.2, abs(p.y));
      #else
      float shape = smoothstep(1., .35, length(p));
      #endif
      gl_FragColor = vec4(color, a * shape);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 5
  mesh.visible = false
  mesh.onBeforeRender = (renderer) => (uniforms.pixels.value = renderer.domElement.height)
  scene.add(mesh)
  const drift = uniforms.drift.value
  return (dt, amount, light, lift) => {
    mesh.visible = amount > 0.01
    uniforms.amount.value = amount * (streaks ? 0.65 : 0.95)
    uniforms.time.value += dt
    drift.addScaledVector(fall, dt)
    for (const axis of ['x', 'y', 'z']) drift[axis] %= box[axis]
    // Catch the light of the sky so the drops belong to the hour.
    uniforms.color.value.copy(light).lerp(white, lift * (0.15 + 0.85 * Math.min(1, light.g * 1.8)))
  }
}
const white = new T.Color(1, 1, 1)
