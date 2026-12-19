import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { violatesChatRule } from './chat-filter.js'

for (const text of [
  'as soon as class ends',
  'Meet at Grant Hall!',
  'pass the ball',
  'go to Queen’s',
  'assignment',
  'grass',
  'campus tour',
]) {
  assert(!violatesChatRule(text), text)
}
const violations = ['fuck you', 'B1TCH', 'f.u.c.k']
for (const text of [...violations, 'fuuuuck', 'SHIT!', 'kill yourself', 'a$$hole'])
  assert(violatesChatRule(text), text)

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  page.setDefaultTimeout(12000)
  await page.goto('http://127.0.0.1:' + (process.env.ROOM_PORT || 4189) + '/')
  await page.click('#enter')
  await page.click('#openChat')
  const user = 'Check' + Date.now()
  const login = async (action) => {
    await page.fill('[aria-label=Username]', user)
    await page.fill('[aria-label=Password]', 'local-test-only-123')
    await page.getByRole('button', { name: action, exact: true }).click()
    await page.waitForSelector('#campusChat footer')
  }
  await login('Create account')
  const input = page.getByPlaceholder('Say something')
  for (const [i, text] of violations.entries()) {
    await input.fill(text)
    await input.press('Enter')
    await page.waitForSelector('#chatWarning[open]')
    assert.equal(await page.innerText('#chatWarning b'), 'STRIKE ' + (i + 1) + ' OF 3')
    if (i === 0) await page.screenshot({ path: '.cache/warning.png' })
    assert.equal(await page.locator('#campusChat section div').count(), 0)
    await page.click('#chatWarning button')
  }
  assert(!(await input.isVisible()))
  await page.click('#campusChat footer button')
  await login('Sign in')
  assert(!(await input.isVisible()))
  const result = await page.evaluate(async () => {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'hello' }),
    })
    return [response.status, (await response.json()).strikes]
  })
  assert.deepEqual(result, [403, 3])
  console.log('Moderation, three popups, read-only ban, re-login and direct send denial passed.')
} finally {
  await browser.close()
}
