import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright-core'
const b = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', console.error)
  page.on('console', (m) => console.log(m.text().slice(0, 700)))
  await page.goto(pathToFileURL(resolve('dist/index.html')).href)
  await page.click('#enter')
  await page.waitForTimeout(900)
  await page.screenshot({ path: 'preview.jpg', quality: 94 })
} finally {
  await b.close()
}
