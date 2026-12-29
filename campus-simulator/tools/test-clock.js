import assert from 'node:assert/strict'
import { kingstonTime, labelMinutes, campusBusy, isWinter } from '../src/kingston.js'
import { drawClock } from '../src/architecture.js'

// Same local boundaries in standard time and daylight saving time.
for (const [day, offset] of [['2026-12-15', '-05:00'], ['2026-07-15', '-04:00']]) {
  for (const [time, label, period] of [
    ['00:00', '12:00 AM', 3],
    ['07:29', '7:29 AM', 3],
    ['07:30', '7:30 AM', 0],
    ['11:59', '11:59 AM', 0],
    ['12:00', '12:00 PM', 1],
    ['14:19', '2:19 PM', 1],
    ['18:14', '6:14 PM', 1],
    ['18:15', '6:15 PM', 2],
    ['19:59', '7:59 PM', 2],
    ['20:00', '8:00 PM', 3],
  ]) {
    assert.deepEqual(kingstonTime(Date.parse(`${day}T${time}:00${offset}`)), { label, period })
  }
}

// The tower hands copy the HUD label, and both turn clockwise from twelve.
assert.equal(labelMinutes('12:00 AM'), 0)
assert.equal(labelMinutes('12:05 PM'), 725)
assert.equal(labelMinutes('9:00 PM'), 1260)
function hands(label) {
  let angle = 0
  const saved = [],
    drawn = []
  const context = {
    setTransform: () => (angle = 0),
    rotate: (a) => (angle += a),
    save: () => saved.push(angle),
    restore: () => (angle = saved.pop()),
    fillRect: (x, y) => y < -100 && x !== -3 && drawn.push(((angle * 180) / Math.PI) % 360),
    beginPath() {},
    arc() {},
    fill() {},
    fillText() {},
  }
  drawClock(context, labelMinutes(label))
  return drawn.map((a) => Math.round(a * 10) / 10)
}
assert.deepEqual(hands('4:24 PM'), [132, 144])
assert.deepEqual(hands('2:30 PM'), [75, 180])
assert.deepEqual(hands('9:00 PM'), [270, 0])

// Kingston local time decides how busy campus is, on both sides of the clock change.
const at = (day, time, offset) => Date.parse(`${day}T${time}:00${offset}`)
for (const [day, offset] of [['2026-11-17', '-05:00'], ['2026-09-15', '-04:00']]) {
  const busy = (time) => campusBusy(at(day, time, offset))
  let previous = busy('00:00')
  for (let m = 0; m < 1440; m++) {
    const level = busy(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'))
    assert(level >= 0.1 && level <= 1 && Math.abs(level - previous) < 0.12, 'jump at minute ' + m)
    previous = level
  }
  assert(busy('08:23') > 0.9 && busy('13:23') > 0.9)
  assert(busy('13:23') > busy('13:00') + 0.3)
  assert(busy('12:55') > busy('16:55') && busy('16:55') > busy('21:00'))
  assert(busy('03:00') < 0.12)
}
const saturday = at('2026-11-21', '13:23', '-05:00')
assert(campusBusy(saturday) < 0.5)
assert.equal(campusBusy(at('2026-11-17', '03:00', '-05:00'), 803), campusBusy(at('2026-11-17', '13:23', '-05:00')))

// Winter runs from December to March in Kingston, whatever the player's time zone.
for (const [time, winter] of [
  ['2026-11-30T23:59:00-05:00', false],
  ['2026-12-01T00:00:00-05:00', true],
  ['2027-03-31T23:59:00-04:00', true],
  ['2027-04-01T00:00:00-04:00', false],
])
  assert.equal(isWinter(Date.parse(time)), winter)
