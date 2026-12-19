import { createHmac, timingSafeEqual } from 'node:crypto'

// Only a moderated message can be forwarded to the socket that requested it.
const sign = (body) => createHmac('sha256', process.env.ROOM_KEY).update(body).digest('hex')
export function issue(link, west, name, text) {
  const body = JSON.stringify({ link, west, name, text, issued: Date.now() })
  return { body, mac: sign(body) }
}
export function verify({ body, mac }, link) {
  if (typeof body !== 'string' || typeof mac !== 'string' || !/^[a-f0-9]{64}$/.test(mac)) return
  if (!timingSafeEqual(Buffer.from(sign(body)), Buffer.from(mac))) return
  const chat = JSON.parse(body)
  if (chat.link === link && Math.abs(Date.now() - chat.issued) < 10000) return chat
}
export const sameOrigin = (req) => req.headers.origin === 'https://' + req.headers.host
