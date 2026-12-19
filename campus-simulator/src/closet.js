import * as T from 'three'
import { walker } from './walker.js'
import { options, original, outfit } from './outfits.js'

export function closet(cfg, player, save) {
  const dialog = document.createElement('dialog')
  dialog.id = 'closet'
  dialog.setAttribute('aria-labelledby', 'closet-title')
  dialog.innerHTML = `<div class="closet-layout">
 <div class="turntable"><canvas aria-label="Character preview"></canvas>
 <div><button aria-label="Turn left">↶</button><span>Drag to rotate</span><button aria-label="Turn right">↷</button></div></div>
 <div class="wardrobe"><div class="closet-heading"><h2 id="closet-title">Customize character</h2><button id="cancel-look" aria-label="Cancel changes">×</button></div>
 <div class="choices"></div><div class="closet-actions"><button id="reset-look">Reset</button><button id="save-look">Save outfit</button></div></div></div>`
  document.body.append(dialog)
  const canvas = dialog.querySelector('canvas'),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 2.12, -0.2, 0.1, 20)
  camera.position.set(0, 0, 5)
  scene.add(new T.HemisphereLight(0xfff9ed, 0xdeebff, 1.88))
  const light = new T.DirectionalLight(0xfff4e3, 1.86)
  light.position.set(3, 5, 4)
  scene.add(light)
  let renderer, model, draft, angle, start
  function render() {
    if (!dialog.open) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.right = (1.16 * w) / h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    model.root.rotation.y = angle
    renderer.render(scene, camera)
  }
  new ResizeObserver(render).observe(canvas)
  function refresh() {
    model.dress(draft)
    for (const button of dialog.querySelectorAll('[data-key]'))
      button.setAttribute('aria-pressed', String(draft[button.dataset.key] === button.dataset.value))
    render()
  }
  const labels = {
    skin: 'Skin tone',
    hair: 'Hair color',
    jacket: 'Jacket',
    coat: 'Jacket color',
    pants: 'Pants',
    denim: 'Pants color',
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
        refresh()
      }
      row.append(b)
    }
    group.append(row)
    dialog.querySelector('.choices').append(group)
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
    refresh()
  }
  dialog.querySelector('#cancel-look').onclick = () => dialog.close()
  dialog.querySelector('#save-look').onclick = () => {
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
    angle = Math.PI - 0.36
    dialog.showModal()
    refresh()
  }
}
