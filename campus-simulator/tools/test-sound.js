import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'

// Render each layer offline and measure it, then listen in on the built game.
const { outputFiles } = await build({
  stdin: { contents: "export { soundscape } from './src/sound.js'", resolveDir: '.' },
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'lib',
})
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal', '--mute-audio'],
})
try {
  const page = await browser.newPage()
  await page.addScriptTag({ content: outputFiles[0].text })
  const levels = await page.evaluate(async () => {
    async function render({ on = true, air = {}, move, seconds = 5 }) {
      const ctx = new OfflineAudioContext(1, 44100 * seconds, 44100),
        scape = lib.soundscape(ctx)
      scape.enable(on)
      const dt = 1 / 25
      const tick = () => {
        scape.ambience(dt, { rain: 0, snow: 0, busy: 0, birds: false, ...air })
        const still = {
          dt,
          dist: 0,
          run: false,
          crouch: 0,
          riding: false,
          airborne: false,
          sliding: false,
          wet: 0,
        }
        scape.move({ ...still, surface: () => 'pavement', ...move })
      }
      tick()
      for (let t = dt; t < seconds; t += dt) ctx.suspend(t).then(() => (tick(), ctx.resume()))
      const d = (await ctx.startRendering()).getChannelData(0)
      let peak = 0,
        sum = 0,
        jump = 0
      for (let i = 1; i < d.length; i++) {
        peak = Math.max(peak, Math.abs(d[i]))
        sum += d[i] * d[i]
        jump = Math.max(jump, Math.abs(d[i] - d[i - 1]))
      }
      // Count separate footfalls from 10 ms loudness blocks.
      let hits = 0,
        quiet = 9
      for (let i = 0; i + 441 < d.length; i += 441) {
        let loud = 0
        for (let j = 0; j < 441; j++) loud = Math.max(loud, Math.abs(d[i + j]))
        if (loud > 0.03 && quiet > 8) hits++
        quiet = loud > 0.02 ? 0 : quiet + 1
      }
      return { peak, rms: Math.sqrt(sum / d.length), jump, hits }
    }
    const walk = { dist: 3.55 / 25 },
      sprint = { dist: 8.2 / 25, run: true }
    const cases = {
      calm: {},
      rain: { air: { rain: 1 } },
      snow: { air: { snow: 1 } },
      crowd: { air: { busy: 1 } },
      birds: { air: { birds: true }, seconds: 12 },
      pavement: { move: walk },
      grass: { move: { ...walk, surface: () => 'grass' } },
      crunch: { move: { ...walk, surface: () => 'snow' } },
      sprint: { move: sprint },
      jumping: { move: { ...sprint, airborne: true } },
      bike: { move: { dist: 12 / 25, riding: true } },
      everything: { air: { rain: 1, busy: 1, birds: true }, move: { ...sprint, wet: 1 } },
      muted: { on: false, air: { rain: 1, busy: 1, birds: true }, move: sprint },
    }
    const out = {}
    for (const name in cases) out[name] = await render(cases[name])
    return out
  })
  for (const [name, { peak, rms, jump, hits }] of Object.entries(levels))
    console.log(
      name.padEnd(11),
      'peak',
      peak.toFixed(3),
      'rms',
      rms.toFixed(4),
      'jump',
      jump.toFixed(3),
      'hits',
      hits,
    )
  assert.equal(levels.muted.peak, 0)
  assert(levels.everything.peak < 0.7, 'no clipping')
  for (const name in levels) assert(levels[name].jump < 0.2, name + ' clicks')
  for (const name of ['rain', 'crowd', 'snow']) assert(levels[name].rms > levels.calm.rms * 1.3, name)
  assert(Math.abs(levels.jumping.rms / levels.calm.rms - 1) < 0.5, 'silent in the air')
  assert(levels.sprint.hits > levels.pavement.hits, 'running is faster')

  // Tap whatever reaches the speakers in the real game.
  await page.addInitScript(() => {
    localStorage.setItem('queensWalkV1', '{"weather":"Rain"}')
    const connect = AudioNode.prototype.connect
    window.contexts = 0
    window.AudioContext = class extends AudioContext {
      constructor() {
        super()
        window.contexts++
        window.tap = this.createAnalyser()
        window.tap.fftSize = 8192
      }
    }
    AudioNode.prototype.connect = function (to, ...rest) {
      if (to === this.context.destination && window.tap) connect.call(this, window.tap)
      return connect.call(this, to, ...rest)
    }
    window.loudness = () => {
      const d = new Float32Array(8192)
      window.tap.getFloatTimeDomainData(d)
      return Math.max(...d.map(Math.abs))
    }
  })
  await page.goto(process.argv[2] || new URL('../dist/index.html', import.meta.url).href)
  await page.waitForSelector('#enter:enabled')
  assert.equal(await page.evaluate(() => window.contexts), 0, 'nothing before a gesture')
  await page.click('#enter')
  await page.keyboard.down('w')
  await page.waitForFunction(() => window.loudness() > 0.03, null, { timeout: 15000 })
  await page.click('#sound')
  await page.waitForTimeout(900)
  assert((await page.evaluate(() => window.loudness())) < 1e-6, 'muted')
  await page.click('#sound')
  await page.waitForFunction(() => window.loudness() > 0.03, null, { timeout: 15000 })
  assert.equal(await page.evaluate(() => window.contexts), 1)
  console.log('Synthesised levels, gesture start and mute passed.')
} finally {
  await browser.close()
}
