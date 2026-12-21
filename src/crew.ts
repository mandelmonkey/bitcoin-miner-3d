import * as T from 'three'
import { floors, managers, pick } from './data'
import {
  ball,
  batch,
  beam,
  box,
  brass,
  cyl,
  dark,
  glow,
  gold,
  group,
  iron,
  light,
  plane,
  printed,
  ring,
  shadow,
  tau,
} from './shapes'
import { faceMap, screenMap } from './textures'

const faces = new Map<number, T.Material>()
function face(p: T.Group, id: number, w: number, h: number, z: number) {
  if (!faces.has(id)) faces.set(id, new T.MeshStandardMaterial({ map: faceMap(id), roughness: 0.62 }))
  return plane(p, faces.get(id)!, 0, 0, z, w, h)
}
export function manager(parent: T.Object3D, id: number) {
  const g = group(parent)
  const suit = ['#faefe2', '#211d31', '#541c8e', '#fc4931', '#2b425d', '#e9a023'][id]
  const skin = ['#f9b680', '#eae2ce', '#221334', '#e3302b', '#e4a13f', '#ffbc20'][id]
  const trim = managers[id].color
  const body = group(g)
  box(body, suit, 0, 0.684, 0, 0.69, 0.75, 0.51, 0.065)
  box(body, id === 0 ? '#39bad5' : id === 4 ? '#6ac3ee' : trim, 0, 0.82, 0.258, 0.13, 0.47, 0.06, 0.028)
  box(body, '#261f39', 0, 0.453, 0.007, 0.741, 0.13, 0.565, 0.03)
  box(body, gold, 0, 0.453, 0.297, 0.147, 0.113, 0.044)
  for (const d of [-1, 1]) {
    box(body, id === 0 ? '#634d63' : suit, d * 0.183, 0.226, 0, 0.263, 0.39, 0.31, 0.04)
    box(body, '#241e37', d * 0.189, 0.105, 0.049, 0.302, 0.2, 0.452, 0.04)
    box(body, suit, d * 0.428, 0.826, 0, 0.217, 0.38, 0.36, 0.048).rotation.z = d * 0.16
    box(body, skin, d * 0.489, 0.611, 0.06, 0.215, 0.24, 0.29, 0.05)
  }
  const head = group(g, 0, 1.42, 0)
  box(head, skin, 0, 0, 0, 1.03, 0.91, 0.86, 0.08, 2)
  if (id !== 5) face(head, id, 0.94, 0.81, 0.432)
  if (id === 0) {
    const hair = '#e3f8ff'
    for (const d of [-1, 1]) {
      box(head, hair, d * 0.55, 0.192, 0, 0.224, 0.501, 0.87, 0.036)
      for (let j = 0; j < 3; j++)
        box(
          head,
          hair,
          d * (0.56 + j * 0.094),
          0.34 - j * 0.14,
          -0.055,
          0.218,
          0.26,
          0.575,
          0.027,
        ).rotation.z = -d * 0.451
      box(head, hair, d * 0.152, -0.239, 0.463, 0.342, 0.113, 0.11, 0.027).rotation.z = -d * 0.2
    }
    box(head, hair, 0, 0.457, -0.097, 1.03, 0.182, 0.739, 0.03)
    box(head, '#98654c', 0, -0.019, 0.457, 0.15, 0.062, 0.08)
    box(head, hair, 0, 0.568, -0.21, 0.48, 0.152, 0.274, 0.03).rotation.z = 0.17
  }
  if (id === 1 || id === 2) {
    for (const d of [-1, 1]) box(head, suit, d * 0.52, 0.031, 0.021, 0.229, 1.053, 1.013, 0.07)
    box(head, suit, 0, 0.484, 0.04, 1.101, 0.245, 1.061, 0.075)
    box(head, suit, 0, -0.477, 0.01, 1.125, 0.17, 1.039, 0.04)
    if (id === 2) {
      box(head, '#2a1149', 0, 0.494, 0.06, 1.51, 0.17, 1.39, 0.043)
      for (let i = 0; i < 4; i++)
        box(head, suit, -0.084 * i, 0.62 + i * 0.157, 0, 0.96 - 0.21 * i, 0.201, 0.93 - 0.207 * i, 0.043)
      box(head, gold, 0, 0.631, 0.486, 0.211, 0.214, 0.06).rotation.z = 0.785
      cyl(body, brass, 0.657, 0.85, 0.17, 0.05, 1.51, 8)
      ball(body, light(trim), 0.657, 1.719, 0.17, 0.149, 0.23, 0.149, true)
    }
  }
  if (id === 3) {
    for (const d of [-1, 1]) {
      box(head, '#f84222', d * 0.305, 0.51, 0, 0.13, 0.353, 0.14)
      box(head, '#fff8df', d * 0.305, 0.72, 0, 0.316, 0.302, 0.27, 0.051)
      box(head, '#1b1631', d * 0.305, 0.7, 0.14, 0.123, 0.162, 0.063)
      box(body, '#f83e22', d * 0.71, 0.87, 0.081, 0.392, 0.435, 0.441, 0.037)
      for (const b of [-1, 1])
        box(body, '#ff4920', d * (0.71 + b * 0.147), 1.15, 0.081, 0.148, 0.261, 0.405, 0.034).rotation.z =
          b * d * 0.24
    }
  }
  if (id === 4) {
    for (const d of [-1, 1]) {
      box(head, skin, d * 0.36, 0.53, 0, 0.281, 0.38, 0.37, 0.035).rotation.z = d * 0.19
      box(head, '#723843', d * 0.377, 0.536, 0.185, 0.146, 0.202, 0.021)
      box(head, iron, d * 0.56, 0.046, 0, 0.18, 0.42, 0.42, 0.041)
    }
    box(head, dark, 0, 0.057, 0.46, 1.13, 0.182, 0.12, 0.05)
    box(head, light('#22feff'), 0, 0.06, 0.527, 0.99, 0.044, 0.025)
  }
  if (id === 5) {
    box(head, gold, 0, 0.024, 0, 1.35, 1.014, 1.17, 0.201, 2)
    box(head, '#fff0b4', 0, -0.23, 0.471, 1.16, 0.41, 0.34, 0.11, 2)
    for (const d of [-1, 1]) {
      box(head, '#1d1b37', d * 0.36, 0.12, 0.59, 0.106, 0.181, 0.051, 0.02)
      box(head, gold, d * 0.781, -0.092, 0, 0.454, 0.161, 0.46, 0.071).rotation.z = d * 0.358
      box(head, gold, d * 0.25, 0.541, 0, 0.151, 0.35, 0.171).rotation.z = -d * 0.38
    }
    box(head, gold, 0, 0.59, 0, 0.135, 0.42, 0.16)
    box(head, '#bd2844', 0, 0.583, 0.1, 0.11, 0.11, 0.041).rotation.z = 0.785
  }
  batch(head)
  batch(body)
  return { g, head, body }
}
export function rig(parent: T.Group, i: number) {
  const f = floors[i],
    col = f.color,
    lit = light(col, 2.15)
  const g = group(parent, 4.92, 0, 1.08),
    base = group(g)
  const screen = group(base, -0.57, 1.583, 0.05)
  screen.rotation.y = 0.1
  box(screen, dark, 0, 0, 0, 1.87, 1.258, 0.26, 0.091)
  box(screen, lit, 0, 0, 0.134, 1.762, 1.134, 0.04, 0.019)
  plane(screen, printed(screenMap(i), 1.43), 0, 0, 0.16, 1.694, 1.063)
  box(screen, iron, 0, -0.678, 0, 0.265, 0.32, 0.19)
  const scan = box(g, light(col, 1.35), -0.56, 1.15, 0.23, 1.658, 0.017, 0.02)
  scan.rotation.y = 0.1
  box(base, iron, 0.08, 0.852, 0.328, 3.752, 0.171, 1.18, 0.054)
  box(base, dark, 0.08, 0.721, 0.306, 3.634, 0.162, 1.104, 0.036)
  for (const d of [-1, 1]) {
    box(base, iron, 0.08 + d * 1.57, 0.35, 0.378, 0.191, 0.73, 0.82, 0.034)
    box(base, brass, 0.08 + d * 1.57, 0.138, 0.378, 0.23, 0.107, 0.88)
  }
  box(base, lit, 0.094, 0.849, 0.927, 3.385, 0.045, 0.039)
  box(base, dark, 0.36, 0.967, 0.683, 1.086, 0.08, 0.411, 0.03)
  for (let j = 0; j < 8; j++)
    box(base, pick([col, '#c7d4fd']), -0.08 + j * 0.12, 1.017, 0.68, 0.093, 0.028, 0.25)
  // A luminous rack with independent cooling fans.
  box(base, dark, -2.07, 0.758, 0.071, 1.075, 1.516, 1.11, 0.084)
  box(base, iron, -2.07, 0.755, 0.629, 0.94, 1.4, 0.056, 0.021)
  box(base, dark, -2.07, 1.019, 0.671, 0.87, 0.84, 0.06, 0.03)
  ring(base, lit, -2.07, 1.02, 0.73, 0.345, 0.043)
  const fan = group(g, -2.07, 1.02, 0.735)
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    const blade = box(fan, '#75a4c0', Math.cos(a) * 0.182, Math.sin(a) * 0.182, 0, 0.221, 0.087, 0.034, 0.016)
    blade.rotation.z = a + 0.33
  }
  cyl(fan, brass, 0, 0, 0.048, 0.095, 0.09, 12, 'z')
  for (let j = 0; j < 3; j++) {
    box(base, dark, -2.07, 0.201 + j * 0.136, 0.679, 0.806, 0.102, 0.1)
    box(base, lit, -2.083, 0.201 + j * 0.136, 0.735, 0.655, 0.047, 0.04)
  }
  shadow(base, 0, 0.012, 0, 6.1, 2.541)
  batch(base)
  batch(fan)
  const upgrades: T.Group[] = []
  for (let j = 0; j < 4; j++) {
    const up = group(g, -2.416 + (j % 2) * 0.64, 1.51 + Math.floor(j / 2) * 0.44, 0.116)
    box(up, iron, 0, 0.17, 0, 0.571, 0.373, 0.816, 0.058)
    box(up, lit, 0, 0.17, 0.421, 0.422, 0.17, 0.023)
    glow(up, 0, 0.17, 0.46, 1.1, col)
    batch(up)
    upgrades.push(up)
  }
  const aura = glow(g, -0.611, 1.46, 0.33, 2.874, col, 0.225)
  const miner = group(g, 1.19, 0, 0.11)
  miner.rotation.y = -0.227
  const shirt = ['#1487ce', '#af42fc', '#f06133', '#438add', '#0cb39a'][i % 5]
  const mbody = group(miner)
  box(mbody, shirt, 0, 1.044, 0, 0.831, 0.67, 0.52, 0.08)
  for (const d of [-1, 1]) {
    box(mbody, '#293c64', 0.206 * d, 0.51, 0.01, 0.296, 0.62, 0.44, 0.04)
    box(mbody, '#281b2c', 0.206 * d, 0.19, 0.117, 0.33, 0.31, 0.68, 0.057)
    box(mbody, '#263454', 0.264 * d, 1.17, 0.272, 0.123, 0.31, 0.061)
    box(mbody, gold, 0.264 * d, 1.08, 0.31, 0.081, 0.081, 0.046)
  }
  const skin = ['#ffbc89', '#ce7746', '#ffce9a', '#b6613e', '#efa65b'][i % 5]
  const head = group(miner, 0, 1.773, 0)
  const hat = ['#ffb109', '#16daca', '#ffb604', '#a582ff', '#22c2ff', '#3f76fc', '#15d366', '#f89b13'][i]
  box(head, skin, 0, 0, 0, 1.004, 0.896, 0.871, 0.078, 2)
  face(head, -1 - i, 0.921, 0.8, 0.44)
  box(head, '#58302b', 0, 0.147, -0.224, 1.081, 0.687, 0.581, 0.075)
  for (const d of [-1, 1]) {
    box(head, skin, d * 0.536, -0.068, 0.01, 0.168, 0.261, 0.267, 0.066)
    box(head, '#58302b', d * 0.476, 0.175, 0.234, 0.133, 0.373, 0.371, 0.033)
    if (i % 2) {
      box(head, dark, d * 0.564, 0.031, -0.014, 0.213, 0.482, 0.433, 0.068)
      box(head, lit, d * 0.663, 0.046, -0.002, 0.06, 0.243, 0.276, 0.03)
    }
  }
  box(head, hat, 0, 0.42, -0.041, 1.173, 0.51, 1.053, 0.173, 3)
  box(head, hat, 0, 0.307, 0.079, 1.272, 0.126, 1.281, 0.06, 2)
  box(head, hat, 0, 0.629, -0.024, 0.264, 0.171, 0.828, 0.067)
  cyl(head, dark, 0, 0.506, 0.48, 0.168, 0.19, 16, 'z')
  cyl(head, light('#fff3b1', 2), 0, 0.506, 0.586, 0.111, 0.056, 16, 'z')
  glow(head, 0, 0.508, 0.658, 0.592, '#fff6bc', 0.39)
  const arms = [-1, 1].map((d) => {
    const a = group(miner, d * 0.449, 1.182, 0.187)
    beam(a, shirt, [0, 0, 0], [-0.151, -0.04, 0.386], 0.241, 0.238, 0.063)
    box(a, skin, -0.272, -0.012, 0.575, 0.247, 0.2, 0.31, 0.051)
    return batch(a)
  })
  batch(head)
  batch(mbody)
  return {
    setLevel(l: number) {
      upgrades.forEach((u, j) => (u.visible = l > f.level + j))
      aura.material.opacity = 0.19 + Math.min(0.4, (l - f.level) * 0.066)
    },
    tick(t: number) {
      fan.rotation.z = -t * 5.92
      scan.position.y = 1.09 + ((t * 0.68) % 1)
      head.position.y = 1.786 + Math.sin(t * 3.2) * 0.039
      head.rotation.y = Math.sin(t * 1.56) * 0.18 + 0.126
      head.rotation.x = 0.084 + Math.sin(t * 3.44) * 0.068
      arms.forEach((a, j) => (a.rotation.x = 0.06 + Math.sin(t * 11.3 + j * Math.PI) * 0.177))
    },
  }
}
