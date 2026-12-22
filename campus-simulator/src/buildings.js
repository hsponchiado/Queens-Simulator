import { serviceSpec, serviceWall } from './services.js'
import { academicSpec, academicWall } from './academic.js'
import { residenceSpec, residenceWall } from './residences.js'
import * as T from 'three'
import { ground, randGen, staufferBody } from './map.js'
import { trim, sill, grey, cream, red, dark, tile, bronze } from './facade.js'

// Material, window, bay spacing, visible width, height as a fraction of the storey.
const types = {
  college: ['stone', 0xe4ded2, 'casement', 3.75, 2.01, 0.61],
  romanesque: ['stone', 0xe4e2db, 'tall', 4, 1.84, 0.72],
  ashlar: ['stone', 0xf2e6cf, 'sash', 3.92, 1.44, 0.55],
  grey: ['stone', 0xdcdad5, 'dorm', 3.9, 1.72, 0.58],
  concrete: ['concrete', 0xb7afa4, 'black', 3.6, 2.91, 0.62],
  fins: ['concrete', 0xbfae9f, 'black', 3.15, 2.15, 0.73],
  ribbon: ['panel', 0xd1c3b2, 'ribbon', 5, 4.98, 0.39],
  biology: ['panel', 0xe2d3bd, 'jade', 3.28, 2.47, 0.71],
  iron: ['panel', 0x58616c, 'glass', 3.25, 3.2, 0.79],
  civic: ['panel', 0xd5d4c9, 'glass', 4.2, 3.32, 0.79],
  residence: ['stone', 0xd5cab7, 'dorm', 3.7, 1.58, 0.52],
  panels: ['panel', 0xd7d0c7, 'blinds', 3.5, 2.52, 0.65],
  brick: ['brick', red, 'round', 3.35, 1.5, 0.64],
  georgian: ['brick', 0xc28365, 'sash', 3.36, 1.33, 0.56],
  hospital: ['brick', 0xe5d3c7, 'ribbon', 4, 3.67, 0.51],
  clapboard: ['panel', 0xe9e6d7, 'sash', 3.25, 1.23, 0.55],
  lab: ['stone', 0xe2daca, 'blinds', 4.25, 2.7, 0.59],
  modern: ['panel', 0xdedbd1, 'aqua', 3, 2.32, 0.81],
  gym: ['panel', 0x717780, 'vent', 4, 1.75, 0.33],
}
function profile(n, x, z, h, rnd) {
  if (!n) return [['clapboard', 'georgian', 'ashlar', 'georgian'][Math.floor(rnd() * 4)], h]
  if (n === 'Goodes Hall') return x > -208 && x < -180 ? ['brick', 12.7] : ['modern', 12.4]
  if (n === 'Goodwin Hall') return ['ribbon', 25.6]
  if (n === 'Mitchell Hall') return ['iron', 16.8]
  if (n.includes('Deutsch')) return z > -261 ? ['college', 14.9] : ['civic', 17]
  if (n.includes('Recreation Centre'))
    return z < -365 ? ['gym', 19] : x > 55 ? ['grey', 11.8] : ['iron', x < 40 ? 10.7 : 12.6]
  if (n === 'Stauffer Library') return ['grey', 17.1]
  if (n === 'Douglas Library') return ['college', 17.8]
  if (n === 'Summerhill') return ['ashlar', 9.85]
  if (n === 'Victoria Hall') return ['residence', 25.1]
  if (n === 'Ontario Hall') return ['romanesque', 14 - ground(x, z)]
  if (n === 'Theological Hall') return ['romanesque', 14.4]
  if (n === 'Kingston Hall') return ['college', 13.6]
  if (n === 'Dunning Hall') return ['ashlar', 15.9]
  if (n === 'Richardson Hall') return ['college', 11.9]
  if (n === 'Ellis Hall') return ['grey', 10.9]
  if (n === 'Jeffery Hall') return ['fins', 13.4]
  if (n === 'Stirling Hall') return ['grey', 4.85]
  if (n === 'Gordon Hall') return ['ashlar', 15.8]
  if (n === 'Walter Light Hall') return ['ribbon', 10.3]
  if (n === 'Beamish-Munro Hall') return ['modern', 14.2]
  if (n === 'Miller Hall') return ['grey', 17.6]
  if (n === 'Chernoff Hall') return ['civic', 18.7]
  if (n === 'Chernoff Auditorium') return ['civic', 12.8]
  if (n === 'Ban Righ Hall') return ['grey', 15.5]
  if (n.includes('Mackintosh') || n === 'Watson Hall') return ['concrete', h]
  if (n.includes('Biosciences')) return ['biology', 18.4]
  if (/Chernoff|Integrated Learning|Medicine|Cancer Research/.test(n)) return ['civic', Math.max(15, h)]
  if (/Botterell|Clinical|Goodwin|Dupuis|Walter Light|Kinesiology/.test(n)) return ['ribbon', h]
  if (/Ban Righ|Gordon Hall|Nicol|Jackson|Kathleen Ryan|Miller|Sutherland|Law Building|LaSalle/.test(n))
    return ['college', h]
  if (/Old Medical|Carruthers|Clark Hall|Cataraqui|University Club|Court House/.test(n)) return ['ashlar', h]
  if (/Church|Cathedral|Anglican/.test(n)) return ['romanesque', h]
  if (/Wing|Hospital|Emergency|Laboratory/.test(n)) return ['hospital', h]
  if (/Club|House|Centre for|Apartment|Housing|Bed|Office/.test(n)) return ['georgian', h]
  if (/Gallery|Harrison|Biomedical/.test(n)) return ['modern', h]
  return ['grey', h]
}
export function buildDistricts(chunks, kit, flush) {
  const { facade, solid, wall, brick, panels, roof } = kit
  const rnd = randGen(32)
  for (const group of chunks.values()) {
    for (let [n, height, ring, x, z] of group) {
      const y = ground(x, z),
        res = residenceSpec(n, x, z, height),
        service = serviceSpec(n),
        academic = academicSpec(n, height),
        [type, h] = service
          ? ['grey', service.height]
          : academic
            ? ['grey', academic.height]
            : res
              ? ['residence', res.height]
              : profile(n, x, z, height, rnd),
        top = y + h
      let [material, color, pattern, bay, width, frac] = types[type]
      const surface = { stone: wall, panel: panels, brick, concrete: solid }[material]
      if (!n) {
        if (type === 'georgian') color = [0xc88064, 0xc39079, 0x9b5241, 0xd86648][(rnd() * 4) | 0]
        if (type === 'clapboard') color = [0xe1dbc4, 0xd7e0d9, 0xbfc9d6, 0xedd5ae][(rnd() * 4) | 0]
      }
      const levels =
        type === 'residence'
          ? 7
          : n === 'Summerhill' || (n === 'Goodes Hall' && type === 'brick')
            ? 2
            : n === 'Kingston Hall' || n === 'Theological Hall' || n === 'Ontario Hall'
              ? 3
              : n === 'Douglas Library'
                ? 4
                : Math.max(1, Math.round(h / (type === 'gym' ? 8 : n ? 3.85 : 3.5)))
      const f = h / levels
      const poly = ring.map(([a, b]) => new T.Vector2(a, b))
      const p = T.ShapeUtils.area(poly) < 0 ? [...ring].reverse() : ring
      const roofRing = n === 'Stauffer Library' ? staufferBody(p, 8.8) : p
      const tris = T.ShapeUtils.triangulateShape(
        roofRing.map(([a, b]) => new T.Vector2(a, b)),
        [],
      )
      solid.face(
        roofRing.map(([a, b]) => [a, top, b]),
        type === 'modern' ? 0x79848c : tile,
        null,
        tris.flat().reverse(),
      )
      let longest = 0,
        axis
      for (let i = 0; i < p.length; i++) {
        const [a, b] = p[i],
          [u, v] = p[(i + 1) % p.length],
          w = Math.hypot(u - a, v - b)
        if (w < 0.02) continue
        const dx = (a - u) / w,
          dz = (b - v) / w,
          X = (a + u) / 2,
          Z = (b + v) / 2
        const F = facade(X, y, Z, dx, dz),
          { block, plane, window } = F
        const bottom = Math.min(-3, ground(a, b) - y - 1, ground(u, v) - y - 1)
        // The two elevations overlooking the Division Street lot share a custom model.
        if (
          (n === 'The Law Building' && Z < -182) ||
          (n === 'Goodes Hall' && Z < -227 && Z > -238 && X > -181) ||
          (n === 'Mitchell Hall' && X > 106 && Z < -227) ||
          (n === 'Kinesiology Building' && (Z > -270 || Z < -312.7 || X > 153))
        ) {
          plane(surface, 0, bottom, w, h - bottom, 0, color)
          continue
        }
        if (service) {
          serviceWall(service, F, kit, w, bottom)
          continue
        }
        if (academic) {
          academicWall(academic, F, kit, w, bottom)
          continue
        }
        if (res) {
          residenceWall(res, F, kit, w, bottom, i)
          continue
        }
        // The Union frontage and round corner are built separately with open bays.
        if (n === 'Stauffer Library' && ((Z > -242 && X > -119) || (X > -67 && Z > -251))) continue
        plane(surface, 0, bottom, w, h - bottom, 0, color)
        if (w > longest) {
          axis = [dx, dz]
          longest = w
        }
        if (n === 'Victoria Hall') {
          // Continuous stone across the splayed wings, with paired bedroom sashes.
          if (w < 1.5 || (Z > 77 && Z < 80 && X > -284 && X < -271)) continue
          block(0, h - 0.26, w, 0.3, 0.19, 0.21, trim)
          block(0, h - 0.39, w, 0.13, 0.08, 0.11, bronze)
          if (w > 4) {
            F.curtain(0, -0.66, w - 0.14, 3.97, 0.015, Math.round(w / 3.4), 1, 0xd8d4c9)
            block(0, 3.32, w, 0.27, 0.43, 0.46, trim)
            block(0, -1.38, w, 1.84, 0.2, 0.24, sill)
          }
          const bays = Math.max(1, Math.round(w / 3.66))
          for (let j = 0; j < bays; j++) {
            const u = w * ((j + 0.5) / bays - 0.5)
            const span = Math.min(1.72, (w / bays) * 0.67)
            for (let l = 1; l < 7; l++) {
              const v = l * f + 0.89
              plane(solid, u, v - 0.05, span + 0.16, 1.94, 0.041, 0x776e61)
              window((j + 5 * l + i) % 4 === 2 ? 'vicShade' : 'vic', u, v, span, 1.8, 0.091)
              block(u, v - 0.14, span + 0.26, 0.14, 0.235, 0.24, trim)
              block(u, v + 1.8, span + 0.16, 0.11, 0.13, 0.14, 0xe4dbca)
              if ((j + l * 7 + i) % 5 === 1) {
                block(u + 0.27, v - 0.37, 0.63, 0.37, 0.36, 0.35, 0xe9e3d9)
                window('vent', u + 0.27, v - 0.32, 0.53, 0.27, 0.38)
              }
            }
          }
          continue
        }
        if (n === 'Goodwin Hall') {
          if (w < 2 || (X > 235 && Z > -205)) continue
          plane(solid, 0, -2, w, h + 2, 0.02, 0xe0dacd)
          block(0, h - 0.32, w + 0.17, 0.36, 0.25, 0.29, bronze)
          if (w < 5.8) continue
          for (let l = 0; l < 7; l++) {
            const v = l * 3.46 + 0.95
            const count = Math.ceil(w / 3.72)
            plane(solid, 0, v - 0.13, w, 1.73, 0.06, dark)
            for (let j = 0; j < count; j++) {
              window(
                'concreteBand',
                w * ((j + 0.5) / count - 0.5),
                v,
                w / count,
                1.46,
                0.108,
                (j + l) % 3 ? 0xffffff : 0xdad9d6,
              )
              plane(solid, w * (j / count - 0.5), v + 1.6, 0.033, 1.73, 0.052, sill)
            }
            block(0, v - 0.18, w + 0.22, 0.19, 0.36, 0.41, trim)
            block(0, v + 1.47, w + 0.22, 0.17, 0.51, 0.57, cream)
            if (l >= 4) {
              block(0, v + 0.64, w + 0.46, 0.14, 0.91, 0.93, 0xdedcce)
              for (let j = 0; j < count; j++)
                block(w * (j / count - 0.5), v + 0.66, 0.095, 0.94, 0.79, 0.76, sill)
            }
          }
          continue
        }
        // Primary facades have their own openings and depth, including the entrances.
        if (
          (n === 'Douglas Library' && (X < -5 || Z < -179)) ||
          (n === 'Ontario Hall' && X < -7.9) ||
          (n === 'Theological Hall' && Z > 49) ||
          (n === 'Kingston Hall' && Z > 50) ||
          (n === 'Goodes Hall' && Z > -231 && X < -177) ||
          (n === 'Summerhill' && Z > 2.9) ||
          (n === 'Stauffer Library' && Z < -249 && X > -62 && Z > -334) ||
          (n === 'Mitchell Hall' && Z > -228) ||
          (n.includes('Deutsch') && (Z > -234 || (X < -11 && Z > -271))) ||
          n === 'Jeffery Hall' ||
          (n === 'Miller Hall' && Z < -152) ||
          (n === 'Mackintosh-Corry Hall' && Z > 5) ||
          (n === 'Walter Light Hall' && Z > -209) ||
          (n === 'Beamish-Munro Hall' && (X < 187 || Z > -212)) ||
          (n === 'Ban Righ Hall' && (Z < 135 || X > -64)) ||
          (n === 'Chernoff Hall' && Z < 157) ||
          (n === 'Chernoff Auditorium' && Z < 166) ||
          n === 'Stirling Hall' ||
          (n === 'Dunning Hall' && X > -61 && Z < -140) ||
          (n === 'Ellis Hall' && X > -66) ||
          (n === 'Richardson Hall' && X > -60) ||
          (n.includes('Biosciences') && ((X > 330 && Z > -25 && Z < 8) || (X < 289 && Z > -19 && Z < 1))) ||
          (n.includes('Recreation Centre') && (Z > -350 || (X > 38 && X < 89) || X > 125)) ||
          (n === 'Gordon Hall' && Z < -170)
        )
          continue
        const course = (v, t, k, d = 0.033) => plane(solid, 0, v, w, t, d, k)
        course(h - 0.27, 0.27, type === 'iron' ? dark : sill)
        course(-1.45, 1.94, material === 'brick' ? 0xb4a997 : 0x9b978e)
        const strip = type === 'ribbon' || type === 'concrete'
        const count = w < 1.28 ? 0 : Math.max(1, Math.round(w / bay))
        if (!count) continue
        if (type === 'concrete' || type === 'panels' || type === 'romanesque') {
          for (let l = 1; l < levels; l++)
            course(f * l - 0.2, type === 'concrete' ? 0.72 : 0.22, type === 'concrete' ? 0x918679 : trim)
        }
        if (type === 'romanesque' || type === 'college') course(h - 0.57, 0.14, trim)
        const step = w / count
        for (let j = 0; j < count; j++) {
          let c = -w / 2 + (j + 0.5) * step,
            ww = strip ? step - 0.04 : Math.min(width, step * 0.83)
          if (type === 'fins' || (type === 'concrete' && w > 3 && j % 2 === 0)) {
            block(c - step / 2, 0.3, 0.42, h - 0.3, 0.52, 0.56, color)
          }
          if (type === 'fins') {
            for (let l = 0; l < levels; l++) {
              for (let side of [-1, 1]) {
                const k = c + side * (step / 2 - 0.18)
                solid.face(
                  [
                    F.pt(k, l * f + 0.24, 0.48),
                    F.pt(k, l * f + f - 0.21, 0.48),
                    F.pt(k - side * 0.72, l * f + 0.31, 0.12),
                  ],
                  0x9b8878,
                )
              }
            }
          }
          for (let l = 0; l < levels; l++) {
            if (type === 'gym' && l > 0) continue
            const entry =
              l === 0 &&
              j === Math.floor(count / 2) &&
              w > 13 &&
              type !== 'gym' &&
              type !== 'residence' &&
              type !== 'biology'
            const Y = entry ? ground(X + c * dx, Z + c * dz) - y - 0.1 : l * f + (1 - frac) * f * 0.64
            const kind = entry
              ? ['brick', 'college', 'romanesque', 'ashlar', 'georgian'].includes(type)
                ? 'wood'
                : 'portal'
              : pattern
            if (type === 'romanesque' && l === 0 && !entry) window('dorm', c, Y, ww, frac * f * 0.68, 0.065)
            else
              window(
                kind,
                c,
                Y,
                entry ? Math.min(step * 0.93, 2.5) : ww,
                entry ? 3.05 : frac * f,
                0.077,
                entry ? 0xffffff : [0xffffff, 0xe6e7df, 0xf5f4ee, 0xd3d9e0][(j * 3 + l * 7 + i) % 4],
              )
            if (
              !entry &&
              n &&
              ['college', 'grey', 'brick', 'ashlar', 'residence', 'romanesque'].includes(type)
            )
              plane(solid, c, Y - 0.12, ww + 0.17, 0.14, 0.117, trim)
            if (
              entry &&
              ['modern', 'iron', 'civic', 'panels', 'ribbon', 'concrete', 'residence'].includes(type)
            )
              block(c, Y + 3.05, Math.min(w, 4.8), 0.21, 1.53, 1.63, bronze)
          }
        }
      }
      if (!n && h <= 9 && axis && longest > 5) {
        // Align modest pitched roofs with the street even in the rotated residential blocks.
        const [dx, dz] = axis,
          F = facade(x, top, z, dx, dz)
        const us = p.map(([a, b]) => (a - x) * dx + (b - z) * dz),
          vs = p.map(([a, b]) => (b - z) * dx - (a - x) * dz)
        const l = Math.min(...us),
          r = Math.max(...us),
          b = Math.min(...vs),
          t = Math.max(...vs)
        if ((r - l) * (t - b) < 1.34 * Math.abs(T.ShapeUtils.area(poly))) {
          const P = F.pt,
            H = Math.min(3, (t - b) * 0.37),
            k = [0x524a47, 0x495862, 0x69504a][(rnd() * 3) | 0]
          for (let d of [t, b])
            solid.quad(P(l, 0, d), P(r, 0, d), P(r, H, (t + b) / 2), P(l, H, (t + b) / 2), k)
          for (let a of [l, r]) solid.face([P(a, 0, b), P(a, 0, t), P(a, H, (t + b) / 2)], color)
        }
      }
    }
    flush()
  }
}
