// Clothes earned by playing the daily hunt and walking the tours.
import { stops } from './map.js'
import { westStops } from './westPlan.js'

// Saved values may be missing or damaged.
const number = (v) => (Number.isFinite(v) ? v : 0)
const list = (v) => (Array.isArray(v) ? v : [])
const seen = (visited, places) => places.filter((s) => list(visited).includes(s.id)).length
const streak = (cfg) => Math.max(number(cfg.daily?.best), number(cfg.daily?.streak))
const toured = (cfg) => seen(cfg.visited, stops) + seen(cfg.westVisited, westStops)

export const rewards = [
  ['Queen’s toque', 'hat', 'Queen’s toque', 'Finish a daily level', 1, (cfg) => number(cfg.daily?.finished)],
  ['Tricolour scarf', 'scarf', 'Tricolour', '3-day streak', 3, streak],
  ['Gold bike', 'bike', 'Gold', '7-day streak', 7, streak],
  [
    'Gaels jersey',
    'jacket',
    'Gaels jersey',
    'Find 10 Hard places',
    10,
    (cfg) => number(cfg.daily?.hardFound),
  ],
  ['Purple jacket', 'jacket', 'Purple', 'Finish both campus tours', stops.length + westStops.length, toured],
  ['Tricolour jacket', 'jacket', 'Tricolour', '30-day streak', 30, streak],
].map(([name, key, value, how, goal, count]) => ({
  name,
  key,
  value,
  how,
  goal,
  count,
  done: (cfg) => count(cfg) >= goal,
}))

// Tours can be reset, so earned items are written down for good.
export function award(cfg) {
  const earned = list(cfg.earned),
    fresh = rewards.filter((r) => !earned.includes(r.name) && r.done(cfg))
  cfg.earned = [...earned, ...fresh.map((r) => r.name)]
  return fresh
}
export const locked = (cfg, key, value) =>
  rewards.find(
    (r) => r.key === key && r.value === value && !list(cfg.earned).includes(r.name) && !r.done(cfg),
  )
