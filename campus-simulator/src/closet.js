import * as T from 'three'
import { walker } from './walker.js'
import { options, original, outfit, fixedCoat } from './outfits.js'
import { award, locked } from './rewards.js'

export function closet(cfg, player, save) {
  const dialog = document.createElement('dialog')
  dialog.id = 'closet'
  dialog.setAttribute('aria-labelledby', 'closet-title')
  dialog.innerHTML = `<div class="closet-layout">
 <div class="turntable"><canvas aria-label="Character preview"></canvas>
 <div><button aria-label="Turn left">↶</button><span>Drag to rotate</span><button aria-label="Turn right">↷</button></div></div>
 <div class="wardrobe"><div class="closet-heading"><h2 id="closet-title">Customize character</h2><button id="cancel-look" aria-label="Cancel changes">×</button></div>
 <div class="choices"></div><p id="look-note" role="status"></p><div class="closet-actions"><button id="reset-look">Reset</button><button id="save-look">Save outfit</button></div></div></div>`
  document.body.append(dialog)
  const canvas = dialog.querySelector('canvas'),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 2.3, -0.2, 0.1, 20)
  camera.position.set(0, 0, 5)
  scene.add(new T.HemisphereLight(0xfff9ed, 0xdeebff, 1.88))
  const light = new T.DirectionalLight(0xfff4e3, 1.86)
  light.position.set(3, 5, 4)
  scene.add(light)
  let renderer, model, draft, angle, start, riding
  function render() {
    if (!dialog.open) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.right = (1.25 * w) / h
    camera.left = -camera.right
    camera.zoom = riding ? Math.min(1, camera.right) : 1
    camera.updateProjectionMatrix()
    model.root.rotation.y = angle
    renderer.render(scene, camera)
  }
  new ResizeObserver(render).observe(canvas)
  // Bikes are shown with the rider on, from the side.
  function pose(key) {
    riding = key === 'bike'
    angle = riding ? Math.PI - 1.1 : Math.PI - 0.36
    model.move(0, 0, 0, 0, 0, false, riding)
    model.root.position.setScalar(0)
    model.root.rotation.set(0, angle, 0)
  }
  const note = dialog.querySelector('#look-note'),
    saver = dialog.querySelector('#save-look')
  const missing = () => Object.entries(draft).flatMap(([key, value]) => locked(cfg, key, value) ?? [])
  const progress = (r) => (r.goal > 1 ? r.count(cfg) + '\u00a0of\u00a0' + r.goal : '')
  function refresh(message = '') {
    model.dress(draft)
    for (const button of dialog.querySelectorAll('[data-key]'))
      button.setAttribute('aria-pressed', String(draft[button.dataset.key] === button.dataset.value))
    const fixed = Object.hasOwn(fixedCoat, draft.jacket)
    coats.disabled = fixed
    coats.firstChild.textContent = labels.coat + (fixed ? ' · this jacket has its own' : '')
    const items = missing()
    saver.setAttribute('aria-disabled', String(items.length > 0))
    note.textContent = items.length
      ? (message || 'Just trying on. ') +
        items.map((r) => r.name + ' is locked: ' + r.how.replace(/^F/, 'f') + '.').join(' ')
      : message
    render()
  }
  const labels = {
    skin: 'Skin tone',
    hair: 'Hair color',
    hat: 'Hat',
    jacket: 'Jacket',
    coat: 'Jacket color',
    scarf: 'Scarf',
    pants: 'Pants',
    denim: 'Pants color',
    bike: 'Bike',
  }
  for (const [key, list] of Object.entries(options)) {
    const group = document.createElement('fieldset')
    const colors = !Array.isArray(list)
    group.innerHTML = '<legend>' + labels[key] + '</legend>'
    const row = document.createElement('div')
    row.className = colors ? 'colors' : 'styles'
    for (const name of colors ? Object.keys(list) : list) {
      const b = document.createElement('button')
      b.dataset.key = key
      b.dataset.value = name
      if (colors) {
        b.style.backgroundColor = '#' + list[name].toString(16).padStart(6, '0')
        b.title = name
        b.setAttribute('aria-label', labels[key] + ' ' + name)
      } else b.textContent = name
      b.onclick = () => {
        draft[key] = name
        if (riding !== (key === 'bike')) pose(key)
        refresh()
      }
      row.append(b)
    }
    group.append(row)
    dialog.querySelector('.choices').append(group)
  }
  const coats = dialog.querySelector('[data-key=coat]').closest('fieldset')
  // Say how to earn whatever is still locked.
  function label() {
    for (const b of dialog.querySelectorAll('.styles button')) {
      const { key, value } = b.dataset,
        item = locked(cfg, key, value)
      b.classList.toggle('locked', !!item)
      b.textContent = value
      if (!item) continue
      const how = document.createElement('small')
      how.innerHTML =
        '<svg viewBox="0 0 24 24" role="img" aria-label="Locked."><path d="M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z"/></svg>'
      how.append(' ', [item.how, progress(item)].filter(Boolean).join(' · '))
      b.append(' ', how)
    }
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    start = e.clientX
  }
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return
    angle += (e.clientX - start) * 0.02
    start = e.clientX
    render()
  }
  dialog.querySelectorAll('.turntable button').forEach(
    (b, i) =>
      (b.onclick = () => {
        angle += ((i ? 1 : -1) * Math.PI) / 2
        render()
      }),
  )
  dialog.querySelector('#reset-look').onclick = () => {
    draft = { ...original }
    if (riding) pose()
    refresh()
  }
  dialog.querySelector('#cancel-look').onclick = () => dialog.close()
  saver.onclick = () => {
    if (missing().length) return refresh('Not saved. ')
    cfg.appearance = { ...draft }
    player.dress(draft)
    save()
    dialog.close()
  }
  return () => {
    if (!renderer) {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      model = walker(scene)
    }
    draft = outfit(cfg.appearance)
    const fresh = award(cfg)
    if (fresh.length) save()
    label()
    pose()
    dialog.showModal()
    refresh(fresh.length ? 'New: ' + fresh.map((r) => r.name).join(', ') + '!' : '')
  }
}
