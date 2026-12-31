// Anonymous visit counts through Vercel Web Analytics, on the hosted site only. No names, accounts or
// identifiers are sent: this device works out for itself whether it has been here before.
// Each count is a page view of a made-up address, because the free plan has no custom events.
import { dayNumber } from './daily/rules.js'

const off = !HOSTED || navigator.globalPrivacyControl || navigator.doNotTrack === '1'

export function count(path) {
  if (!off) window.va('pageview', { path })
}

// What the first visit of a day counts as, from the day of the last one.
export function arrival(seen, today) {
  if (!Number.isSafeInteger(seen)) return '/new'
  const gap = today - seen
  if (gap < 1) return
  return gap === 1 ? '/back/next-day' : gap <= 7 ? '/back/same-week' : '/back/later'
}

export function countVisit(cfg, save) {
  if (off) return
  window.va = (...args) => (window.vaq ??= []).push(args)
  const script = document.createElement('script')
  script.src = '/_vercel/insights/script.js'
  script.defer = true
  script.dataset.disableAutoTrack = '1'
  document.head.append(script)
  // Links from other sites may carry their own trackers after the question mark.
  window.va('beforeSend', (event) => ({ ...event, url: event.url.split('?')[0] }))
  count('/')
  const today = dayNumber(Date.now()),
    kind = arrival(cfg.seen, today)
  if (!kind) return
  count(kind)
  cfg.seen = today
  save()
}
