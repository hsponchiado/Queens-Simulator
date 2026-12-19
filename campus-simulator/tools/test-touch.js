import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
mkdirSync('.cache', { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal'], headless: true })
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await p.goto(pathToFileURL(resolve('dist/index.html')).href)
  await p.click('#enter')
  const dev = await p.context().newCDPSession(p)
  const rect = await p.locator('#joy').boundingBox()
  const send = (type, pts) => dev.send('Input.dispatchTouchEvent', { type, touchPoints: pts })
  await p.tap('#run')
  let pt = { x: rect.x + rect.width / 2, y: rect.y + 6 }
  await send('touchStart', [pt])
  await p.waitForFunction(() => parseInt(document.querySelector('#marker span').textContent) < 60)
  await send('touchEnd', [])
  await p.tap('#mini')
  await p.locator('#places button').nth(6).tap()
  await p.waitForFunction(() => document.querySelector('#marker b').textContent === 'Nixon Field')
  await p.screenshot({ path: '.cache/checktouch.jpg' })
  assert.equal(await p.locator('#marker b').textContent(), 'Nixon Field')
  console.log('Touch joystick, run toggle and map travel passed.')
} finally {
  await b.close()
}
