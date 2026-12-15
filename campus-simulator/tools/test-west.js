import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { westStops, westExtra } from '../src/westPlan.js'
mkdirSync('.cache', { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 650 } })
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  page.on('console', (e) => {
    if (e.type() === 'error') console.error(e.text())
  })
  page.setDefaultTimeout(10000)
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.waitForSelector('#loading', { state: 'hidden' })
  const map = () => page.keyboard.press('m')
  const click = (s) => page.locator(s).click()
  const shot = async (name) => {
    await page.waitForTimeout(380)
    await page.screenshot({ path: '.cache/west-' + name + '.jpg', quality: 90 })
  }
  await map()
  await click('.campuses button:last-child')
  await shot('map')
  const points = [...westStops, ...westExtra]
  for (let i = 0; i < points.length; i++) {
    if (i) await map()
    await page.locator('#places button').nth(i).click()
    await page.waitForSelector('#panel', { state: 'hidden' })
    assert.equal(await page.locator('.where').textContent(), 'West Campus')
    await shot(i)
  }
  await page.keyboard.press('e')
  assert.equal(await page.locator('#bike').getAttribute('aria-pressed'), 'true')
  await page.keyboard.down('w')
  await page.waitForTimeout(500)
  await page.keyboard.up('w')
  await click('#time')
  await page.getByRole('button', { name: 'Night', exact: true }).click()
  await shot('night')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('#mini')
  await shot('mobile')
  await click('.campuses button:first-child')
  assert.equal(await page.locator('#places button').count(), 86)
  await page.locator('#places button').first().click()
  await page.waitForSelector('#panel', { state: 'hidden' })
  assert.equal(await page.locator('.where').textContent(), 'Kingston, Ontario')
  assert.deepEqual(errors, [])
  console.log('West travel, bike, night and mobile return passed')
} finally {
  await browser.close()
}
