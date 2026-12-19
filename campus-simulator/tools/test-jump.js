import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('.cache', { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1150, height: 700 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(process.argv[2] || new URL('../dist/index.html', import.meta.url).href)
  await p.click('#edit-look')
  await p.click('[data-value=Puffer]')
  await p.click('[data-value=Cargo]')
  await p.click('#save-look')
  await p.reload()
  await p.click('#edit-look')
  assert.equal(await p.getAttribute('[data-value=Puffer]', 'aria-pressed'), 'true')
  await p.click('#cancel-look')
  await p.click('#enter')
  await p.click('#settings')
  await p.locator('.controls kbd').filter({ hasText: 'Space' }).waitFor()
  await p.keyboard.press('Escape')
  await p.keyboard.down('Space')
  await p.waitForSelector('#jump[aria-disabled=true]', { state: 'attached' })
  await p.waitForTimeout(245)
  await p.screenshot({ path: '.cache/jumping.jpg' })
  await p.waitForSelector('#jump:not([aria-disabled])', { state: 'attached' })
  await p.keyboard.down('Space')
  assert.equal(await p.getAttribute('#jump', 'aria-disabled'), null)
  await p.keyboard.up('Space')
  await p.keyboard.press('e')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.click('#jump')
  await p.waitForSelector('#jump[aria-disabled=true]')
  await p.waitForSelector('#jump:not([aria-disabled])')
  assert.equal(await p.getAttribute('#bike', 'aria-pressed'), 'true')
  assert.deepEqual(errors, [])
  console.log('Guest entry, saved outfit, Space jump, held key, mobile button and bike hop passed.')
} finally {
  await browser.close()
}
