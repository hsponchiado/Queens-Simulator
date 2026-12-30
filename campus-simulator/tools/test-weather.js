import assert from 'node:assert/strict'
import * as T from 'three'
import { autoWeather, conditions, weather } from '../src/weather.js'

const hour = 3600000
const months = Array.from({ length: 12 }, () => ({ Clear: 0, Cloudy: 0, Rain: 0, Snow: 0, all: 0 }))
for (let t = Date.UTC(2020, 0, 1, 6); t < Date.UTC(2040, 0, 1); t += 4 * hour) {
  const sky = autoWeather(t)
  assert(conditions.includes(sky))
  const tally = months[new Date(t - 5 * hour).getUTCMonth()]
  tally[sky]++
  tally.all++
}
months.forEach((m, i) => {
  const share = (sky) => m[sky] / m.all
  assert(share('Clear') + share('Cloudy') > 0.7, 'month ' + (i + 1))
  assert(share('Rain') > 0.01 && share('Rain') < 0.22)
  if (i > 3 && i < 10) assert.equal(m.Snow, 0, 'no snow in month ' + (i + 1))
  if (i < 2 || i === 11) assert(share('Snow') > 0.1)
})
assert(months[6].Clear / months[6].all > 0.6)

// The same Kingston block gives everyone the same sky, whatever their own time zone.
for (const [day, offset] of [
  ['2026-01-15', '-05:00'],
  ['2026-07-15', '-04:00'],
]) {
  const block = (time) => autoWeather(Date.parse(`${day}T${time}${offset}`))
  for (const start of ['00', '04', '08', '12', '16', '20'])
    assert.equal(block(start + ':00:00'), block(String(Number(start) + 3).padStart(2, '0') + ':59:59'))
}
console.log(
  months
    .map((m, i) => i + 1 + ': ' + conditions.map((c) => Math.round((100 * m[c]) / m.all)).join('/'))
    .join('  '),
)
console.log('Automatic weather passed (clear/cloudy/rain/snow percent by month).')

// The weather is a layer: hours of it never wear away the light underneath.
const scene = new T.Scene(),
  sun = new T.DirectionalLight(),
  ambient = new T.HemisphereLight()
scene.fog = new T.FogExp2(0, 1)
const skyMat = { uniforms: { cloudOpacity: { value: 1 }, cover: { value: 0 } } }
for (const key of ['zenith', 'horizon', 'cloudColor', 'cloudShade'])
  skyMat.uniforms[key] = { value: new T.Color() }
const layer = weather(scene, { ambient, sun, skyMat })
function light() {
  skyMat.uniforms.zenith.value.set(0x2789e1)
  skyMat.uniforms.horizon.value.set(0xfff2d2)
  scene.fog.color.set(0xfff2d2)
  sun.intensity = 2
  ambient.intensity = 1.5
  layer.capture()
}
const run = (name, resetDensity) => {
  layer.set(name)
  for (let i = 0; i < 1500; i++) {
    if (resetDensity) scene.fog.density = 0.006
    layer.update(0.05, false)
  }
  return [sun.intensity, scene.fog.density, scene.fog.color.getHex(), skyMat.uniforms.zenith.value.getHex()]
}
scene.fog.density = 0.006
light()
const clear = run('Clear', true)
assert.deepEqual(clear, [2, 0.006, 0xfff2d2, 0x2789e1])
const wet = run('Rain', true)
assert(wet[0] < 0.4 && wet[1] > 0.009)
light()
assert.deepEqual(run('Rain', false), wet)
const back = run('Clear', false)
assert(Math.abs(back[0] - 2) < 1e-6 && Math.abs(back[1] - 0.006) < 1e-6 && back[2] === 0xfff2d2)
console.log('Weather layer never compounds.')

// Paving starts as wet as the weather, soaks up in rain and dries more slowly.
const { soak, wetness } = await import('../src/shine.js')
const dry = { rain: 0, cover: 0 },
  rainy = { rain: 1, cover: 1 }
function until(level, sky) {
  let seconds = 0
  for (; Math.abs(wetness.value - level) > 0.001 && seconds < 200; seconds += 0.05) soak(0.05, sky, 1.25)
  return seconds
}
soak(0, rainy, 1.25)
assert.equal(wetness.value, 1)
const drying = until(0, dry),
  soaking = until(1, rainy)
assert(soaking > 8 && soaking < 25 && drying > 2 * soaking && drying < 80)
console.log('Paving soaks and dries.')
