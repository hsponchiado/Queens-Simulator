const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Toronto',
  hourCycle: 'h23',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function kingstonDate(now) {
  const part = Object.fromEntries(clock.formatToParts(now).map(({ type, value }) => [type, value]))
  return {
    year: Number(part.year),
    month: Number(part.month),
    day: Number(part.day),
    weekend: part.weekday === 'Sat' || part.weekday === 'Sun',
    minutes: Number(part.hour) * 60 + Number(part.minute),
  }
}

export function isWinter(now) {
  const { month } = kingstonDate(now)
  return month === 12 || month < 4
}

export function kingstonTime(now) {
  const { minutes } = kingstonDate(now)
  const period = minutes < 450 || minutes >= 1200 ? 3 : minutes < 720 ? 0 : minutes < 1095 ? 1 : 2
  const minute = String(minutes % 60).padStart(2, '0')
  return {
    period,
    label: `${Math.floor(minutes / 60) % 12 || 12}:${minute} ${minutes < 720 ? 'AM' : 'PM'}`,
  }
}

// '2:30 PM' to minutes after midnight, so the tower clock can copy the HUD.
export function labelMinutes(label) {
  const [, hour, minute, half] = label.match(/(\d+):(\d+) (.)/)
  return (Number(hour) % 12) * 60 + Number(minute) + (half === 'P' ? 720 : 0)
}

// Hour, weekday level between classes, weekend level.
const rhythm = [
  [0, 0.12, 0.12],
  [2, 0.1, 0.1],
  [6, 0.1, 0.1],
  [8, 0.32, 0.12],
  [9.5, 0.45, 0.18],
  [11.5, 0.5, 0.3],
  [12.5, 0.62, 0.38],
  [13.5, 0.5, 0.38],
  [16.5, 0.42, 0.32],
  [18.5, 0.3, 0.26],
  [22, 0.2, 0.2],
  [24, 0.12, 0.12],
]
// How full the paths are, 0 to 1. Lectures begin on the half hour, 8:30 to 17:30.
// Pass minutes to ask about another time on the same day.
export function campusBusy(now, minutes) {
  const date = kingstonDate(now)
  minutes ??= date.minutes
  const hour = minutes / 60
  const i = rhythm.findIndex(([h]) => h > hour)
  const a = rhythm[i - 1],
    b = rhythm[i],
    column = date.weekend ? 2 : 1
  const level = a[column] + ((b[column] - a[column]) * (hour - a[0])) / (b[0] - a[0])
  if (date.weekend || minutes < 480 || minutes > 1080) return level
  // Walkers build up to a peak seven minutes before class and thin out after it.
  const late = ((minutes - 23 + 90) % 60) - 30
  return level + (0.95 - level) * Math.exp(-((late / 6) ** 2))
}
