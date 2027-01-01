// The rules of the daily hunt, without a page or a scene, so that Node can test them.
import { kingstonDate } from '../kingston.js'

// The Kingston date of day 1.
export const LAUNCH = [2026, 12, 30]
export const GUESSES = 3
export const levels = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

// Calendar days are compared in UTC, where every day has 24 hours.
export function dayNumber(now) {
  const { year, month, day } = kingstonDate(now)
  const [y, m, d] = LAUNCH
  return (Date.UTC(year, month - 1, day) - Date.UTC(y, m - 1, d)) / 864e5 + 1
}

// Whole minutes until midnight in Kingston.
export function minutesLeft(now) {
  const left = 1440 - kingstonDate(now).minutes
  // The clocks may change before then, and the guess lands an hour to either side of midnight.
  const off = kingstonDate(now + left * 6e4).minutes
  return left + (off > 720 ? 1440 - off : -off)
}

// Each time a list runs out, its level moves on by a step of its own, so the days come back mixed.
// These steps rarely put neighbours on the same day, and give two years of different days.
const steps = { easy: 0, medium: 5, hard: 20 }
export function placeOn(day, key, list) {
  const n = list.length,
    i = day - 1 + Math.floor((day - 1) / n) * steps[key]
  return list[((i % n) + n) % n]
}

// null when the guess is right. Otherwise how far off it is, or that the campus is wrong.
export function judge({ west, eye, to, near }, x, z, onWest) {
  if (Boolean(west) !== onWest) return { west: Boolean(west) }
  const [u, , v] = [eye, to].reduce((a, b) =>
    Math.hypot(b[0] - x, b[2] - z) < Math.hypot(a[0] - x, a[2] - z) ? b : a,
  )
  const metres = Math.hypot(u - x, v - z)
  if (metres <= near) return null
  const names = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
  const turn = Math.round((Math.atan2(u - x, z - v) * 4) / Math.PI)
  return { metres: Math.round(metres / 10) * 10, way: names[(turn + 8) % 8] }
}

// Read the save, which may be missing, damaged or from another day.
export function load(saved, today) {
  const old = saved && typeof saved === 'object' ? saved : {},
    count = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0),
    day = (v) => (Number.isSafeInteger(v) ? v : null)
  const daily = {
    day: today,
    levels: {},
    lastDay: day(old.lastDay),
    streak: count(old.streak),
    best: count(old.best),
    snowDay: day(old.snowDay),
    finished: count(old.finished),
    hardFound: count(old.hardFound),
  }
  if (daily.lastDay === null) daily.streak = 0
  daily.best = Math.max(daily.best, daily.streak)
  if (old.day === today)
    for (const key in levels) {
      const level = old.levels?.[key]
      if (!['playing', 'found', 'missed'].includes(level?.state)) continue
      const { state, guesses, time, clue } = level
      daily.levels[key] = {
        state,
        guesses: Math.min(count(guesses), state === 'playing' ? GUESSES - 1 : GUESSES),
        time: Number.isFinite(time) && time > 0 ? time : 0,
        ...(typeof clue === 'string' && { clue }),
      }
      // Every place found took at least one guess.
      if (state === 'found') daily.levels[key].guesses ||= 1
    }
  return daily
}

// A single missed day is a snow day, unless one of the six days before it was a snow day too.
// Two missed days in a row always end the streak.
function excused({ lastDay, snowDay }, day) {
  return day - lastDay === 2 && (snowDay === null || lastDay + 1 - snowDay >= 7)
}
// The streak as it stands today, which is 0 once it can no longer be continued.
export function streakNow(daily) {
  return daily.day - daily.lastDay <= 1 || excused(daily, daily.day) ? daily.streak : 0
}

// Finish a level on the day it belongs to, even if midnight has passed since.
export function finish(daily, key, found) {
  const { day, lastDay } = daily
  daily.levels[key].state = found ? 'found' : 'missed'
  delete daily.levels[key].clue
  daily.finished++
  if (found && key === 'hard') daily.hardFound++
  // The second level of a day, or a clock that went backwards, changes nothing.
  if (daily.streak && day <= lastDay) {
    // A lone day far ahead came from a wrong clock. Forget it, or no day before it would ever count.
    if (daily.streak === 1 && lastDay - day > 2) Object.assign(daily, { lastDay: day, snowDay: null })
    return
  }
  const snowed = daily.streak && excused(daily, day)
  daily.streak = daily.streak && (snowed || day - lastDay === 1) ? daily.streak + 1 : 1
  if (snowed) daily.snowDay = day - 1
  daily.lastDay = day
  daily.best = Math.max(daily.best, daily.streak)
}

// The symbol in page.html that shows how a level went.
export function badge(level) {
  if (level?.state === 'found') return ['first', 'second', 'third'][level.guesses - 1]
  return level?.state === 'missed' ? 'missed' : 'unplayed'
}
