import { inside, land, roads, segmentDistance, onWest, stops, extra } from './map.js'
import { westRoads, lots, bowl, bank, south } from './westPlan.js'

const along =
  (x, z, margin) =>
  ([width, line]) =>
    line.some((b, i) => i > 0 && segmentDistance(x, z, line[i - 1], b) <= width / 2 + margin)
const within = (x, z, [cx, cz, w, d]) => Math.abs(x - cx) <= w / 2 && Math.abs(z - cz) <= d / 2
// ponytail: follows the mapped paths, lots and entrance walks. Small painted
// forecourts beside them can sound like grass; share landscape()'s list if it matters.
export function paved(x, z) {
  if (onWest) {
    if (within(x, z, [bowl.x, bowl.z, 2 * bowl.halfWidth, 2 * bowl.halfLength])) return false
    const width = 2 * (bowl.halfWidth + bank) + 14,
      length = 2 * (bowl.halfLength + bank) + 8
    return (
      westRoads.some(along(x, z, 0.8)) ||
      lots.some((lot) => within(x, z, lot)) ||
      within(x, z, [bowl.x, bowl.z, width, length]) ||
      within(x, z, [bowl.x, south.back + 5, 2 * south.width, 13])
    )
  }
  if (land.some(([kind, p]) => kind === 'pitch' && inside(x, z, p))) return false
  return (
    roads.some(along(x, z, 0.5)) ||
    land.some(([, p]) => inside(x, z, p)) ||
    [...stops, ...extra].some((s) => segmentDistance(x, z, [s.x, s.z], [s.tx, s.tz]) < 3)
  )
}

// Everything is synthesised from a noise loop, a murmur loop and sine tones.
// It also runs on an OfflineAudioContext, which is how tools/test-sound.js measures it.
export function soundscape(ctx) {
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1

  function filter(type, frequency, Q = 0.7) {
    const node = ctx.createBiquadFilter()
    node.type = type
    node.frequency.value = frequency
    node.Q.value = Q
    return node
  }
  // Endless layer that starts silent. Returns its volume.
  function layer(buffer, ...filters) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain()
    source.buffer = buffer
    source.loop = true
    gain.gain.value = 0
    filters
      .reduce((from, to) => from.connect(to), source)
      .connect(gain)
      .connect(master)
    source.start()
    return gain.gain
  }
  const hiss = layer(noise, filter('highpass', 1300), filter('lowpass', 6500)),
    patter = layer(noise, filter('bandpass', 520, 0.5)),
    breeze = filter('lowpass', 300),
    wind = layer(noise, breeze),
    tyres = layer(noise, filter('bandpass', 380, 0.6)),
    murmur = layer(babble(ctx), filter('lowpass', 1100))

  function burst(delay, type, frequency, attack, length, level) {
    const source = ctx.createBufferSource(),
      gain = ctx.createGain(),
      t = ctx.currentTime + delay
    source.buffer = noise
    // A new gain is fully open, so a source starting a sample early would click.
    gain.gain.value = 0
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(level, t + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
    source.connect(filter(type, frequency)).connect(gain).connect(master)
    source.start(t, Math.random() * 2.5)
    source.stop(t + length + 0.01)
  }
  function step(surface, wet, force = 1) {
    const vary = 0.85 + Math.random() * 0.3,
      level = force * vary
    burst(0, 'lowpass', 160 * vary, 0.004, 0.09, 0.45 * level)
    if (surface === 'snow') {
      for (let i = 0; i < 4; i++)
        burst(i * 0.028, 'bandpass', 1900 + Math.random() * 1500, 0.008, 0.045, 0.11 * level)
    } else if (surface === 'grass') burst(0, 'bandpass', 850 * vary, 0.02, 0.15, 0.17 * level)
    else burst(0, 'bandpass', 1600 * vary, 0.002, 0.055, 0.2 * level)
    if (wet > 0.3) burst(0.01, 'highpass', 3000, 0.015, 0.13, 0.045 * wet * level)
  }
  function bird() {
    const pan = ctx.createStereoPanner(),
      pitch = 2700 + Math.random() * 1500,
      calls = 2 + Math.floor(Math.random() * 4),
      rise = Math.random() < 0.5 ? 1.25 : 0.8,
      level = 0.011 + Math.random() * 0.016
    pan.pan.value = Math.random() * 1.6 - 0.8
    pan.connect(master)
    for (let i = 0; i < calls; i++) {
      const o = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = ctx.currentTime + i * 0.15
      o.frequency.setValueAtTime(pitch, t)
      o.frequency.exponentialRampToValueAtTime(pitch * rise, t + 0.09)
      gain.gain.value = 0
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(level, t + 0.02)
      gain.gain.linearRampToValueAtTime(0, t + 0.1)
      o.connect(gain).connect(pan)
      o.start(t)
      o.stop(t + 0.11)
    }
  }

  // The phase mirrors walker.move(), so a step lands with the figure's right foot.
  // Both feet at this gait would patter at twice a natural cadence.
  let phase = 0,
    sprint = 0,
    ticks = 0,
    flying = false,
    clock = 0,
    nextMix = 0,
    nextBird = 4
  return {
    enable(on) {
      master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.04)
    },
    move({ dt, dist, run, crouch, riding, airborne, sliding, wet, surface }) {
      sprint += (Number(run) * (1 - crouch) - sprint) * (1 - Math.exp(-22 * dt))
      const before = Math.floor(phase / (2 * Math.PI) - 0.25)
      phase += dist * (4.08 - 1.18 * sprint + 1.8 * crouch)
      const landed = flying && !airborne
      flying = airborne
      const speed = dt && !airborne ? dist / dt : 0
      tyres.setTargetAtTime(riding ? Math.min(0.05, speed * 0.0028) : 0, ctx.currentTime, 0.08)
      if (airborne) return
      if (landed) step(surface(), wet, 1.5)
      else if (riding) {
        ticks += dist / 1.7
        if (ticks >= 1) burst(0, 'bandpass', 2600, 0.001, 0.018, 0.035)
        ticks %= 1
      } else if (!sliding && Math.floor(phase / (2 * Math.PI) - 0.25) > before)
        step(surface(), wet, crouch > 0.5 ? 0.4 : run ? 1.15 : 0.85)
    },
    still() {
      tyres.setTargetAtTime(0, ctx.currentTime, 0.08)
    },
    ambience(dt, { rain, snow, busy, birds }) {
      clock += dt
      if (birds && clock > nextBird) bird()
      if (clock > nextBird) nextBird = clock + 4 + Math.random() * 11
      if (clock < nextMix) return
      nextMix = clock + 0.25
      const gust = 0.55 + 0.3 * Math.sin(clock * 0.37) + 0.15 * Math.sin(clock * 0.91 + 2)
      for (const [param, value] of [
        [hiss, 0.05 * rain],
        [patter, 0.045 * rain],
        [wind, (0.08 + 0.05 * rain + 0.1 * snow) * gust],
        [breeze.frequency, 220 + 190 * gust],
        [murmur, 0.12 * busy ** 1.4],
      ])
        param.setTargetAtTime(value, ctx.currentTime, 0.6)
    },
  }
}

// Eight seconds of overlapping syllables with no words in them. Each one wraps
// past the end of the buffer, so the loop has no seam.
function babble(ctx) {
  const rate = 11025,
    length = rate * 8,
    buffer = ctx.createBuffer(1, length, rate),
    out = buffer.getChannelData(0)
  for (let voice = 0; voice < 9; voice++) {
    const pitch = 100 + 13 * voice,
      loud = 0.05 + Math.random() * 0.06
    let at = Math.floor(Math.random() * length)
    const end = at + length
    while (at < end) {
      const size = Math.floor(rate * (0.1 + Math.random() * 0.16)),
        tone = pitch * (0.9 + Math.random() * 0.25),
        vowel = 350 + Math.random() * 500
      for (let n = 1; n < 9; n++) {
        const near = 1 / (1 + ((n * tone - vowel) / 180) ** 2),
          turn = (2 * Math.PI * n * tone) / rate
        if (near < 0.08) continue
        for (let i = 0; i < size; i++)
          out[(at + i) % length] += loud * near * Math.sin((Math.PI * i) / size) ** 2 * Math.sin(turn * i)
      }
      // Pauses between phrases keep it from becoming a drone.
      at += size + Math.floor(rate * (Math.random() < 0.2 ? 0.3 + Math.random() * 1.2 : 0.02))
    }
  }
  return buffer
}

// Owns the live context. Browsers only let it start from a gesture.
export function sound() {
  let ctx,
    scape,
    enabled = true
  function wake() {
    if (!enabled || document.hidden) return
    if (!ctx) {
      ctx = new AudioContext()
      scape = soundscape(ctx)
      scape.enable(true)
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }
  for (const type of ['click', 'pointerup', 'keydown']) document.addEventListener(type, wake, true)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx?.suspend()
    else if (ctx) wake()
  })
  return {
    get context() {
      return ctx
    },
    enable(on) {
      enabled = on
      scape?.enable(on)
      if (on && ctx) wake()
    },
    // The game is paused behind a menu, so a moving bike must not keep rolling.
    still() {
      scape?.still()
    },
    update(dt, movement, air) {
      if (!enabled || ctx?.state !== 'running') return
      scape.move(movement)
      scape.ambience(dt, air)
    },
  }
}
