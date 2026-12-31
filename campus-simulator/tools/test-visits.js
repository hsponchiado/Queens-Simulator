// Visit counts on the hosted build: node tools/build.js --hosted && node tools/test-visits.js
// A stand-in for Vercel's script records what would be sent. Nothing leaves this computer.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8')
assert(html.includes('/_vercel/insights/script.js'), 'Build with --hosted first')
const site = 'https://campus.test/'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
const context = await browser.newContext({ viewport: { width: 1000, height: 700 } })
const errors = []
let sent = [],
  tracked = true
await context.route('**/*', (route) => {
  const url = route.request().url()
  if (url === site) return route.fulfill({ contentType: 'text/html', body: html })
  if (url === site + '_vercel/insights/script.js' && tracked)
    return route.fulfill({
      contentType: 'text/javascript',
      body: `if (document.currentScript.dataset.disableAutoTrack !== '1') sent('automatic')
        window.va = (kind, data) => kind === 'beforeSend' || sent(kind + ' ' + JSON.stringify(data))
        window.vaq.forEach((args) => window.va(...args))`,
    })
  return route.fulfill({ status: 404, body: '' })
})
await context.exposeFunction('sent', (what) => sent.push(what))
await context.addInitScript(() => {
  const D = Date,
    start = D.now(),
    noon = Date.parse('2027-01-10T17:00:00Z')
  globalThis.Date = class extends D {
    constructor(...a) {
      a.length ? super(...a) : super(Date.now())
    }
    static now() {
      return D.now() - start + noon + Number(localStorage.getItem('later') ?? 0) * 864e5
    }
  }
})
const page = await context.newPage()
page.setDefaultTimeout(15000)
page.on('pageerror', (e) => errors.push(e.stack))
const views = (...paths) => paths.map((path) => `pageview {"path":"${path}"}`)
async function open(later) {
  sent = []
  if (later !== undefined) await page.evaluate((d) => localStorage.setItem('later', d), later)
  await page.goto(site, { waitUntil: 'load' })
  await page.waitForTimeout(200)
  return sent
}
try {
  assert.deepEqual(await open(), views('/', '/new'))
  assert.deepEqual(await open(), views('/'))
  assert.deepEqual(await open(1), views('/', '/back/next-day'))
  assert.deepEqual(await open(4), views('/', '/back/same-week'))
  // A clock set back is not a new day.
  assert.deepEqual(await open(2), views('/'))
  assert.deepEqual(await open(40), views('/', '/back/later'))
  // Two levels in a day count once.
  await page.click('#enter')
  await page.waitForSelector('#arrival', { state: 'detached' })
  sent = []
  for (const level of ['Easy', 'Medium']) {
    await page.click('#daily')
    await page.locator('.daily .place', { hasText: level }).click()
    await page.waitForSelector('.hunting #hunt')
    await page.waitForSelector('#panel', { state: 'hidden' })
    await page.click('#give-up')
    await page.click('#give-up')
    await page.waitForSelector('#panel[open]')
    await page.click('#dismiss')
  }
  assert.deepEqual(sent, views('/daily'))
  // The game runs when the counter is blocked or not switched on, and stays silent when asked to.
  tracked = false
  await open(41)
  await page.click('#enter')
  await page.waitForSelector('#arrival', { state: 'detached' })
  tracked = true
  await context.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }),
  )
  assert.deepEqual(await open(42), [])
  assert.deepEqual(errors, [])
  console.log('New, returning, daily, blocked and opted-out visits passed.')
} finally {
  await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))])
}
process.exit()
