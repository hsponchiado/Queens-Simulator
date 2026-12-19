import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

for (const allowed of [true, false]) {
  const policy = allowed ? 'no-user-gesture-required' : 'document-user-activation-required'
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader', '--use-angle=metal', '--autoplay-policy=' + policy],
  })
  try {
    const page = await browser.newPage()
    page.setDefaultTimeout(12000)
    await page.goto(process.argv[2] || new URL('../dist/index.html', import.meta.url).href)
    await page.waitForSelector('#enter:enabled')
    const audio = page.locator('audio')
    assert.equal(await page.innerText('#welcome-sound'), 'Mute')
    if (allowed) await page.waitForFunction(() => document.querySelector('audio').currentTime > 0.1)
    else assert(await audio.evaluate(a => a.paused))
    const time = await audio.evaluate(a => a.currentTime)
    await page.click('#enter')
    await page.waitForFunction(t => document.querySelector('audio').currentTime > t + 0.1, time)
    assert(await audio.evaluate(a => a.loop && a.volume === 0.5 && a.duration > 143 && a.duration < 144))
    await page.click('#sound')
    assert(await audio.evaluate(a => a.paused))
    await page.keyboard.press('w')
    assert(await audio.evaluate(a => a.paused))
    await page.click('#sound')
    assert(await audio.evaluate(a => !a.paused))
    await page.reload()
    await page.click('#welcome-sound')
    assert.equal(await page.innerText('#welcome-sound'), 'Unmute')
    await page.click('#enter')
    await page.keyboard.press('w')
    assert(await audio.evaluate(a => a.paused))
    console.log(policy, 'welcome, playback, volume, loop and mute passed')
  } finally {
    await browser.close()
  }
}
