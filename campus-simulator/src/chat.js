import { onWest } from './map.js'

export function campusChat(reset, relay) {
  const button = document.createElement('button')
  button.id = 'openChat'
  button.setAttribute('aria-controls', 'campusChat')
  button.setAttribute('aria-expanded', 'false')
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 4h18v13H9l-6 5zM7 9h10M7 13h6"/></svg>Open Chat<span aria-hidden="true"></span>'
  const counter = document.createElement('output')
  counter.id = 'sessionCount'
  document.querySelector('#hud nav').append(counter)
  document.querySelector('#hud').append(button)
  const dialog = document.createElement('dialog')
  dialog.id = 'campusChat'
  dialog.setAttribute('aria-labelledby', 'chatTitle')
  dialog.innerHTML = `
 <style>
 #openChat,#sessionCount{display:flex;align-items:center;gap:9px;background:#102443ed;color:#ffda77;border:var(--rim);box-shadow:var(--shade);font-size:14px;font-weight:700;white-space:nowrap;height:46px;padding:0 15px}
 #sessionCount{font-variant-numeric:tabular-nums}
 #openChat{position:absolute;left:var(--gap);bottom:max(24px,var(--gap))}
 #openChat svg{width:18px;stroke-linejoin:miter}
 #openChat span:empty{display:none}
 #openChat span{
   position:absolute;top:-11px;right:-11px;display:grid;place-items:center;
   min-width:23px;height:23px;padding:0 4px;background:#ce173e;color:white;
   border:2px solid #fff;box-shadow:0 2px 5px #06132866;
   font-size:12px;font-weight:800;line-height:1;font-variant-numeric:tabular-nums
 }
 #campusChat{position:fixed;inset:auto auto max(24px,var(--gap)) var(--gap);margin:0;border-radius:0;padding:16px;width:min(390px,100vw - 2 * var(--gap));max-height:calc(100dvh - 2 * var(--gap) - 8px);overflow:auto;z-index:10;background:#102443f7;border-top:3px solid var(--gold)}
 #campusChat button,#campusChat input{border-radius:0}
 @media(max-width:800px),(pointer:coarse){
   #openChat,#sessionCount{height:38px;padding:0 10px;font-size:13px}
   #openChat{bottom:133px}
 }
 @media(max-width:390px){
   #sessionCount{padding:0 6px;font-size:12px}
 }
 @media(max-height:510px){
   #openChat{bottom:115px}
 }

 #campusChat header,#campusChat .auth-actions,#campusChat footer,#campusChat form{display:flex;align-items:center;justify-content:space-between;gap:10px}
 #chatTitle{font-size:19px}
 #campusChat .auth-actions{width:100%;flex-wrap:wrap}
 #campusChat footer span{overflow-wrap:anywhere}
 #campusChat footer button{flex:none}
 #campusChat footer{margin-top:12px;font-size:14px}
 #campusChat button{color:#ffda77;font-weight:700}
 #campusChat .primary{background:#ffcd55;color:#102443;padding:9px 14px}
 #campusChat input{font:inherit;padding:9px;min-width:0;width:100%;border:0}
 #campusChat section{background:#07193199;margin:15px 0;padding:12px;height:min(28dvh,240px);overflow:auto;overflow-wrap:anywhere;line-height:1.6}
 @media(max-height:510px){
   #campusChat{padding:12px}
   #campusChat section{height:clamp(48px,100dvh - 320px,130px);margin:9px 0}
 }
 #campusChat b{color:#ffda77}
 #campusChat small{display:block;color:#ced9ec;margin-top:8px}
 #campusChat form:first-of-type{flex-direction:column}
 #campusChat small:empty{display:none}
 #campusChat [role=alert]{color:#ffbbad}
 #chatWarning{width:min(360px,92vw);border-radius:0;border-top:4px solid var(--gold);padding:22px}
 #chatWarning h3{margin:10px 0;font-size:20px}
 #chatWarning b{font-size:13px;letter-spacing:.08em;text-transform:uppercase}
 #chatWarning button{width:100%}
 #campusChat .rules{line-height:1.4}
 </style>
 <header><strong id="chatTitle"></strong><button aria-label="Close chat">Close</button></header>
 <section role="log"></section>
 <form hidden>
 <input aria-label="Username" placeholder="Username" required autocomplete="username" maxlength="20">
 <input type="password" aria-label="Password" placeholder="Password · 12+ characters" required minlength="12" maxlength="128" autocomplete="current-password">
 <div class="auth-actions"><button class="primary">Sign in</button><button>Create account</button></div>
 </form>
 <form hidden><input aria-label="Message" placeholder="Say something…" required maxlength="180" autocomplete="off"><button class="primary">Send</button></form>
 <footer hidden><span></span><button>Sign out</button></footer>
 <small class="rules"></small><small role="alert"></small>
 <dialog id="chatWarning" role="alertdialog" aria-labelledby="warningTitle" aria-describedby="warningInfo">
 <b></b><h3 id="warningTitle"></h3><p id="warningInfo"></p>
 <button class="primary" autofocus>Got it</button>
 </dialog>`
  document.body.append(dialog)
  const el = (s) => dialog.querySelector(s)
  const [auth, compose] = dialog.querySelectorAll('form')
  const log = el('section'),
    error = el('[role=alert]')
  let link,
    count = 0,
    unread = 0,
    here = onWest
  function update() {
    counter.textContent = link ? count + '/15 in session' : 'Connecting…'
    const badge = unread > 9 ? '9+' : unread || ''
    button.querySelector('span').textContent = badge
    button.setAttribute('aria-label', unread ? `Open Chat, ${unread} unread ${unread === 1 ? 'message' : 'messages'}` : 'Open Chat')
    el('strong').textContent = (here ? 'West' : 'Main') + ' Campus chat'
    if (!log.childElementCount) log.textContent = 'No messages yet.'
  }
  const warning = el('#chatWarning')
  el('#chatWarning button').onclick = () => warning.close()
  warning.onclose = () => {
    if (dialog.open) (compose.hidden ? el('header button') : compose.elements[0]).focus()
  }
  function show(name, strikes = 0) {
    auth.hidden = !!name
    el('footer').hidden = !name
    compose.hidden = !name || strikes >= 3
    el('span').textContent = name ? '@' + name : ''
    el('.rules').textContent = strikes >= 3
      ? '3 of 3 strikes. This account is permanently banned from sending messages. You can still read chat.'
      : name
        ? `Keep chat clean. No profanity, slurs or harassment. Three strikes permanently ban you from chat. · ${strikes}/3 strikes`
        : 'Guests can read chat. Sign in to send messages. Use a unique password.'
  }
  async function request(action, data = {}) {
    error.textContent = ''
    try {
      const res = await fetch('/api/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!res.ok) {
        if (res.status === 403 && action === 'chat') {
          show(result.name, result.strikes)
          compose.reset()
          el('#chatWarning b').textContent = 'Strike ' + result.strikes + ' of 3'
          el('#warningTitle').textContent = result.error
          el('#warningInfo').textContent = result.strikes >= 3
            ? 'You’re permanently banned from sending messages. You can still play and read chat.'
            : 'Your message was blocked. Avoid profanity, slurs and harassment. A third strike permanently bans you from chat.'
          if (dialog.open) warning.showModal()
          return false
        }
        if (res.status === 401) show(null)
        error.textContent = result.error
        return false
      }
      if (result.ticket && !relay(result.ticket, data.link)) {
        error.textContent = 'Rejoining campus. Try again.'
        return false
      }
      show(result.name, result.strikes)
      return true
    } catch {
      error.textContent = 'Connection lost. Try again.'
      return false
    }
  }
  button.onclick = async () => {
    reset()
    unread = 0
    update()
    button.setAttribute('aria-expanded', 'true')
    button.hidden = true
    dialog.show()
    log.scrollTop = log.scrollHeight
    await request('me')
    if (!warning.open && !compose.hidden && dialog.open) compose.elements[0].focus()
  }
  el('header button').onclick = () => dialog.close()
  document.addEventListener('pointerdown', (event) => {
    if (dialog.open && !dialog.contains(event.target)) dialog.close()
  }, true)
  addEventListener('keydown', (event) => {
    if (dialog.open && !warning.open && event.key === 'Escape') {
      event.stopPropagation()
      dialog.close()
    }
  }, true)
  dialog.onclose = () => {
    button.hidden = false
    button.setAttribute('aria-expanded', 'false')
    auth.reset()
    compose.reset()
    button.blur()
  }
  auth.onsubmit = async (e) => {
    e.preventDefault()
    if (
      await request(e.submitter === auth.elements[3] ? 'register' : 'login', {
        username: auth.elements[0].value,
        password: auth.elements[1].value,
      })
    ) {
      auth.reset()
      compose.elements[0].focus()
    }
  }
  el('footer button').onclick = async () => {
    if (await request('logout')) compose.reset()
  }
  compose.onsubmit = async (e) => {
    e.preventDefault()
    const input = compose.elements[0],
      text = input.value
    const send = compose.elements[1]
    if (send.disabled || e.isComposing) return
    send.disabled = true
    if ((await request('chat', { link, west: here, text })) && input.value === text) compose.reset()
    send.disabled = false
    if (dialog.open && !warning.open && !compose.hidden) input.focus()
  }
  show(null)
  update()
  return {
    clear(connection) {
      here = onWest
      link = connection
      unread = 0
      log.replaceChildren()
      compose.reset()
      update()
    },
    receive(msg) {
      if (msg.count) count = msg.count
      if (msg.chat && msg.west === here) {
        if (!log.childElementCount) log.replaceChildren()
        const line = document.createElement('div'),
          who = document.createElement('b')
        who.textContent = '@' + msg.name + ' '
        line.append(who, msg.text)
        log.append(line)
        if (log.childElementCount > 60) log.firstElementChild.remove()
        log.scrollTop = log.scrollHeight
        if (!dialog.open) unread++
      }
      update()
    },
  }
}
