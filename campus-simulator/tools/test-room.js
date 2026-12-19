import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: [
    '--enable-unsafe-swiftshader',
    '--use-angle=metal',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
  ],
})
const errors = [],
  packets = []
async function guest() {
  const p = await browser.newPage({ viewport: { width: 900, height: 540 } })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  await p.goto('http://127.0.0.1:' + (process.env.ROOM_PORT || 4188) + '/')
  return p
}
const count = (p, n) => p.getByText(n + '/15 in session', { exact: false }).waitFor({ timeout: 12000 })
async function travel(p, west) {
  await p.keyboard.press('m')
  await p.click('.campuses button:' + (west ? 'last' : 'first') + '-child')
  await p.locator('#places button').first().click()
}
try {
  const a = await guest()
  a.on('websocket', (ws) => ws.on('framereceived', ({ payload }) => packets.push(JSON.parse(payload))))
  await a.click('#enter')
  await count(a, 1)
  const b = await guest()
  await b.click('#edit-look')
  await b.click('[data-key="coat"][data-value="Scarlet"]')
  await b.click('[data-value="Puffer"]')
  await b.click('#save-look')
  await b.click('#enter')
  await Promise.all([count(a, 2), count(b, 2)])
  await a.waitForTimeout(700)
  await a.screenshot({ path: '.cache/guests.jpg', quality: 92 })
  assert(packets.some((p) => p.look?.coat === 'Scarlet' && p.look.jacket === 'Puffer'))
  await b.keyboard.down('w')
  await b.keyboard.press('Space')
  await b.waitForTimeout(1400)
  await b.keyboard.up('w')
  await b.waitForFunction(() => !document.querySelector('#jump').hasAttribute('aria-disabled'))
  await b.keyboard.press('e')
  await b.waitForTimeout(800)
  assert(packets.some((p) => p.lift > 0))
  assert(packets.some((p) => p.bike && p.z > -30.5))
  const chat = (p) => p.locator('#campusChat')
  await a.getByRole('button', { name: /Open Chat/ }).click()
  await a.getByPlaceholder('Username').fill('Tester' + Date.now())
  await a.getByPlaceholder('Password').fill('sample-test-only')
  await a.getByRole('button', { name: 'Create account' }).click()
  await a.getByPlaceholder('Say something').fill('Meet at Grant Hall!')
  await a.getByPlaceholder('Say something').press('Enter')
  const badge = b.locator('#openChat span')
  await badge.waitFor()
  assert.equal(await badge.textContent(), '1')
  await b.getByRole('button', { name: /Open Chat/ }).click()
  assert.equal(await badge.textContent(), '')
  await chat(b).getByText('Meet at Grant Hall!', { exact: false }).waitFor()
  assert(!(await b.getByPlaceholder('Say something').isVisible()))
  await a.getByText('Sign out', { exact: true }).click()
  await a.getByPlaceholder('Username').waitFor()
  for (const p of [a, b]) await p.keyboard.press('Escape')
  await travel(b, true)
  await a.waitForTimeout(1000)
  assert(packets.some((p) => p.left))
  await count(a, 2)
  await travel(a, true)
  await a.waitForTimeout(1000)
  assert(packets.some((p) => p.west))
  await count(a, 2)
  await b.close()
  await count(a, 1)
  assert.deepEqual(errors, [])
  console.log('Two guests, outfit, walking, jump, bike, campus separation, reunion and exit passed.')
} finally {
  await browser.close()
}
