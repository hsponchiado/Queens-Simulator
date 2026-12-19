import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('.cache', { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1150, height: 710 }, hasTouch: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(process.argv[2] || pathToFileURL(resolve('dist/index.html')).href)
  await p.click('#enter')
  await p.waitForSelector('#loading', { state: 'hidden' })
  assert.equal(await p.locator('#fly,#climb').count(), 0)
  const state = () => p.getAttribute('#bike', 'aria-pressed')
  await p.keyboard.press('f')
  await p.keyboard.down('e')
  await p.keyboard.down('e')
  await p.keyboard.up('e')
  assert.equal(await state(), 'true')
  await p.keyboard.down('w')
  await p.waitForTimeout(600)
  await p.keyboard.up('w')
  await p.mouse.move(560, 350)
  await p.mouse.down()
  await p.mouse.move(790, 305, { steps: 5 })
  await p.mouse.up()
  await p.waitForTimeout(240)
  await p.screenshot({ path: '.cache/bike.jpg' })
  await p.keyboard.press('e')
  assert.equal(await state(), 'false')
  await p.keyboard.press('m')
  await p.fill('#findPlace', '12')
  await p.keyboard.press('Enter')
  await p.waitForTimeout(240)
  await p.screenshot({ path: '.cache/field.jpg' })
  await p.setViewportSize({ width: 390, height: 844 })
  await p.tap('#bike')
  assert.equal(await state(), 'true')
  await p.screenshot({ path: '.cache/bike-mobile.jpg' })
  await p.tap('#bike')
  assert.equal(await state(), 'false')
  assert.deepEqual(errors, [])
  console.log('Bike keyboard, repeat, touch, public flight removal and field travel passed')
} finally {
  await browser.close()
}
