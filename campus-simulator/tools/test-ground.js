// The survey behind the crisp ground edges must agree with the shapes it was drawn from.
import assert from 'node:assert/strict'
import { survey, STREET, WALK, YARD } from '../src/survey.js'
import { box, segmentDistance } from '../src/map.js'
const field = survey(200, 1024)
const street = [
  [-80, -30],
  [10, 12],
  [70, 5],
]
field.line(STREET, 8, street)
field.line(WALK, 2.2, [
  [-20, -60],
  [-20, 60],
])
field.ring(WALK, box(50, 50, 30, 20), 0.4)
field.ring(WALK, box(50, 50, 6, 6), 0, true)
field.ring(YARD, box(-60, 50, 30, 24))
let seed = 1
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
for (let i = 0; i < 4000; i++) {
  const x = random() * 180 - 90,
    z = random() * 180 - 90
  const actual = 4 - Math.min(...[1, 2].map((j) => segmentDistance(x, z, street[j - 1], street[j])))
  const d = field.at(x, z, STREET)
  // The far range is clipped, and a ridge in the middle of a road is rounded a little.
  assert(Math.abs(d - Math.max(-1.5, Math.min(3.6, actual))) < 0.16, 'Street is off at ' + [x, z, d, actual])
}
assert(Math.abs(field.at(-20, 0, WALK) - 1.1) < 0.12)
assert(field.at(50, 50, WALK) < -1.4, 'The carved hole must be open')
assert(Math.abs(field.at(50, 41, WALK) - 1) < 0.05)
assert(Math.abs(field.at(-46, 50, YARD) - 1) < 0.05)
assert(Math.abs(field.heading(-20, 30) - Math.PI / 2) < 0.02)
assert(Math.abs(field.heading(60, 55) - 0.4) < 0.02)
assert(field.verge(-18, 50) && !field.verge(-20, 50) && !field.verge(0, 80))
console.log('Ground survey passed')
