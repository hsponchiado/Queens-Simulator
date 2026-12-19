import { createServer } from 'node:http'
import { attachRooms } from '../campus-simulator/tools/sessions.js'
import { verify, sameOrigin } from '../server/tickets.js'
const server = createServer((req, res) => res.writeHead(426).end())
attachRooms(server, sameOrigin, verify)
export default server
