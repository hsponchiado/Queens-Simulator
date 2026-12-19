import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
import { stops } from '../src/map.js'
mkdirSync('.cache', { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1120, height: 690 } })
  p.on('pageerror', (e) => console.error(e))
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.click('#enter')
  await p.locator('#time').click()
  await p.getByRole('button', { name: 'Night', exact: true }).click()
  await p.screenshot({ path: '.cache/night.jpg', quality: 92 })
  console.log(
    'Median ms per frame',
    await p.evaluate(async () => {
      const frames = []
      for (let i = 0; i < 24; i++) frames.push(await new Promise(requestAnimationFrame))
      return frames
        .slice(1)
        .map((t, i) => t - frames[i])
        .sort((a, b) => a - b)[11]
    }),
  )
  await p.locator('#settings').click()
  await p.locator('#shadows').uncheck()
  await p.getByRole('button', { name: 'Low', exact: true }).click()
  await p.getByRole('button', { name: 'Morning', exact: true }).click()
  for (let i = 0; i < stops.length; i++) {
    await p.keyboard.press('m')
    await p.locator('#places button').nth(i).click()
    await p.keyboard.down('Shift')
    await p.keyboard.down('w')
    try {
      await p.waitForFunction((n) => document.querySelector('#tour span').textContent === n + ' / 9', i + 1, {
        timeout: 30000,
      })
      console.log('Visited', stops[i].name)
    } catch (e) {
      await p.screenshot({ path: '.cache/failure.jpg' })
      throw e
    } finally {
      await p.keyboard.up('w')
      await p.keyboard.up('Shift')
    }
  }
  await p.locator('#tour').click()
  await p.getByText('Reset tour').click()
  await p.getByText('Confirm reset').click()
  assert.equal(await p.locator('#tour span').textContent(), '0 / 9')
} finally {
  await browser.close()
}
