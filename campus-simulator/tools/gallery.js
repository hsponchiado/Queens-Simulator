// Assemble a one-page visual check from the same camera used for map arrivals.
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { stops } from '../src/map.js'
const b = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await b.newPage({ viewport: { width: 1604, height: 1008 } })
  const tiles = [4, 3, 1, 2]
    .map((id) => {
      const jpg = readFileSync('.cache/views/' + id + '.jpg').toString('base64')
      return (
        '<figure><img src="data:image/jpeg;base64,' +
        jpg +
        '"><figcaption>' +
        stops[id].name +
        '</figcaption></figure>'
      )
    })
    .join('')
  await p.setContent(`<style>
 body{margin:0;background:#fffaf2;display:grid;grid-template-columns:1fr 1fr;gap:4px}
 figure{margin:0;position:relative}
 img{display:block;width:800px;height:502px;object-fit:cover}
 figcaption{position:absolute;bottom:18px;left:20px;font:700 22px Georgia;color:white;background:#132641ee;border:1px solid #ffffff70;padding:10px 19px;border-radius:32px}
 </style>${tiles}`)
  await p.screenshot({ path: 'landmarks.jpg', quality: 94 })
} finally {
  await b.close()
}
