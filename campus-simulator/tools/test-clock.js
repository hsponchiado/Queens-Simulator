import assert from 'node:assert/strict'
import { kingstonTime } from '../src/kingston.js'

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
