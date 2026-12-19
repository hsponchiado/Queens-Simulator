import { get, put, BlobPreconditionFailedError } from '@vercel/blob'
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { violatesChatRule } from '../campus-simulator/tools/chat-filter.js'
import { issue, sameOrigin } from '../server/tickets.js'

const hash = promisify(scrypt)
const random = () => randomBytes(32).toString('hex')
const digest = (value) => createHash('sha256').update(value).digest('hex')
const valid = /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/
const attempts = new Map()
let busy = 0
setInterval(() => attempts.clear(), 60000).unref()

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  const reply = (status, value) => res.status(status).json(value)
  const fail = (code, error) => reply(code, { error })
  if (req.method !== 'POST' || !sameOrigin(req) || req.headers['content-type'] !== 'application/json')
    return fail(403, 'Invalid request')
  if (Number(req.headers['content-length']) > 2048) return fail(413, 'Too long')
  const action = req.url.split('?')[0].slice(5)
  const auth = action === 'login' || action === 'register'
  const data = req.body || {}
  const { username, password } = data
  const ip = req.headers['x-real-ip'] || req.socket.remoteAddress
  const bucket = (auth ? 'auth:' : 'api:') + ip
  const count = (attempts.get(bucket) || 0) + 1
  attempts.set(bucket, count)
  if (count > (auth ? 15 : 120)) return fail(429, 'Try again in a minute.')
  const cookie = (value, age) =>
    res.setHeader(
      'Set-Cookie',
      '__Host-player=' + value + '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=' + age,
    )
  const session = req.headers.cookie?.match(/(?:^|; *)__Host-player=([a-z0-9_]{3,20})\.([a-f0-9]{64})(?:;|$)/)
  if (
    auth &&
    (typeof username !== 'string' ||
      !valid.test(username) ||
      typeof password !== 'string' ||
      password.length < 12 ||
      password.length > 128)
  )
    return fail(
      400,
      'Use a 3–20 character username starting with a letter (letters, digits, _) and a 12–128 character password.',
    )
  const user = auth ? username.toLowerCase() : session?.[1]
  const guest = () => (action === 'chat' ? fail(401, 'Sign in to chat') : reply(200, { name: null }))
  if (!user) return guest()
  const path = (process.env.VERCEL_ENV === 'production' ? 'players/' : 'preview/') + digest(user) + '.json'
  try {
    const blob = await get(path, { access: 'private', useCache: false })
    const profile = blob ? await new Response(blob.stream).json() : null
    const save = (record) =>
      put(path, JSON.stringify(record), {
        access: 'private',
        addRandomSuffix: false,
        contentType: 'application/json',
        ...(blob ? { allowOverwrite: true, ifMatch: blob.blob.etag } : {}),
      })
    if (auth) {
      const register = action === 'register'
      if (register && violatesChatRule(username)) return fail(400, 'Choose a respectful username.')
      if (register && profile) return fail(409, 'Username taken')
      if (busy >= 2) return fail(429, 'Please try again shortly.')
      const salt = profile?.salt || random()
      let key
      busy++
      try {
        key = await hash(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 ** 2 })
      } finally {
        busy--
      }
      if (!register && (!profile || !timingSafeEqual(Buffer.from(profile.hash, 'hex'), key)))
        return fail(401, 'Incorrect username or password')
      const token = random()
      const player = profile || { name: username, salt, hash: key.toString('hex'), strikes: 0 }
      player.sessions = (player.sessions || []).filter((s) => s.until > Date.now()).slice(-4)
      player.sessions.push({ id: digest(token), until: Date.now() + 86400000 })
      await save(player)
      cookie(user + '.' + token, 86400)
      return reply(200, { name: player.name, strikes: player.strikes })
    }
    const id = digest(session[2])
    if (!profile?.sessions.some((s) => s.id === id && s.until > Date.now())) return guest()
    const { name, strikes } = profile
    if (action === 'me') return reply(200, { name, strikes })
    if (action === 'logout') {
      profile.sessions = profile.sessions.filter((s) => s.id !== id)
      await save(profile)
      cookie('', 0)
      return guest()
    }
    if (action !== 'chat') return fail(404, 'Unknown request')
    const text = typeof data.text === 'string' ? data.text.trim() : ''
    if (!text || text.length > 180 || /[\p{Cc}\p{Cf}]/u.test(text))
      return fail(400, 'Use 1–180 printable characters')
    if (strikes >= 3) return reply(403, { name, strikes, error: 'This account is banned from chat.' })
    if (typeof data.link !== 'string' || !/^[a-f0-9-]{36}$/.test(data.link) || typeof data.west !== 'boolean')
      return fail(409, 'Rejoining campus. Try again.')
    if (violatesChatRule(text)) {
      profile.strikes++
      await save(profile)
      return reply(403, { name, strikes: profile.strikes, error: 'You can’t say that in campus chat.' })
    }
    if (profile.nextChat > Date.now()) return fail(429, 'Wait a moment before sending again')
    profile.nextChat = Date.now() + 1500
    await save(profile)
    return reply(200, { name, strikes, ticket: issue(data.link, data.west, name, text) })
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError) return fail(409, 'Account changed. Try again.')
    console.error('Account request failed', action, error.name)
    return fail(503, 'Account service unavailable. Try again shortly.')
  }
}
