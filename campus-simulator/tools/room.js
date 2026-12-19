import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { attachRooms } from './sessions.js'
import { accounts } from './accounts.js'
const host = '127.0.0.1'
const port = Number(process.env.ROOM_PORT || 4188)
const origin = 'http://' + host + ':' + port
const html = readFileSync('.cache/room/index.html')
const server = createServer((req, res) => {
  if (req.method === 'POST' && req.headers.host === origin.slice(7) && req.headers.origin === origin)
    return api(req, res).catch(() => res.writeHead(500).end())
  if (req.headers.host !== origin.slice(7) || req.url !== '/' || req.method !== 'GET')
    return res.writeHead(404).end()
  res
    .writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    })
    .end(html)
})
const api = accounts(
  attachRooms(
    server,
    (req) => req.headers.origin === origin && req.headers.host === origin.slice(7) && req.url === '/room',
  ),
)
server.listen(port, host, () => console.log('Local multiplayer', origin))
