// Queen's Daily: three pictures of campus a day, and a walk to find where each was taken.
import easy from './daily/easy.js'
import medium from './daily/medium.js'
import hard from './daily/hard.js'
import {
  GUESSES,
  dayNumber,
  finish,
  judge,
  levels,
  load,
  minutesLeft,
  placeOn,
  shareText,
  square,
  streakNow,
} from './daily/rules.js'
import { onWest } from './map.js'

const lists = { easy, medium, hard }
const $ = (s) => document.querySelector(s)
const clock = (time) => Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0')
const campusName = (west) => (west ? 'West' : 'Main') + ' Campus'
const outcome = ({ state, guesses }) =>
  state === 'found' ? `Found on the ${['first', 'second', 'third'][guesses - 1]} guess` : 'Not found'

// game holds the few things that need the scene or the panel: see the call in game.js.
export function daily(cfg, game) {
  const hud = $('#hud'),
    card = $('#hunt'),
    photo = $('#photo'),
    swap = $('#swap'),
    quit = $('#give-up')
  let level, key, place
  function refresh() {
    if (!level) cfg.daily = load(cfg.daily, dayNumber(Date.now()))
    const done = Object.values(cfg.daily.levels).filter((l) => l.state !== 'playing').length
    $('#daily span').textContent = done + ' / 3'
    $('#daily').setAttribute('aria-label', `Queen’s Daily, ${done} of 3 levels done`)
  }
  refresh()
  // Midnight may pass while the campus is open.
  setInterval(refresh, 30000)

  function text(parent, tag, words, cls = '') {
    const el = document.createElement(tag)
    el.className = cls
    el.textContent = words
    parent.append(el)
    return el
  }
  function streakLine(parent) {
    const { best, lastDay, day } = cfg.daily,
      streak = streakNow(cfg.daily)
    let words = streak ? `🔥 ${streak}-day streak` : 'Finish any level to start a streak.'
    if (streak && best > streak) words += ` · best ${best}`
    if (streak && lastDay < day)
      words +=
        day - lastDay > 1 ? ' · saved by a snow day, play today to keep it' : ' · play today to keep it'
    text(parent, 'p', words, 'streak')
  }

  function overview() {
    refresh()
    const { day, levels: played } = cfg.daily
    game.open('Queen’s Daily #' + day)
    const box = game.section('daily')
    text(
      box,
      'p',
      'Where on campus was the picture taken? Walk or cycle there and press I’m here. You have three guesses.',
    )
    streakLine(box)
    const rows = text(box, 'div', '', 'tourRows')
    for (const k in levels) {
      const past = played[k]?.state !== 'playing' && played[k]
      const row = past ? text(rows, 'div', '', 'place') : game.button(rows, '', () => play(k))
      row.className = 'place' + (past ? ' done' : '')
      text(row, 'i', square(past)).setAttribute('aria-hidden', 'true')
      text(row, 'b', levels[k])
      if (past) text(row, 'span', placeOn(day, lists[k]).name)
      text(row, 'small', past ? outcome(past) : 'Play')
    }
    const left = minutesLeft(Date.now())
    text(box, 'p', `New places in ${Math.floor(left / 60)} h ${left % 60} min, at midnight in Kingston.`)
    if (Object.values(played).some((l) => l.state !== 'playing')) shareButton(game.section('options'))
  }

  function shareButton(parent) {
    // The result as it stands now, even if the button is pressed after midnight.
    const words = shareText(cfg.daily)
    const share = game.button(
      parent,
      'Share result',
      async () => {
        if (navigator.share && matchMedia('(pointer: coarse)').matches)
          try {
            return await navigator.share({ text: words })
          } catch (e) {
            if (e.name === 'AbortError') return
          }
        const box = document.createElement('textarea')
        box.readOnly = true
        box.rows = 3
        box.value = words
        box.setAttribute('aria-label', 'Your result')
        let copied = false
        try {
          await navigator.clipboard.writeText(words)
          copied = true
        } catch {
          parent.append(box)
          box.select()
          copied = document.execCommand('copy')
        }
        // As a last resort leave the text on show, selected and ready to copy.
        if (copied) box.remove()
        share.textContent = copied ? 'Copied' : 'Copy the text'
        share.focus()
        if (!copied) box.select()
      },
      true,
    )
  }

  // Only the words that change while playing.
  function update() {
    const left = GUESSES - level.guesses
    $('#tries').setAttribute('aria-label', left + (left === 1 ? ' guess left' : ' guesses left'))
    ;[...$('#tries').children].forEach((dot, i) => dot.classList.toggle('used', i >= left))
    $('#clue').textContent = level.clue ?? ''
    $('#clue').hidden = !level.clue
    swap.textContent = 'Go to ' + campusName(!onWest)
    $('#spent').textContent = clock(level.time)
  }
  function enlarge(large) {
    card.classList.toggle('large', large)
    photo.setAttribute('aria-expanded', String(large))
    photo.title = large ? 'Make the picture smaller' : 'Make the picture larger'
    quit.textContent = 'Give up'
  }

  function play(k) {
    refresh()
    const { day, levels: played } = cfg.daily
    // The set may have changed at midnight while the panel was open.
    if (played[k] && played[k].state !== 'playing') return overview()
    game.open('Queen’s Daily')
    text(game.section(), 'p', 'Taking today’s picture…')
    // Show that line first: West Campus may have to be built.
    setTimeout(() => {
      key = k
      place = placeOn(day, lists[k])
      level = played[k] ??= { state: 'playing', guesses: 0, time: 0 }
      game.begin()
      const shot = game.photograph(place)
      shot.setAttribute('role', 'img')
      shot.setAttribute('aria-label', 'Picture of the place to find')
      photo.replaceChildren(shot)
      $('#level').textContent = levels[k]
      $('#hint').textContent = k === 'easy' ? place.hint : ''
      hud.classList.add('hunting')
      enlarge(true)
      update()
      game.save()
      game.close()
      photo.focus({ preventScroll: true })
    }, 60)
  }

  function guess() {
    const miss = judge(place, ...game.where(), onWest)
    level.guesses++
    if (!miss || level.guesses === GUESSES) return end(!miss)
    const far = miss.west === undefined
    level.clue = far
      ? `From your last guess: ${miss.metres} m ${miss.way}`
      : `It is on ${campusName(miss.west)}`
    game.save()
    update()
    const left = GUESSES - level.guesses
    // The clue is on the card. Make it small, so the way there is in view.
    enlarge(false)
    game.toast('Not here. ' + (left === 1 ? 'One guess left.' : `${left} guesses left.`))
  }

  function end(found) {
    finish(cfg.daily, key, found)
    const past = level,
      shot = photo.firstChild
    level = null
    game.release()
    hud.classList.remove('hunting')
    const news = game.reward()
    game.save()
    game.open(found ? 'You found it!' : 'Not this time')
    const box = game.section('daily')
    shot.setAttribute('aria-label', 'Picture of ' + place.name)
    box.append(shot)
    text(box, 'h3', place.name)
    text(box, 'p', place.fact)
    text(box, 'p', `${square(past)} ${levels[key]} · ${outcome(past)} · ${clock(past.time)}`, 'result')
    streakLine(box)
    if (news) {
      const won = text(box, 'div', '', 'won')
      text(won, 'b', news)
      game.button(won, 'Try it on', game.wardrobe, true)
    }
    const row = game.section('options')
    shareButton(row)
    game.button(row, 'All levels', overview)
    // Only now move on to a new day, if midnight passed during the level.
    refresh()
  }

  // Give the keys back to walking after a click, but keep the place of anyone using the keyboard.
  const press = (button, act) =>
    (button.onclick = (e) => {
      if (e.detail) button.blur()
      act()
    })
  press($('#daily'), overview)
  press($('#here'), guess)
  press(photo, () => enlarge(!card.classList.contains('large')))
  press(swap, () => {
    game.toast('Going to ' + campusName(!onWest) + '…')
    setTimeout(() => {
      if (!level) return
      game.arrive(!onWest)
      enlarge(false)
      update()
    }, 60)
  })
  quit.onclick = () => {
    if (quit.textContent === 'Give up') quit.textContent = 'Really give up?'
    else end(false)
  }
  quit.onblur = () => (quit.textContent = 'Give up')

  return {
    get playing() {
      return !!level
    },
    // Seconds of play. Panels pause the campus and this clock with it.
    tick(seconds) {
      if (!level) return
      const before = Math.floor(level.time)
      level.time += seconds
      const now = Math.floor(level.time)
      if (now === before) return
      $('#spent').textContent = clock(now)
      if (now % 5 === 0) game.save()
    },
    // Carry on with a level that a reload cut short.
    resume() {
      const open = Object.keys(levels).find((k) => cfg.daily.levels[k]?.state === 'playing')
      if (open) play(open)
    },
  }
}
