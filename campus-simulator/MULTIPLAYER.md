# Queen’s Simulator multiplayer plan

The current Three.js game runs in one browser. Tour progress and settings use the local queensWalkV1 save. Keep the Vercel game and the offline download playable if online services are unavailable.

## 1–2. Welcome screen and customization

Run `npm run build` and open `dist/index.html`. Guests can customize skin, hair, jackets and pants before entering or through Settings. Outfits and progress are stored on this device. Press Space or tap Jump to jump or hop on a bike. Run `node tools/test-jump.js` after building to check these controls.

## 3. Two-player test • private

Use a local WebSocket room and two browser windows. Start with guest identities issued by the server and a cap of eight connections per room. Start with Main Campus. Send position, facing and walk/run/bike state at up to ten updates per second while moving. Interpolate remote players between updates. Send appearance only on join or change. Leave NPCs, cars and leaves local. Derive terrain height locally. Add separate West Campus rooms, map travel and reconnect after the first test. Remove disconnected players and verify that switching campuses never duplicates a player. Count active players from the server, excluding bots, menus and disconnected sessions.

## 4. Optional accounts

Use [Supabase Auth](https://supabase.com/docs/guides/auth/auth-anonymous) with Google or email sign-in. Guests can keep a device-only save and use a temporary room session without creating a database account. On first sign-in offer to import the guest save. Ask before overwriting an existing cloud save. Keep signed-in data separate on shared devices.

Use Postgres tables for profiles (user ID, display name, appearance, revision) and private progress (user ID, campus, visited stops, revision). Apply [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) so users can only read and edit their own rows. Test two accounts and a guest against every operation. The room server sends only sanitized display names and approved appearance IDs to peers. Never send email addresses or authentication tokens to other players. Keep privileged credentials outside the client and downloads.

## 5. Invite-only online pilot

Run a [Cloudflare Durable Object](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) per room with secure WebSockets. Keep movement in memory. Validate allowed origins and short-lived join tickets, derive identity server-side, limit message sizes and rates, and validate finite coordinates, speed and allowed map jumps. Reject unapproved flight. Check session expiry and revoke access on logout. Use server-issued guest names initially. Include blocking and reporting before public access. Defer free-text chat.

Follow the [OWASP WebSocket guidance](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html). Test abuse limits, reconnects, slow clients, browser backgrounding, account isolation and mobile performance. Measure traffic and cost per room before increasing capacity. Enable multiplayer behind a switch with a solo fallback.
