const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Toronto',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})

export function kingstonTime(now) {
  const [hour, minute] = clock.format(now).split(':')
  const minutes = Number(hour) * 60 + Number(minute)
  const period = minutes < 450 || minutes >= 1200 ? 3 : minutes < 720 ? 0 : minutes < 1095 ? 1 : 2
  return { period, label: `${Number(hour) % 12 || 12}:${minute} ${minutes < 720 ? 'AM' : 'PM'}` }
}
