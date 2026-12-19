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
const errors = []
async function guest() {
  const p = await browser.newPage({ viewport: { width: 900, height: 540 } })
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  await p.goto('http://127.0.0.1:' + (process.env.ROOM_PORT || 4188) + '/')
  return p
}
async function arrive(p) {
  await p.click('#enter')
  await p.waitForSelector('#sessionCount')
  await p.keyboard.press('m')
  await p.locator('#places button').filter({ hasText: 'Tindall Field' }).first().click({ timeout: 5000 })
  await p.waitForSelector('#snowJoin', { timeout: 5000 })
}
try {
  const a = await guest()
  let target, shooter
  a.on('websocket', (ws) =>
    ws.on('framesent', ({ payload }) => {
      const state = JSON.parse(payload)
      if (state.x !== undefined) target = state
    }),
  )
  await arrive(a)
  await a.keyboard.press('f')
  await a.waitForSelector('#snowClock', { timeout: 5000 })
  async function until(predicate) {
    for (let i = 0; i < 80; i++) {
      if (target && predicate(target)) return
      await a.waitForTimeout(60)
    }
    assert.fail('Movement not observed: ' + JSON.stringify(target))
  }
  await a.keyboard.down('Shift')
  await a.keyboard.down('w')
  await until((p) => p.run)
  await a.keyboard.down('c')
  await until((p) => p.crouch > 0.85 && p.run)
  await a.keyboard.press('Space')
  await until((p) => p.lift > 0.35 && p.crouch < 0.4)
  await a.keyboard.up('Shift')
  await until((p) => !p.lift && p.crouch > 0.85 && p.run)
  const landingX = target.x
  await until((p) => p.x < landingX - 3 && p.run)
  await a.keyboard.up('c')
  await a.keyboard.up('w')
  await until((p) => !p.lift && !p.crouch)
  await a.waitForTimeout(300)
  const b = await guest()
  b.on('websocket', (ws) =>
    ws.on('framesent', ({ payload }) => {
      const state = JSON.parse(payload)
      if (state.x !== undefined) shooter = state
    }),
  )
  await arrive(b)
  await b.screenshot({ path: '.cache/snowJoin.jpg' })
  await b.setViewportSize({ width: 1240, height: 700 })
  await b.waitForTimeout(400)
  await b.screenshot({ path: '.cache/tindall.jpg' })
  await b.setViewportSize({ width: 900, height: 540 })
  await b.mouse.move(450, 270)
  await b.keyboard.press('f')
  await b.waitForFunction(
    () => document.querySelector('#snowClock').textContent.includes('2 players'),
    null,
    { timeout: 6000 },
  )
  await b.waitForTimeout(650)
  // Aim at the other player's actual position and let the server resolve the hit.
  const angle = Math.atan2(target.x - shooter.x, target.z - shooter.z) - shooter.face
  const movementX = -Math.atan2(Math.sin(angle), Math.cos(angle)) / 0.003
  await b.dispatchEvent(
    '#view',
    await b.evaluate(() => (document.pointerLockElement ? 'mousemove' : 'pointermove')),
    { pointerType: 'mouse', movementX: Math.round(movementX), movementY: 5 },
  )
  await b.waitForTimeout(400)
  await b.screenshot({ path: '.cache/snowFPS.jpg' })
  await a.keyboard.down('c')
  await until((p) => p.crouch > 0.95)
  await b.waitForTimeout(350)
  await b.screenshot({ path: '.cache/tindall-crouch.jpg' })
  await a.keyboard.up('c')
  await until((p) => !p.crouch)
  await b.waitForTimeout(300)
  await b.mouse.click(450, 270, { button: 'left' })
  await b.waitForFunction(() => document.querySelector('#snowAmmo strong').textContent === '4 / 5', null, {
    timeout: 4500,
  })
  await Promise.all(
    [a, b].map((p) =>
      p.waitForFunction(() => document.querySelector('#snowGame aside div span')?.textContent === '1', null, {
        timeout: 4000,
      }),
    ),
  )
  await b.screenshot({ path: '.cache/snowScore.jpg' })
  await b.waitForTimeout(500)
  await b.mouse.click(450, 270, { button: 'right' })
  await b.waitForFunction(() => document.querySelector('#snowAmmo strong').textContent === '5 / 5', null, {
    timeout: 4000,
  })
  await b.keyboard.press('Escape')
  await b.waitForSelector('#snowJoin', { timeout: 4000 })
  await a.waitForFunction(() => document.querySelector('#snowClock').textContent.includes('Practice'), null, {
    timeout: 4000,
  })
  assert.deepEqual(errors, [])
  console.log('Tindall join, first person, match, throw, shared hit, scoop, exit and practice passed.')
} finally {
  await browser.close()
}
