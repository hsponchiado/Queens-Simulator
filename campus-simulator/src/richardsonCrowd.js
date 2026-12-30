import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { randGen } from './map.js'
import { lit } from './night.js'
import { pavilion, seatRows } from './westPlan.js'

const shirts = [0xa92840, 0xc03048, 0x17366a, 0x244e8e, 0xdba321, 0xf0c142]
const pants = [0x26324b, 0x333d56, 0x44516d, 0x272735]
const faces = [0x7b482d, 0xb47750, 0xd79a72, 0xe6b489, 0x573526]
const hair = [0x2c2224, 0x583622, 0x9e6339, 0x302523, 0x6c4e37]

function spectatorGeometry(pose) {
  const parts = { shirt: [], trim: [], pants: [], face: [], hair: [] }
  function block(layer, x, y, z, w, h, d, angle = 0) {
    const part = new T.BoxGeometry(w, h, d)
    part.rotateZ(angle)
    part.translate(x, y, z)
    parts[layer].push(part)
  }
  const seated = pose === 'seated'
  const cheering = pose === 'cheering'
  const torso = seated ? 0.55 : 1.07
  block('shirt', 0, torso, 0, 0.43, 0.52, 0.3)
  block('trim', 0, torso + 0.21, 0.154, 0.33, 0.065, 0.035)
  block('face', 0, torso + 0.43, 0.018, 0.296, 0.3, 0.28)
  block('hair', 0, torso + 0.58, -0.006, 0.317, 0.123, 0.3)
  block('hair', 0, torso + 0.46, -0.11, 0.306, 0.15, 0.1)
  for (const side of [-1, 1]) {
    if (seated) {
      block('pants', side * 0.117, 0.24, 0.12, 0.188, 0.2, 0.46)
      block('pants', side * 0.117, 0.035, 0.285, 0.16, 0.38, 0.17)
      block('pants', side * 0.117, -0.178, 0.325, 0.172, 0.11, 0.24)
    } else {
      block('pants', side * 0.117, 0.41, 0, 0.182, 0.78, 0.21)
      block('pants', side * 0.117, 0.068, 0.058, 0.195, 0.13, 0.3)
    }
    block(
      'shirt',
      side * (cheering ? 0.313 : 0.251),
      torso + (cheering ? 0.33 : -0.04),
      0.02,
      0.15,
      0.37,
      0.16,
      side * (cheering ? -0.54 : 0.06),
    )
    block(
      'face',
      side * (cheering ? 0.434 : 0.264),
      torso + (cheering ? 0.528 : -0.276),
      seated ? 0.13 : 0.029,
      0.12,
      0.15,
      0.115,
    )
  }
  return Object.fromEntries(
    Object.entries(parts).map(([name, pieces]) => {
      const merged = mergeGeometries(pieces)
      for (const piece of pieces) piece.dispose()
      return [name, merged]
    }),
  )
}

export function richardsonCrowd(scene) {
  const rng = randGen(1429)
  const clock = { value: 0 }
  const poses = { seated: [], standing: [], cheering: [] }
  const color = (palette) => palette[Math.floor(rng() * palette.length)]
  const placements = new T.Object3D()

  // Supporters also line the terrace rail, leaving the middle clear for the view.
  const terrace = [-1, 1].map((s) => [pavilion.x + s * 17, pavilion.front - 1.1, 0, 22, 0])
  for (const [x, z, y, length, heading] of [...seatRows, ...terrace]) {
    const count = Math.floor(length / 0.77),
      rail = heading === 0
    for (let seat = 0; seat < count; seat++) {
      if (rng() < (rail ? 0.35 : 0.1)) continue
      const u = ((seat + 0.5) / count - 0.5) * length + (rng() - 0.5) * 0.13
      const mood = rail ? 0.8 + rng() * 0.2 : rng()
      const pose = mood < 0.79 ? 'seated' : mood < 0.95 ? 'standing' : 'cheering'
      // Everyone on their feet stands in front of the bench.
      const step = pose === 'seated' ? 0 : 0.26,
        along = Math.cos(heading),
        ahead = Math.sin(heading)
      placements.position.set(
        x + u * along + step * ahead,
        y + (pose === 'seated' ? 0.31 : 0),
        z - u * ahead + step * along,
      )
      placements.rotation.y = heading + (rng() - 0.5) * 0.34
      placements.scale.setScalar(0.79 + rng() * 0.24)
      placements.updateMatrix()
      const shirt = color(shirts)
      const trim = color(shirts.filter((candidate) => candidate !== shirt))
      poses[pose].push({
        matrix: placements.matrix.clone(),
        shirt,
        trim,
        pants: color(pants),
        face: color(faces),
        hair: color(hair),
      })
    }
  }

  for (const [pose, crowd] of Object.entries(poses)) {
    const material = new T.MeshLambertMaterial({ color: 0xffffff, onBeforeCompile: lit })
    if (pose === 'cheering') {
      material.onBeforeCompile = (shader) => {
        lit(shader)
        shader.uniforms.crowdTime = clock
        shader.vertexShader =
          'uniform float crowdTime;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
          float pulse = max(0.0, sin(crowdTime * 6.0 + instanceMatrix[3].x * 0.77 + instanceMatrix[3].z * 1.19));
          transformed.y += 0.25 * pulse * pulse;
          transformed.x += position.y * 0.075 * sin(crowdTime * 5.0 + instanceMatrix[3].z);
          `,
          )
      }
    }
    for (const [layer, mesh] of Object.entries(spectatorGeometry(pose))) {
      const instances = new T.InstancedMesh(mesh, material, crowd.length)
      const tint = new T.Color()
      crowd.forEach((person, i) => {
        instances.setMatrixAt(i, person.matrix)
        instances.setColorAt(i, tint.setHex(person[layer]))
      })
      instances.computeBoundingSphere()
      instances.boundingSphere.radius += 0.4
      scene.add(instances)
    }
  }
  return (time) => {
    clock.value = time
  }
}
