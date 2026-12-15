// Assemble a one-page visual check from the same camera used for map arrivals.
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { stops, extra } from '../src/map.js'
const services = process.argv.includes('--services')
const academic = process.argv.includes('--academic')
const residences = process.argv.includes('--residences')
const updated = process.argv.includes('--updates')
const halls = process.argv.includes('--halls')
const ids = services
  ? Array.from({ length: 17 }, (_, i) => 68 + i)
  : academic
    ? Array.from({ length: 27 }, (_, i) => 41 + i)
    : residences
      ? Array.from({ length: 14 }, (_, i) => 27 + i)
      : halls
        ? ['flight', 22, 18, 16, 17, 19, 20, 21, 23, 24, 25, 26]
        : updated
          ? [9, 14, 15, 10, 5, 11, 6]
          : [4, 3, 1, 2]
const places = [...stops, ...extra]
const b = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await b.newPage({
    viewport: {
      width: services || academic || halls ? 2112 : 1604,
      height: services ? 2670 : academic ? 4008 : residences ? 3538 : halls ? 1778 : updated ? 2098 : 1008,
    },
  })
  const tiles = ids
    .map((id) => {
      const jpg = readFileSync('.cache/views/' + id + '.jpg').toString('base64')
      return (
        '<figure><img src="data:image/jpeg;base64,' +
        jpg +
        '"><figcaption>' +
        (id === 'flight' ? 'Flight mode' : (services || academic ? id + 1 + ' · ' : '') + places[id].name) +
        '</figcaption></figure>'
      )
    })
    .join('')
  await p.setContent(`<style>
 body{margin:0;background:#fffaf2;display:grid;grid-template-columns:1fr 1fr;gap:4px}
 figure{margin:0;position:relative}
 img{display:block;width:800px;height:502px;object-fit:cover}
 figcaption{position:absolute;bottom:18px;left:20px;font:700 22px Georgia;color:white;background:#132641ee;border:1px solid #ffffff70;padding:10px 19px;border-radius:32px}
 ${updated ? 'figure:first-child{grid-column:span 2} figure:first-child img{width:1604px;height:580px;object-position:50% 44%}' : ''}
 ${services || academic || halls ? 'body{grid-template-columns:repeat(3,1fr);gap:6px}img{width:700px;height:440px}figcaption{font-size:21px;bottom:16px;left:16px}' : ''}
 ${services ? 'figure:last-child{grid-column:span 2}figure:last-child img{width:1406px;object-position:center 43%}' : ''}
 </style>${tiles}`)
  await p.screenshot({
    path: services
      ? 'services.jpg'
      : academic
        ? 'academic.jpg'
        : residences
          ? 'residences.jpg'
          : halls
            ? 'halls.jpg'
            : updated
              ? 'updates.jpg'
              : 'landmarks.jpg',
    quality: 94,
  })
} finally {
  await b.close()
}
