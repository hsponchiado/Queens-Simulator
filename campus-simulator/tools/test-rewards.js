// Checks when each piece of clothing is earned, then tries them on in the outfit editor.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { rewards, award, locked } from '../src/rewards.js'
import { options, original, outfit } from '../src/outfits.js'
import { stops } from '../src/map.js'
import { westStops } from '../src/westPlan.js'
mkdirSync('.cache', { recursive: true })

const main = stops.map((s) => s.id),
  west = westStops.map((s) => s.id),
  names = (cfg) => award(cfg).map((r) => r.name)
for (const [name, below, at] of [
  ['Queen’s toque', { daily: { finished: 0 } }, { daily: { finished: 1 } }],
  ['Tricolour scarf', { daily: { best: 2, streak: 2 } }, { daily: { best: 3, streak: 1 } }],
  ['Gold bike', { daily: { best: 6 } }, { daily: { best: 7 } }],
  ['Gaels jersey', { daily: { hardFound: 9 } }, { daily: { hardFound: 10 } }],
  ['Purple jacket', { visited: main, westVisited: west.slice(1) }, { visited: main, westVisited: west }],
  ['Purple jacket', { visited: main.slice(1), westVisited: west }, { visited: main, westVisited: west }],
  ['Tricolour jacket', { daily: { best: 29 } }, { daily: { streak: 30 } }],
]) {
  const { key, value } = rewards.find((r) => r.name === name)
  assert(options[key].includes(value) && original[key] !== value, name)
  assert(!names(below).includes(name), name + ' came too early')
  assert.equal(locked(below, key, value)?.name, name)
  assert(names(at).includes(name), name + ' was not earned')
  assert.equal(locked(at, key, value), undefined)
  assert.deepEqual(award(at), [], 'Earned twice')
  // Starting again never takes anything away.
  Object.assign(at, { daily: undefined, visited: [], westVisited: [] })
  assert.deepEqual(award(at), [])
  assert(at.earned.includes(name))
  assert.equal(locked(at, key, value), undefined)
}
for (const bad of [undefined, null, 7, 'x', [], {}, { best: '99', finished: null, hardFound: NaN }])
  for (const earned of [undefined, null, 'Gold bike', 3, {}]) {
    const cfg = { daily: bad, earned, visited: bad, westVisited: 'all' }
    assert.equal(locked(cfg, 'bike', 'Gold').name, 'Gold bike')
    assert.deepEqual(award(cfg), [])
    assert.deepEqual(cfg.earned, [])
  }
assert.deepEqual(names({ visited: [...main, ...main, 99], westVisited: [] }), [])
assert.equal(locked({}, 'jacket', 'Puffer'), undefined)

// An outfit saved before these slots existed, and one from another player.
const old = { skin: 'Sand', hair: 'Pink', jacket: 'Puffer', coat: 'Pine', pants: 'Cargo', denim: 'Black' }
assert.deepEqual(outfit(old), { ...old, hat: 'Red toque', scarf: 'None', bike: 'Classic' })
const best = { hat: 'Queen’s toque', jacket: 'Gaels jersey', scarf: 'Tricolour', bike: 'Gold' }
assert.deepEqual(outfit(JSON.parse(JSON.stringify(best))), { ...original, ...best })
assert.equal(outfit({ bike: 'Diamond' }).bike, 'Classic')
assert(Buffer.byteLength(JSON.stringify(outfit(best))) < 512, 'Outfits must fit in a room message')
console.log('Earning rules passed')

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1150, height: 760 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('queensWalkV1') || '{}'))
  const load = async (cfg) => {
    await p.evaluate((c) => localStorage.setItem('queensWalkV1', JSON.stringify(c)), cfg)
    await p.reload()
    await p.click('#edit-look')
  }
  const option = (key, value) => p.locator(`#closet [data-key="${key}"][data-value="${value}"]`)
  const pressed = (key, value) => option(key, value).getAttribute('aria-pressed')
  const note = p.locator('#look-note')
  await p.goto(process.argv[2] || new URL('../dist/index.html', import.meta.url).href)

  await load({ appearance: old, daily: { finished: 1, best: 6, streak: 2, hardFound: 4 }, earned: 'broken' })
  for (const [key, value] of Object.entries(outfit(old))) assert.equal(await pressed(key, value), 'true')
  assert.match(await note.textContent(), /New: Queen’s toque, Tricolour scarf!/)
  assert.deepEqual((await saved()).earned, ['Queen’s toque', 'Tricolour scarf'])
  assert.equal(await p.locator('#closet .locked').count(), 4)
  await p.getByRole('button', { name: /^Gaels jersey Locked\. Find 10 Hard places · 4\sof\s10$/ }).waitFor()

  // Locked clothes can be tried on by keyboard but not saved.
  const canvas = () => p.locator('#closet canvas').screenshot()
  const before = await canvas()
  await option('jacket', 'Gaels jersey').focus()
  await p.keyboard.press('Enter')
  assert.equal(await pressed('jacket', 'Gaels jersey'), 'true')
  assert(!before.equals(await canvas()), 'The preview did not change')
  assert(await option('coat', 'Pine').isDisabled())
  await p.screenshot({ path: '.cache/locked.png' })
  // Forced, as Playwright waits for buttons that say they are disabled.
  await p.click('#save-look', { force: true })
  assert(await p.locator('#closet').isVisible())
  assert.match(await note.textContent(), /^Not saved\. Gaels jersey is locked: find 10 Hard places\./)
  assert.deepEqual((await saved()).appearance, old)
  await option('jacket', 'Track').click()
  assert(await option('coat', 'Pine').isEnabled())
  await option('bike', 'Gold').click()
  await p.screenshot({ path: '.cache/bike-preview.png' })
  assert.equal(await p.getAttribute('#save-look', 'aria-disabled'), 'true')
  await option('bike', 'Classic').click()

  // Earned clothes are saved and survive a reload.
  await option('hat', 'Queen’s toque').click()
  await option('scarf', 'Tricolour').click()
  await p.click('#save-look')
  await p.locator('#closet').waitFor({ state: 'hidden' })
  const look = { ...outfit(old), jacket: 'Track', hat: 'Queen’s toque', scarf: 'Tricolour' }
  assert.deepEqual((await saved()).appearance, look)
  await p.reload()
  await p.click('#edit-look')
  for (const [key, value] of Object.entries(look)) assert.equal(await pressed(key, value), 'true')
  await p.click('#cancel-look')

  // Everything stays within reach on a phone.
  for (const [width, height] of [
    [360, 640],
    [740, 360],
  ]) {
    await p.setViewportSize({ width, height })
    await p.click('#edit-look')
    for (const target of [option('jacket', 'Tricolour'), option('bike', 'Gold')]) {
      await target.click()
      assert.equal(await target.getAttribute('aria-pressed'), 'true')
    }
    await p.screenshot({ path: '.cache/closet-' + width + '.png' })
    await p.click('#save-look', { force: true })
    assert.match(await note.textContent(), /^Not saved/)
    assert(await p.evaluate(() => document.querySelector('#closet').scrollWidth <= innerWidth))
    await p.locator('#cancel-look').click()
  }
  assert.deepEqual(errors, [])
  console.log('Locked and earned clothes, saving, reloading and phone sizes passed')
} finally {
  await browser.close()
}
