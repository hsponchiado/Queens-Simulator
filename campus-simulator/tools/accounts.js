import { DatabaseSync } from 'node:sqlite'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { violatesChatRule } from './chat-filter.js'
import { promisify } from 'node:util'

const hash = promisify(scrypt)
const token = () => randomBytes(32).toString('hex')
export function accounts(deliver) {
  const db = new DatabaseSync(process.env.ROOM_DB || '.cache/players.sqlite')
  db.exec('CREATE TABLE IF NOT EXISTS players(name TEXT PRIMARY KEY COLLATE NOCASE, salt TEXT, digest BLOB)')
  db.exec(`CREATE TABLE IF NOT EXISTS chat_strikes(
    name TEXT PRIMARY KEY COLLATE NOCASE REFERENCES players(name),
    strikes INTEGER NOT NULL CHECK(strikes BETWEEN 1 AND 3)
  )`)
  const lookup = db.prepare('SELECT strikes FROM chat_strikes WHERE name=?')
  const strike = db.prepare(`INSERT INTO chat_strikes(name,strikes) VALUES (?,1)
    ON CONFLICT(name) DO UPDATE SET strikes=min(3,strikes+1) RETURNING strikes`)
  const profile = name => ({ name, strikes: name ? lookup.get(name)?.strikes ?? 0 : 0 })
  const find = db.prepare('SELECT * FROM players WHERE name=?')
  const add = db.prepare('INSERT OR IGNORE INTO players VALUES (?,?,?)')
  const sessions = new Map(),
    cooldown = new Map()
  let attempts = 0,
    busy = 0
  setInterval(() => {
    attempts = 0
    for (const [key, s] of sessions) if (s.until <= Date.now()) sessions.delete(key)
    cooldown.clear()
  }, 60000).unref()
  return async (req, res) => {
    const reply = (code, data) =>
      res
        .writeHead(code, {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        })
        .end(JSON.stringify(data))
    const fail = (code, error) => reply(code, { error })
    const key = req.headers.cookie?.match(/(?:^|; *)player=([a-f0-9]{64})(?:;|$)/)?.[1]
    const session = sessions.get(key)
    const name = session?.until > Date.now() ? session.name : null
    const cookie = (value, age) =>
      res.setHeader('Set-Cookie', 'player=' + value + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + age)
    if (req.headers['content-type'] !== 'application/json') return fail(400, 'Expected JSON')
    let body = ''
    req.setEncoding('utf8')
    for await (const chunk of req) {
      body += chunk
      if (body.length > 2048) return fail(413, 'Too long')
    }
    let data
    try {
      data = JSON.parse(body)
    } catch {
      return fail(400, 'Invalid request')
    }
    switch (req.url) {
      case '/api/me':
        return reply(200, profile(name))
      case '/api/logout':
        sessions.delete(key)
        cookie('', 0)
        return reply(200, { name: null })
      case '/api/chat': {
        if (!name || sessions.get(key) !== session || session.until <= Date.now())
          return fail(401, 'Sign in to chat')
        const text = typeof data?.text === 'string' ? data.text.trim() : ''
        if (!text || text.length > 180 || /[\p{Cc}\p{Cf}]/u.test(text))
          return fail(400, 'Use 1–180 printable characters')
        const player = profile(name)
        if (player.strikes >= 3) return reply(403, { ...player, error: 'This account is banned from chat.' })
        if (violatesChatRule(text)) {
          const { strikes } = strike.get(name)
          return reply(403, { name, strikes, error: 'You can’t say that in campus chat.' })
        }
        if (cooldown.get(name) > Date.now()) return fail(429, 'Wait a moment before sending again')
        if (!deliver(data.link, data.west, name, text)) return fail(409, 'Rejoining campus, try again')
        cooldown.set(name, Date.now() + 1500)
        return reply(200, player)
      }
      case '/api/register':
      case '/api/login':
        break
      default:
        return fail(404, 'Unknown request')
    }
    if (++attempts > 30 || busy >= 2) return fail(429, 'Too many attempts. Try again shortly.')
    const { username, password } = data ?? {}
    if (
      typeof username !== 'string' ||
      !/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(username) ||
      typeof password !== 'string' ||
      password.length < 12 ||
      password.length > 128
    )
      return fail(
        400,
        'Use a 3–20 character username starting with a letter (letters, digits, _) and a 12–128 character password.',
      )
    const register = req.url === '/api/register'
    if (register && violatesChatRule(username)) return fail(400, 'Choose a respectful username.')
    const row = register ? null : find.get(username)
    const salt = row?.salt ?? token()
    busy++
    let digest
    try {
      digest = await hash(password, salt, 64, {
        N: 131072,
        r: 8,
        p: 1,
        maxmem: 160 * 1024 ** 2,
      })
    } finally {
      busy--
    }
    if (register) {
      if (!add.run(username, salt, digest).changes) return fail(409, 'Username taken')
    } else if (!row || !timingSafeEqual(row.digest, digest))
      return fail(401, 'Incorrect username or password')
    const id = token(),
      user = row?.name ?? username
    sessions.delete(key)
    sessions.set(id, { name: user, until: Date.now() + 86400000 })
    cookie(id, 86400)
    reply(200, profile(user))
  }
}
