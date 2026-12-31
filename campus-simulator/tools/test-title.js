// The title screen: outfit, daily lines, layout, and the glide from the title into the game.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--mute-audio'] })
const errors = []
async function open([width, height], save, options = {}) {
  const page = await browser.newPage({ viewport: { width, height }, ...options })
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.stack))
  await page.addInitScript(
    ([now, save]) => {
      const off = now - Date.now(),
        D = Date
      globalThis.Date = class extends D {
        constructor(...a) {
          a.length ? super(...a) : super(D.now() + off)
        }
        static now() {
          return D.now() + off
        }
      }
      localStorage.setItem('queensWalkV1', save)
      // Once hold is set, frames only come from shoot(), which returns a small picture of the campus.
      const raf = requestAnimationFrame.bind(window)
      let due = [],
        at
      window.requestAnimationFrame = (f) => (window.hold ? due.push(f) : raf(f))
      window.shoot = (ms) => {
        at = (at ?? performance.now()) + ms
        const now = due
        due = []
        for (const f of now) f(at)
        const c = document.createElement('canvas').getContext('2d')
        c.drawImage(document.querySelector('#view'), 0, 0, 96, 60)
        return [...c.getImageData(0, 0, 96, 60).data]
      }
    },
    [Date.parse('2027-01-12T14:30:00-05:00'), JSON.stringify(save)],
  )
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.waitForSelector('#enter:enabled')
  return page
}
async function hold(page) {
  await page.evaluate(() => (window.hold = true))
  await page.waitForTimeout(100)
}
const shoot = (page, ms = 33) => page.evaluate((ms) => window.shoot(ms), ms)
const difference = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length
// Play, and take a picture of every frame.
async function glide(page, frames) {
  await hold(page)
  const shots = [await shoot(page)]
  await page.evaluate(() => document.querySelector('#enter').click())
  for (let i = 0; i < frames; i++) shots.push(await shoot(page))
  return shots
}
const fresh = { quality: 0.72, weather: 'Clear' }
const returning = {
  ...fresh,
  visited: [3],
  daily: {
    day: 14,
    lastDay: 14,
    streak: 4,
    best: 4,
    finished: 9,
    levels: {
      easy: { state: 'found', guesses: 1, time: 9 },
      medium: { state: 'missed', guesses: 3, time: 9 },
    },
  },
}
try {
  // A first visit says what this is.
  let page = await open([1160, 730], fresh)
  assert(await page.isVisible('#about'))
  assert.match(await page.innerText('#today'), /Find three places/)
  // A new outfit shows at once.
  await hold(page)
  const scarlet = async () => {
    const p = await shoot(page)
    let n = 0
    for (let i = 0; i < p.length; i += 4) n += p[i] > 130 && p[i + 1] < 70 && p[i + 2] < 90
    return n
  }
  const before = await scarlet()
  await page.click('#edit-look')
  await page.click('[data-key=coat][data-value=Scarlet]')
  await page.click('[data-value=Puffer]')
  await page.click('#save-look')
  const after = await scarlet()
  assert(after > before + 60, `The figure kept its old jacket (${before}, ${after})`)
  await page.close()

  // Later visits show today's levels and the streak, and leave the save as it was.
  page = await open([1160, 730], returning)
  assert.equal(await page.isVisible('#about'), false)
  assert.match(await page.innerText('#today'), /2 of 3 done\. 4-day streak\./)
  assert.equal(await page.locator('#today .done').count(), 2)
  assert.equal(await page.evaluate(() => localStorage.getItem('queensWalkV1')), JSON.stringify(returning))
  // No step of the glide is a cut.
  const shots = await glide(page, 60),
    steps = shots.slice(1).map((shot, i) => difference(shots[i], shot)),
    whole = difference(shots[0], shots.at(-1)),
    worst = Math.max(...steps)
  console.log(`Glide: ${whole.toFixed(1)} in all, at most ${worst.toFixed(1)} a frame`)
  assert(whole > 12, 'The camera did not move')
  // Each frame differs about as much as the one before.
  for (let i = 1; i < steps.length; i++) assert(Math.abs(steps[i] - steps[i - 1]) < 4, 'A jump at frame ' + i)
  assert(steps.at(-1) < 1.5, 'Still moving')
  assert(await page.isVisible('#marker'))
  await page.close()

  // Enter plays, and walking off early hands over the camera sooner.
  page = await open([1160, 730], returning)
  await hold(page)
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(() => document.querySelector('#hud').inert), false)
  await page.keyboard.down('w')
  for (let i = 0; i < 14; i++) await shoot(page)
  assert(await page.isVisible('#marker'), 'The camera is still on its way')
  assert(parseInt(await page.innerText('#marker span')) < 63, 'Not walking')
  await page.close()

  // Less motion: straight to the game.
  page = await open([1160, 730], returning, { reducedMotion: 'reduce' })
  const calm = await glide(page, 8)
  assert(difference(calm[0], calm[1]) > 12)
  for (let i = 2; i < calm.length; i++) assert(difference(calm[i - 1], calm[i]) < 1.5, 'Motion ' + i)
  await page.close()

  // Everything fits, in order, beside or under a clear view of the campus.
  for (const save of [fresh, returning]) {
    page = await open([1440, 900], save)
    for (const [w, h] of [
      [1440, 900],
      [1920, 1080],
      [1024, 768],
      [768, 1024],
      [390, 844],
      [320, 568],
      [844, 390],
      [667, 375],
    ]) {
      await page.setViewportSize({ width: w, height: h })
      const rects = await page.evaluate(() =>
        ['#banner h1', '#about', '#enter', '#edit-look', '#today', '.small', '#welcome-sound', '#banner']
          .map((s) => [s, document.querySelector(s).getBoundingClientRect().toJSON()])
          .filter(([, r]) => r.width),
      )
      const at = `${w}x${h} ${save === fresh ? 'first' : 'returning'}: `
      for (const [name, r] of rects)
        assert(r.left >= 0 && r.right <= w && r.top >= 0 && r.bottom <= h + 6, at + name + ' is cut off')
      const parts = rects.slice(0, -2)
      for (let i = 1; i < parts.length; i++)
        assert(parts[i][1].top >= parts[i - 1][1].bottom - 1, at + parts[i][0] + ' overlaps the one above')
      const banner = rects.at(-1)[1],
        sound = rects.at(-2)[1],
        play = rects.find(([s]) => s === '#enter')[1]
      assert(parts.at(-1)[1].bottom <= banner.bottom, at + 'words below the banner')
      assert(sound.left > banner.right || sound.bottom < banner.top, at + 'sound button over the banner')
      const share = w > h ? banner.width / w : banner.height / h
      assert(share < 0.62, at + 'too little campus beside the banner: ' + share.toFixed(2))
      assert(play.width > 200 && play.height > 44, at + 'Play is small')
    }
    await page.close()
  }
  assert.deepEqual(errors, [])
  console.log('Title outfit, daily lines, glide, early steering, reduced motion and layouts passed.')
} finally {
  if (errors.length) console.log(errors)
  await browser.close()
}
