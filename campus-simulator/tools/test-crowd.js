import { chromium } from 'playwright-core'
import { WebSocket } from 'ws'
import { once } from 'node:events'
import assert from 'node:assert/strict'
const origin = 'http://127.0.0.1:' + (process.env.ROOM_PORT || 4188)
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
const peers = [],
  errors = []
let timer
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 720 } })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(origin)
  await page.click('#enter')
  await page.getByText('1/15 in session').waitFor()
  for (let i = 0; i < 14; i++) {
    const peer = new WebSocket(origin + '/room', { origin })
    peers.push(peer)
    await once(peer, 'message')
  }
  timer = setInterval(
    () =>
      peers.forEach((p, i) => {
        if (p.readyState === 1)
          p.send(
            JSON.stringify({
              x: -29.4 + ((i % 5) - 2) * 1.6,
              z: -30.5 + Math.floor(i / 5) * 2 + Math.sin(Date.now() / 700 + i),
              face: 0,
              west: false,
              run: false,
              bike: i % 5 === 0,
              lift: 0,
            }),
          )
      }),
    110,
  )
  await page.getByText('15/15 in session').waitFor({ timeout: 8000 })
  await page.waitForTimeout(2500)
  await page.screenshot({ path: '.cache/crowd.jpg' })
  assert(peers.every((p) => p.readyState === 1))
  assert.deepEqual(errors, [])
  console.log('Full room rendered with 14 simulated peers')
} finally {
  clearInterval(timer)
  for (const p of peers) p.close()
  await browser.close()
}
