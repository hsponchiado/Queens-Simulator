// The live campus behind the title: slow drifts past a few landmarks, in the current season and hour.
import { ground } from './map.js'

// Place, camera at the start and the end of the drift, and the point it watches. Heights are above ground.
const views = [
  ['Grant Hall', [-34, 2.6, -46], [-32, 3.6, -40], [-14, 12, 24]],
  ['Nixon Field', [2, 5, 150], [12, 7, 146], [22, 8, 60]],
  ['Stauffer Library', [-24, 2.6, -203], [-30, 3.6, -207], [-62, 7, -240]],
  ['Summerhill', [224, 2.4, 62], [217, 3.4, 58], [213, 7, 17]],
]
const HOLD = 9,
  FADE = 0.7

export function titleView(camera, calm) {
  const menu = document.querySelector('#arrival'),
    label = menu.querySelector('.views b'),
    count = menu.querySelector('.views span')
  let time = 0
  return (dt) => {
    time += dt
    const n = Math.floor(time / HOLD) % views.length,
      t = (time % HOLD) / HOLD,
      [name, a, b, to] = views[n],
      along = calm.matches ? 0.5 : t
    // Dip to navy around each change of place.
    menu.classList.toggle('dim', t * HOLD > HOLD - FADE)
    if (label.textContent !== name) {
      label.textContent = name
      count.textContent = '0' + (n + 1) + ' / 0' + views.length
    }
    const [x, y, z] = a.map((from, i) => from + (b[i] - from) * along)
    camera.position.set(x, ground(x, z) + y, z)
    const dx = to[0] - x,
      dz = to[2] - z,
      far = Math.hypot(dx, dz),
      // Leave room for the title on the left of a wide screen.
      yaw = Math.atan2(dx, dz) + Math.min(0.32, Math.max(0, camera.aspect - 1) * 0.4)
    camera.rotation.set(
      Math.atan2(ground(to[0], to[2]) + to[1] - camera.position.y, far),
      Math.PI + yaw,
      0,
      'YXZ',
    )
    camera.fov = camera.aspect < 1 ? 66 : 50
    return [x, z, (dx / far) * 30, (dz / far) * 30]
  }
}
