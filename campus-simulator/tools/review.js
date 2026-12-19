import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
mkdirSync('.cache/views', { recursive: true })
const b = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
})
try {
  const page = await b.newPage({ viewport: { width: 1100, height: 690 } })
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 600))
  })
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.click('#enter')
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 9000 })
  await page.addStyleTag({ content: '#hud{display:none}' })
  for (let id of process.argv.slice(2)) {
    // The school spans two columns in the services gallery.
    await page.setViewportSize({ width: +id === 84 ? 2205 : 1100, height: 690 })
    await page.keyboard.press('m')
    await page.locator('#places button').nth(+id).click({ timeout: 5000 })
    await page.evaluate(
      () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res()))),
    )
    await page.screenshot({ path: '.cache/views/' + id + '.jpg', quality: 93 })
  }
} finally {
  await b.close()
}
