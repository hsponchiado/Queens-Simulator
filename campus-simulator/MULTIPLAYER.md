# Queen’s Simulator multiplayer plan

The current Three.js game runs in one browser. Tour progress and settings use the local queensWalkV1 save. Keep the Vercel game and the offline download playable if online services are unavailable.

## 1–2. Welcome screen and customization

Run `npm run build` and open `dist/index.html`. Guests can customize skin, hair, jackets and pants before entering or through Settings. Outfits and progress are stored on this device. Press Space or tap Jump to jump or hop on a bike. Run `node tools/test-jump.js` after building to check these controls.

## 3. Public sessions and account chat • local preview

Use Node 24.12 and run `npm ci` then `npm run multiplayer`. Open http://127.0.0.1:4188/ and choose Play as guest. The server automatically fills sessions of up to 15 across both campuses. Each campus has separate movement and chat within a session. Traffic and NPCs are local.

Select Chat to read new messages, register, sign in or sign out. Use a unique test password. Only authenticated accounts can send. Accounts live in .cache/players.sqlite with salted scrypt password hashes. Sessions expire after a day or a server restart. Clearing the cache removes test accounts. Outfits remain device-local. The server does not save chat history.

For isolated tests start `ROOM_DB=:memory: ROOM_PORT=4189 npm run multiplayer`. With no other tabs connected, run these in order in another terminal.

```sh
ROOM_PORT=4189 node tools/test-capacity.js
ROOM_PORT=4189 node tools/test-room.js
ROOM_PORT=4189 node tools/test-crowd.js
```

## 4. Hosted multiplayer

The repository root Vercel build uses `--hosted`. Keep Fluid compute enabled. Configure a private Vercel Blob store with BLOB_READ_WRITE_TOKEN and a secret random ROOM_KEY for each environment. Use different signing keys for preview and production. Never put credentials in the browser bundle or repository.

Each WebSocket instance fills its own 15-person rooms. The browser automatically reconnects after the 300-second function lifetime, which can change rooms and clears transient chat. Only players on the same campus in the same room see one another. The server checks map bounds but trusts movement between valid points.

Accounts use a private record per username with salted scrypt hashes, hashed session IDs, expiry, chat cooldown and strike count. Writes use conditional ETags. Preview and production use distinct prefixes. Test accounts from local SQLite are not migrated. Server-approved chat tickets expire after ten seconds and are bound to the sending socket. The third strike locks sending permanently. No chat history is persisted. Chat filtering uses a word list and has no manual reporting or appeal interface.

The local and hosted servers share the room logic. Use the local tests above and `ROOM_PORT=4189 node tools/test-moderation.js` with an isolated test database. The standalone build and offline download do not connect to online services.
