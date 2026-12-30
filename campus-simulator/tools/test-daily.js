import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import easy from '../src/daily/easy.js'
import medium from '../src/daily/medium.js'
import hard from '../src/daily/hard.js'
import {
  dayNumber,
  finish,
  judge,
  load,
  minutesLeft,
  placeOn,
  shareText,
  streakNow,
} from '../src/daily/rules.js'
import { stops } from '../src/map.js'

// Days follow the calendar in Kingston, over both clock changes and a new year.
const at = (text) => Date.parse(text)
assert.equal(dayNumber(at('2026-12-30T00:00:00-05:00')), 1)
assert.equal(dayNumber(at('2026-12-30T23:59:59-05:00')), 1)
assert.equal(dayNumber(at('2026-12-29T23:59:59-05:00')), 0)
assert.equal(dayNumber(at('2027-01-01T00:00:00-05:00')), 3)
for (const [before, after] of [
  ['2027-03-14T00:00:00-05:00', '2027-03-15T00:00:00-04:00'],
  ['2027-11-07T00:00:00-04:00', '2027-11-08T00:00:00-05:00'],
]) {
  assert.equal(dayNumber(at(after)) - dayNumber(at(before)), 1)
  assert.equal(minutesLeft(at(before)), (at(after) - at(before)) / 6e4)
  assert.equal(minutesLeft(at(after) - 6e4), 1)
}
assert.equal(minutesLeft(at('2027-07-01T18:30:00-04:00')), 330)
assert.equal(placeOn(1, ['a', 'b', 'c']), 'a')
assert.equal(placeOn(5, ['a', 'b', 'c']), 'b')
assert.equal(placeOn(0, ['a', 'b', 'c']), 'c')

// Finish one level on each of the given days. The save goes through JSON as it does in the browser.
function play(days, daily) {
  for (const day of days) {
    daily = load(daily && JSON.parse(JSON.stringify(daily)), day)
    daily.levels.easy ??= { state: 'playing', guesses: 1, time: 1 }
    finish(daily, 'easy', true)
  }
  return daily
}
const streak = (...days) => play(days).streak
assert.equal(streak(1), 1)
assert.equal(streak(1, 2, 3), 3)
assert.equal(streak(2, 2, 2), 1)
// One missed day is forgiven but does not count. Two in a row are not.
assert.equal(streak(1, 2, 4), 3)
assert.equal(streak(1, 2, 5), 1)
// Day 3 was a snow day, so the next can be day 10 at the earliest.
assert.equal(streak(1, 2, 4, 5, 6, 7, 8, 10), 1)
assert.equal(streak(1, 2, 4, 5, 6, 7, 8, 9, 11), 9)
assert.equal(play([1, 2, 3, 6]).best, 3)
// What the player sees before today's first level.
const seen = (days, today) => streakNow(load(play(days), today))
assert.equal(seen([1, 2, 3], 4), 3)
assert.equal(seen([1, 2, 3], 5), 3)
assert.equal(seen([1, 2, 3], 6), 0)
assert.equal(seen([1, 2, 4], 6), 0)
// Clock set back: nothing gained, nothing lost, and the right day carries on.
assert.equal(streak(8, 9, 10, 9), 3)
assert.equal(streak(8, 9, 10, 2, 3, 4, 10), 3)
assert.equal(streak(8, 9, 10, 2, 11), 4)
assert.equal(streak(10, 9, 10), 1)
assert.equal(seen([8, 9, 10], 5), 3)
// One day with the clock years ahead does not freeze the streak until then.
assert.equal(streak(8, 9, 900, 10, 11, 12), 3)
// A level that runs past midnight counts for the day it began.
const late = load(play([4, 5]), 6)
late.levels.hard = { state: 'playing', guesses: 0, time: 0 }
finish(late, 'hard', true)
assert.deepEqual([late.lastDay, late.streak, late.hardFound, late.finished], [6, 3, 1, 3])
assert.equal(play([7], late).streak, 4)
// Anything at all may be in the save.
for (const bad of [
  undefined,
  null,
  7,
  'x',
  [],
  { day: 3, levels: null, streak: 'many', lastDay: {} },
  { day: 3, levels: { easy: 5, medium: null, hard: { state: 'won' } }, streak: -4, best: 1e99 },
  { day: 3, levels: { easy: { state: 'found', guesses: 99, time: 'x' } }, streak: 50, lastDay: null },
]) {
  const daily = load(bad, 3)
  assert.equal(daily.streak, 0)
  shareText(daily)
  daily.levels.hard = { state: 'playing', guesses: 0, time: 0 }
  finish(daily, 'hard', false)
  assert.equal(daily.streak, 1)
}
const shared = load(play([8, 9, 10, 11, 12]), 12)
shared.levels = {
  easy: { state: 'found', guesses: 1 },
  medium: { state: 'found', guesses: 2 },
  hard: { state: 'missed', guesses: 3 },
}
assert.equal(
  shareText(shared),
  "Queen's Daily #12 🔥 5\nEasy 🟩 Medium 🟨 Hard 🟥\nhttps://queens-simulator.vercel.app",
)
shared.levels = { easy: { state: 'found', guesses: 3 }, hard: { state: 'playing', guesses: 1 } }
assert.match(shareText(shared), /Easy 🟧 Medium ⬜ Hard ⬜/)

const spot = { west: false, eye: [0, 2, 0], to: [0, 2, 100], near: 25 }
assert.equal(judge(spot, 20, 0, false), null)
assert.equal(judge(spot, 0, 120, false), null)
assert.deepEqual(judge(spot, 0, -52, false), { metres: 50, way: 'south' })
assert.deepEqual(judge(spot, -100, 0, false), { metres: 100, way: 'east' })
assert.deepEqual(judge(spot, 71, 171, false), { metres: 100, way: 'north-west' })
assert.deepEqual(judge(spot, 0, 0, true), { west: false })
console.log('Rules passed.')

// Browser. Look for a day whose easy place is a short walk ahead of the start, so the test can reach it.
const { x, z, tx, tz } = stops[0],
  ahead = 20 / Math.hypot(tx - x, tz - z),
  goal = [x + (tx - x) * ahead, z + (tz - z) * ahead]
const [day] = Array.from({ length: easy.length }, (_, i) => i + 1).filter((d) => {
  const p = placeOn(d, easy)
  return !p.west && judge(p, ...goal, false) === null
})
assert(day, 'No easy place near the start')
const noon = at('2026-12-30T17:00:00Z') + (day - 1) * 864e5
mkdirSync('.cache', { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
const errors = []
async function visit(options, save = {}) {
  const page = await browser.newPage(options)
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.stack))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.addInitScript(
    ([now, save]) => {
      const off = now - Date.now(),
        D = Date
      globalThis.Date = class extends D {
        constructor(...a) {
          a.length ? super(...a) : super(D.now() + off)
        }
        static now() {
          return D.now() + off + (globalThis.later ?? 0)
        }
      }
      if (!localStorage.getItem('queensWalkV1')) localStorage.setItem('queensWalkV1', JSON.stringify(save))
    },
    [noon, { quality: 0.72, ...save }],
  )
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.click('#enter')
  await page.waitForSelector('#arrival', { state: 'detached' })
  return page
}
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('queensWalkV1')))
const begin = async (page, name) => {
  await page.click('#daily')
  await page.locator('.daily .place', { hasText: name }).click()
  await page.waitForSelector('.hunting #hunt')
  await page.waitForSelector('#panel', { state: 'hidden' })
}
const shot = (page, name) => page.screenshot({ path: '.cache/daily-' + name + '.jpg', quality: 90 })
const canvasOf = (page) => page.evaluate(() => document.querySelector('#photo canvas').toDataURL())
try {
  const page = await visit({ viewport: { width: 1160, height: 730 } }, { visited: [3], daily: 'broken' })
  const look = async () => (await page.locator('#time').innerText()).replace(/:\d+/, '')
  const sky = await look()
  await page.waitForSelector('#marker:not([hidden])', { state: 'attached' })
  await shot(page, 'hud')
  await page.click('#daily')
  await page.waitForTimeout(300)
  await shot(page, 'levels')
  await page.click('#dismiss')
  await begin(page, 'Easy')
  assert.equal(await look(), sky)
  assert((await canvasOf(page)).length > 200000, 'The picture is blank')
  await page.waitForTimeout(300)
  await shot(page, 'large')
  await page.click('#photo')
  await shot(page, 'small')
  // Nothing may name a place or travel.
  assert.equal(await page.locator('#marker').isVisible(), false)
  assert.equal(await page.locator('#tour').isVisible(), false)
  await page.keyboard.press('m')
  assert.equal(await page.locator('#panel').isVisible(), false)
  assert.match(await page.locator('#toast').innerText(), /closed/)
  await page.click('#mini')
  assert.equal(await page.locator('#panel').isVisible(), false)
  await page.keyboard.press('Escape')
  await page.waitForSelector('.controls')
  assert.equal(await page.getByText('Return to University Avenue').count(), 0)
  // A panel pauses the clock.
  const paused = await page.locator('#spent').textContent()
  await page.waitForTimeout(2200)
  assert.equal(await page.locator('#spent').textContent(), paused)
  await page.click('#dismiss')
  // Ride off, guess wrong, and come back.
  const place = placeOn(day, easy)
  await page.click('#bike')
  await page.keyboard.down('s')
  await page.waitForTimeout(6000)
  await page.keyboard.up('s')
  await page.click('#here')
  assert.match(await page.locator('#clue').textContent(), /From your last guess: \d+ m [a-z-]+/)
  assert.equal(await page.locator('#tries').getAttribute('aria-label'), '2 guesses left')
  assert(!(await page.locator('#toast').innerText()).includes(place.name))
  assert.deepEqual((await saved(page)).visited, [3])
  // A reload keeps the level, the guess and the clue, and starts again from the first stop.
  await page.reload()
  await page.click('#enter')
  await page.waitForSelector('.hunting #hunt')
  await page.waitForSelector('#panel', { state: 'hidden' })
  assert.equal(await page.locator('#tries').getAttribute('aria-label'), '2 guesses left')
  assert.match(await page.locator('#clue').textContent(), /\d+ m/)
  // There and back again by the campus button.
  await page.click('#swap')
  await page.waitForFunction(() => document.querySelector('.where').textContent === 'West Campus')
  await page.waitForTimeout(300)
  await shot(page, 'west')
  await page.click('#photo')
  await page.click('#swap')
  await page.waitForFunction(() => document.querySelector('.where').textContent !== 'West Campus')
  // Midnight passes before the last guess. The level still counts for its own day.
  await page.evaluate(() => (globalThis.later = 864e5))
  await page.keyboard.down('w')
  await page.waitForTimeout(5600)
  await page.keyboard.up('w')
  await page.click('#here')
  await page.waitForSelector('#panel[open]')
  await page.waitForTimeout(300)
  await shot(page, 'found')
  assert.equal(await page.locator('.top h2').textContent(), 'You found it!')
  assert.equal(await page.locator('.daily h3').textContent(), place.name)
  const { daily } = await saved(page)
  assert.deepEqual([daily.lastDay, daily.streak, daily.finished], [day, 1, 1])
  await page.evaluate(() => {
    globalThis.copied = ''
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (text) => (globalThis.copied = text) },
    })
  })
  await page.getByText('Share result').click()
  await page.getByText('Copied').waitFor()
  assert.equal(
    await page.evaluate(() => globalThis.copied),
    `Queen's Daily #${day} 🔥 1\nEasy 🟨 Medium ⬜ Hard ⬜\nhttps://queens-simulator.vercel.app`,
  )
  // Without any clipboard the text stays on show.
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('no'))
    document.execCommand = () => false
  })
  await page.getByText('Copied').click()
  assert.match(await page.locator('#contents textarea').inputValue(), /Queen's Daily/)
  await page.click('#dismiss')
  assert.match(await page.locator('#daily').innerText(), /0 \/ 3/)
  // The next day, travel works again.
  await page.waitForSelector('#tour')
  await page.keyboard.press('m')
  await page.locator('#places button').nth(6).click()
  await page.waitForFunction(() => document.querySelector('#marker b').textContent === 'Nixon Field')
  assert.equal(await page.locator('#marker').isVisible(), true)
  await page.close()

  const phone = await visit({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  // Nothing covers anything else.
  const apart = async (list, name) => {
    await phone.waitForTimeout(300)
    await shot(phone, name)
    const boxes = []
    for (const s of list) {
      const b = await phone.locator(s).boundingBox()
      assert(b, s + ' is missing: ' + name)
      const { width, height } = phone.viewportSize()
      assert(
        b.x >= 0 && b.y >= 0 && b.x + b.width <= width && b.y + b.height <= height,
        s + ' is cut: ' + name,
      )
      for (const [t, c] of boxes)
        assert(
          b.x >= c.x + c.width || c.x >= b.x + b.width || b.y >= c.y + c.height || c.y >= b.y + b.height,
          `${s} covers ${t}: ${name}`,
        )
      boxes.push([s, b])
      const spills = await phone.locator(s).evaluate((el) => el.scrollWidth > el.clientWidth + 1)
      assert(!spills || s !== '#hunt', 'The picture card overflows: ' + name)
    }
  }
  const controls = ['#mini', '#joy', '#jump', '#run', '#bike', '#time', '#sound', '#settings']
  const sizes = [
    [390, 844],
    [320, 568],
    [844, 390],
    [667, 375],
  ]
  for (const [width, height] of sizes) {
    await phone.setViewportSize({ width, height })
    await apart([...controls, '#tour', '#daily'], 'phone-' + width)
  }
  await phone.setViewportSize({ width: 390, height: 844 })
  await begin(phone, 'Medium')
  for (const [width, height] of sizes) {
    await phone.setViewportSize({ width, height })
    if (!(await phone.locator('#hunt.large').count())) await phone.tap('#photo')
    await apart([...controls, '#here', '#hunt'], 'phone-large-' + width)
    await phone.tap('#photo')
    await apart([...controls, '#here', '#hunt'], 'phone-small-' + width)
  }
  await phone.setViewportSize({ width: 390, height: 844 })
  await phone.tap('#photo')
  await phone.tap('#give-up')
  assert.equal(await phone.locator('#panel').isVisible(), false)
  await phone.tap('#give-up')
  await phone.waitForSelector('#panel[open]')
  await phone.waitForTimeout(300)
  await shot(phone, 'phone-missed')
  await phone.getByText('All levels').click()
  await phone.waitForTimeout(300)
  await shot(phone, 'phone-levels')
  assert.match(await phone.locator('.daily .done').innerText(), /Not found/)
  assert.deepEqual(errors, [])
  console.log('Daily level, reload, blocked travel, midnight, sharing and phone layout passed.')
} finally {
  if (errors.length) console.log(errors)
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))])
}
process.exit()
