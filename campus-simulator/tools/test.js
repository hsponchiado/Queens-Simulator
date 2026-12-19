import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { academicSpec } from '../src/academic.js'
import { serviceSpec } from '../src/services.js'
import { stops, extra, free, buildings, mapPin, overlapsStreet } from '../src/map.js'
import assert from 'node:assert/strict'
// Grant Hall, the Stauffer crossing and the Union Street bench.
assert(overlapsStreet(-34, -11, 0.7))
assert(overlapsStreet(-37, -230, 0.7))
assert(overlapsStreet(-75, -214, 1.35))
assert(!overlapsStreet(-25, 5, 1.35))
for (const s of [...stops, ...extra]) assert(free(s.x, s.z), s.name)
const services = buildings.filter(([name]) => serviceSpec(name))
assert.equal(services.length, 18)
assert.equal(new Set(services.map(([name]) => name)).size, 17)
const sites = buildings.filter(([name, height]) => academicSpec(name, height))
assert.equal(new Set(sites.map(([name]) => name)).size, 27)
assert.deepEqual(
  sites
    .filter(([name]) => name === 'Fleming Hall')
    .map(([n, h]) => academicSpec(n, h).levels)
    .sort(),
  [3, 5],
)
for (const [i, a] of [...stops, ...extra].entries())
  for (const b of [...stops, ...extra].slice(0, i)) {
    const [x, z] = mapPin(a),
      [u, v] = mapPin(b)
    assert(Math.hypot(x - u, z - v) > 30.6, 'Overlapping map pins for ' + a.name + ' and ' + b.name)
  }
mkdirSync('.cache', { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1160, height: 730 } })
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const shot = (name) => page.screenshot({ path: '.cache/' + name + '.jpg', quality: 91 })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.click('#enter')
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 12000 })
  const click = (s) => page.locator(s).click({ timeout: 6000 })
  const select = (t) => page.getByRole('button', { name: t, exact: true }).click({ timeout: 6000 })
  await shot('start')
  await page.keyboard.press('m')
  await shot('map')
  const search = page.locator('#findPlace')
  const results = page.locator('#places .place:visible')
  await search.fill('JDUC')
  assert.equal(await results.count(), 2)
  await search.fill('41')
  assert.match(await results.innerText(), /University Ave/)
  await search.fill('tkanonsote')
  assert.match(await results.innerText(), /Endaayaan/)
  await search.fill('')
  await search.pressSequentially('smith')
  assert.match(await results.innerText(), /David C/)
  await search.fill('')
  assert.equal(await results.count(), 86)
  await search.fill('Agnes')
  assert.match(await results.innerText(), /43.*Agnes/s)
  await search.fill('68')
  assert.match(await results.innerText(), /John Watson Hall/)
  await search.fill('82')
  assert.match(await results.innerText(), /The Grad Club/)
  await search.fill('85')
  assert.match(await results.innerText(), /KCVI/)
  await search.fill('86')
  assert.match(await results.innerText(), /Mitchell Hall & Kin/)
  await search.fill('')
  await click('#dismiss')
  await click('#time')
  await select('Sunset')
  await shot('sunset')
  await click('#sound')
  await click('#sound')
  await click('#settings')
  await select('Low')
  await select('Afternoon')
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.waitForFunction(() => document.querySelector('#tour span').innerText.startsWith('1'), null, {
    timeout: 35000,
  })
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await shot('walk')
  await click('#tour')
  await shot('tour')
  await click('#dismiss')
  for (let [i, s] of [...stops, ...extra].entries()) {
    await click('#mini')
    await page.locator('#places .place').nth(i).click({ timeout: 6000 })
    await page.waitForTimeout(90)
    if ([1, 3, 7, 13].includes(i)) await shot('stop' + i)
  }
  await page.reload()
  await page.click('#enter')
  assert.equal(await page.locator('#tour span').textContent(), '1 / 9')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('mobile')
  await click('#mini')
  await shot('mobilemap')
  await click('#dismiss')
  assert.deepEqual(errors, [])
  console.log('Offline controls, movement, tour, persistence, 86 destinations, mobile layout passed.')
} finally {
  console.log(errors)
  await browser.close()
}
