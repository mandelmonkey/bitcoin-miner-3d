import * as T from 'three'
import { floors, floorY, managers, pick, rand } from './data'
import {
  batch,
  beam,
  box,
  brass,
  copper,
  cyl,
  dark,
  glow,
  gold,
  group,
  iron,
  light,
  lumber,
  mesh,
  pipe,
  plane,
  printed,
  ring,
  shadow,
  soil,
  stone,
  tau,
  tint,
  walnut,
  ball,
} from './shapes'
import { coinImages, grad, map, paint, glowMap as halo, coinMaps } from './textures'
import { lantern } from './surface'
import { manager, rig } from './crew'

export const shaftX = -7.058,
  trackZ = 2.531,
  rideY = 0.872
const ember = light('#ffae17', 2.64),
  spark = light('#ffdf59', 2.53),
  emerald = light('#4cff51', 2.65)
const glass = new T.MeshPhysicalMaterial({
  color: '#4bdde3',
  roughness: 0.12,
  metalness: 0.36,
  opacity: 0.175,
  transparent: true,
  depthWrite: false,
})
const gleam = new T.MeshBasicMaterial({
  color: '#bdfbff',
  opacity: 0.47,
  transparent: true,
  depthWrite: false,
})
export function track(p: T.Object3D, end: number, top = false) {
  const g = group(p, shaftX, 0, trackZ)
  const length = end - shaftX
  box(g, dark, length / 2, 0.239, 0, length, 0.25, 0.694, 0.081)
  for (const d of [-1, 1]) {
    box(g, brass, length / 2, 0.331, d * 0.307, length, 0.137, 0.138, 0.038)
    box(g, ember, length / 2, 0.353, d * 0.382, length, 0.063, 0.023)
    box(g, spark, length / 2, 0.405, d * 0.211, length, 0.028, 0.069)
  }
  for (let i = 0.72; i < length - 0.17; i += 0.59) {
    box(g, iron, i, 0.366, 0, 0.14, 0.072, 0.412)
    cyl(g, iron, i, 0.197, 0.339, 0.099, 0.065, 10, 'z')
    cyl(g, brass, i, 0.197, 0.381, 0.057, 0.036, 8, 'z')
    if (top || i % 2.3 < 0.59) {
      box(g, iron, i, 0.1, 0, 0.128, 0.212, 0.652)
      box(g, brass, i, 0.051, 0, 0.24, 0.1, 0.69)
    }
  }
  batch(g)
}
function shaft(p: T.Group) {
  const g = group(p, shaftX, 0, trackZ)
  // The back is a darkened chute with brass ribs and glass around the coins.
  box(g, '#06353b', 0, 1.63, -0.544, 1.427, 3.363, 0.211)
  for (const d of [-1, 1]) {
    cyl(g, brass, d * 0.678, 1.66, 0.03, 0.099, 3.36, 10)
    cyl(g, iron, d * 0.532, 1.66, -0.284, 0.14, 3.36, 10)
    cyl(g, light('#43e5bb', 1.03), d * 0.566, 1.66, 0.109, 0.026, 3.36, 8)
    cyl(g, gleam, d * 0.449, 1.669, 0.49, 0.023, 3.18, 6)
    cyl(g, brass, d * 0.615, 1.661, 0.416, 0.043, 3.15, 8)
    for (const y of [0.079, 3.165]) box(g, gold, d * 0.611, y, 0.469, 0.167, 0.177, 0.24, 0.027)
  }
  cyl(g, glass, 0, 1.66, 0, 0.675, 3.3, 24)
  for (const y of [0.017, 3.18]) {
    cyl(g, dark, 0, y, 0, 0.79, 0.167, 20)
    cyl(g, gold, 0, y + 0.033, 0, 0.814, 0.082, 20)
  }
  const arrow = group(p, shaftX, 1.93, trackZ + 0.31)
  for (let j = 0; j < 2; j++) {
    for (const d of [-1, 1])
      beam(arrow, emerald, [d * 0.326, j * 0.35, 0], [0, 0.237 + j * 0.35, 0], 0.131, 0.084)
  }
  glow(arrow, 0, 0.22, 0.03, 1.33, '#35ff41', 0.52)
  batch(arrow)
  batch(g)
  return arrow
}
function gear(p: T.Group, x: number, y: number, z: number, r: number) {
  const g = group(p, x, y, z)
  ring(g, brass, 0, 0, 0, r * 0.78, r * 0.14, false, 16)
  cyl(g, brass, 0, 0, 0, r * 0.252, 0.18, 12, 'z')
  cyl(g, dark, 0, 0, 0.11, r * 0.155, 0.11, 8, 'z')
  for (let j = 0; j < 12; j++) {
    const a = (tau * j) / 12
    box(
      g,
      copper,
      Math.cos(a) * r * 0.929,
      Math.sin(a) * r * 0.929,
      0,
      0.254 * r,
      0.264 * r,
      0.187,
    ).rotation.z = a
    if (j % 2 === 0)
      box(
        g,
        brass,
        Math.cos(a) * r * 0.39,
        Math.sin(a) * r * 0.39,
        0,
        0.631 * r,
        0.15 * r,
        0.119,
      ).rotation.z = a
  }
  return batch(g)
}
const sideRock = stone.clone()
sideRock.bumpScale = 0.092
function shale(g: T.Group, x: number, y: number, z: number, w: number, h: number, d: number) {
  const o = box(g, sideRock, x, y, z, w, h, d, 0.057)
  o.geometry = tint(o.geometry.clone(), new T.Color(rocky()).multiplyScalar(1.36))
}
const stoneTones = ['#6e819b', '#798598', '#738297', '#8390a4', '#64718b', '#8791a1', '#636d85']
function chamber(g: T.Group, i: number) {
  box(g, '#30364c', 0, 1.43, -2.757, 15.8, 2.99, 0.55)
  for (let row = 0; row < 5; row++) {
    let x = -7.552
    while (x < 7.42) {
      const w = Math.min(7.58 - x, 1.22 + rand() * 0.57 - (x === -7.552 && row % 2 ? 0.71 : 0))
      const o = box(
        g,
        stone,
        x + w * 0.5,
        0.297 + row * 0.586,
        -2.436 + rand() * 0.061,
        w - 0.014,
        0.574,
        0.361,
        0.056,
      )
      const tintColor = new T.Color(pick(stoneTones)).multiplyScalar([0.58, 0.96, 1, 0.93, 0.62][row])
      o.geometry = tint(o.geometry.clone(), tintColor)
      x += w
    }
  }
  // Layered overburden, back and side faces.
  box(g, soil, 0, 1.453, -2.995, 16.04, 3.35, 0.35)
  box(g, soil, 0, -0.263, 0, 16.13, 0.552, 6.076, 0.06)
  box(g, walnut, 0, -0.181, 3.101, 15.91, 0.341, 0.221, 0.052)
  box(g, iron, 0, -0.026, 3.154, 15.98, 0.099, 0.224, 0.031)
  box(g, '#514257', 0, 0.005, 0, 15.808, 0.053, 5.996)
  for (let j = 0; j < 20; j++) {
    box(g, walnut, -7.415 + j * 0.778, 0.016, 1.126, 0.768, 0.087, 3.614)
  }
  for (const d of [-1, 1]) {
    box(g, soil, 7.776 * d, 1.453, 0, 0.62, 3.086, 6.03, 0.052)
    // Broken edges expose the seams of sediment between the rock shelves.
    for (let k = 0; k < 4; k++) {
      let z = -3.045
      while (z < 2.881) {
        const w = Math.min(3.07 - z, 0.74 + rand() * 1.413)
        shale(g, d * 8.048, 0.034 + k * 0.837, z + w / 2, 0.154 + rand() * 0.23, 0.742 + rand() * 0.156, w)
        z += w
      }
    }
    for (let j = 0; j < 7; j++) {
      shale(
        g,
        d * 7.787,
        0.095 + j * 0.473,
        3.063,
        0.73 + rand() * 0.085,
        0.451 + rand() * 0.086,
        0.195 + rand() * 0.19,
      )
    }
    for (let j = 0; j < 12; j++) {
      const y = rand() * 2.949,
        z = rand() * 5.69 - 2.816,
        r = 0.051 + rand() * 0.136
      const rock = ball(
        g,
        j % 5 === 1 ? brass : rocky(),
        d * 8.202,
        y,
        z,
        r * 0.53,
        r * 0.766,
        r * 1.414,
        true,
      )
      rock.rotation.x = rand() - 0.5
    }
    box(g, walnut, d * 8.22, 2.82, 0, 0.183, 0.211, 6.195, 0.022)
    for (const z of [-2.616, 2.616]) {
      beam(g, walnut, [d * 8.199, -0.5, z], [d * 8.199, 2.787, z], 0.191, 0.194)
      box(g, iron, d * 8.264, 2.808, z, 0.233, 0.39, 0.372, 0.035)
      cyl(g, brass, d * 8.391, 2.81, z, 0.076, 0.038, 8, 'x')
    }
    cyl(g, copper, d * 6.52, 1.316, -3.309, 0.173, 3.331, 12)
    for (const y of [0.17, 2.47]) cyl(g, brass, d * 6.52, y, -3.309, 0.226, 0.15, 12)
    beam(g, walnut, [d * 7.45, -0.365, -3.214], [d * 7.45, 3.012, -3.214], 0.336, 0.331)
    beam(g, lumber, [d * 7.45, 0.155, -3.214], [d * 5.13, 2.808, -3.214], 0.242, 0.221)
    const crystal = group(g, 8.24 * d, 0.48, -0.48 + (i % 3) * 0.687)
    box(crystal, soil, 0, 0, 0, 0.9, 0.459, 1.57, 0.097)
    for (let j = -1; j <= 1; j++) {
      const gem = group(crystal, d * 0.231, 0.251, j * 0.354)
      gem.rotation.z = -d * 0.411
      gem.rotation.x = j * 0.452
      const size = !j ? 0.56 : 0.33
      cyl(gem, light(floors[i].color, 0.798), 0, size * 0.5, 0, 0.159, size, 5)
      mesh(gem, new T.ConeGeometry(0.159, 0.24, 5), light(floors[i].color, 1.19), 0, size + 0.12, 0)
    }
    glow(crystal, d * 0.36, 0.417, 0, 1.82, floors[i].color, 0.32)
    const x = d === 1 ? 7.112 : -5.799
    for (const z of [-1.51, 1.874]) {
      beam(g, lumber, [x, -0.126, z], [x, 2.989, z], 0.455, 0.497, 0.042)
      for (const y of [0.26, 2.565]) {
        box(g, iron, x, y, z, 0.524, 0.293, 0.554, 0.045)
        cyl(g, brass, x, y, z + 0.275, 0.084, 0.077, 8, 'z')
      }
      beam(g, walnut, [x, 1.764, z], [x - d * 1.16, 2.91, z], 0.233, 0.296)
    }
    beam(g, walnut, [x, 2.706, -2.48], [x, 2.706, 2.21], 0.324, 0.292)
    for (const y of [-0.159]) {
      box(g, iron, x, y, 3.238, 0.39, 0.433, 0.146, 0.027)
      cyl(g, brass, x, y, 3.319, 0.081, 0.052, 8, 'z')
    }
    cyl(g, copper, d * 7.34, 1.46, -1.49, 0.134, 3.175, 10)
    beam(g, walnut, [x, 0.18, -1.537], [x, 2.736, 1.877], 0.215, 0.216)
    beam(g, walnut, [x, 0.18, 1.877], [x, 2.736, -1.537], 0.215, 0.216)
  }
  box(g, walnut, 0, 2.817, -3.236, 15.851, 0.263, 0.281, 0.032)
  box(g, walnut, 0.577, 2.817, 1.853, 13.442, 0.247, 0.542, 0.052)
  box(g, lumber, 0, 2.808, -1.894, 14.872, 0.251, 0.486, 0.035)
  for (const x of [-3.91, 0.481, 4.781]) {
    beam(g, walnut, [x, 0, -1.93], [x, 2.903, -1.93], 0.296, 0.28)
    beam(g, lumber, [x, 2.74, -2.37], [x, 2.74, 2.35], 0.241, 0.26)
  }
  for (const x of [-3.18, 1.674]) {
    box(g, iron, x, 2.695, 1.811, 0.152, 0.36, 0.45)
    lantern(g, x, 2.117, 1.902, 0.915)
    const wash = new T.MeshBasicMaterial({
      map: halo,
      transparent: true,
      depthWrite: false,
      color: '#ff9335',
      blending: T.AdditiveBlending,
      opacity: 0.45,
    })
    plane(g, wash, x, 1.733, -1.702, 5.322, 3.64)
  }
  for (const y of [0.46, 2.43]) {
    cyl(g, copper, 0.16, y, -1.618, 0.113, 13.795, 10, 'x')
    for (let j = 0; j < 8; j++) cyl(g, brass, -6 + j * 1.735, y, -1.618, 0.164, 0.161, 10, 'x')
  }
  pipe(
    g,
    copper,
    [
      [-6, 2.306, -1.416],
      [-3.92, 2.306, -1.416],
      [-3.649, 2.18, -1.416],
      [-3.616, 0.56, -1.416],
      [-3.34, 0.159, -1.416],
      [-1, 0.17, -1.416],
    ],
    0.076,
  )
  for (const x of [-2.1, 2.83]) {
    box(g, dark, x, 1.415, -2.076, 1.04, 0.811, 0.196, 0.06)
    for (let j = 0; j < 5; j++) box(g, iron, x, 1.117 + j * 0.141, -1.968, 0.911, 0.047, 0.087)
  }
  batch(g)
}

function rocky() {
  return pick(['#5b3532', '#744438', '#794135', '#452c35', '#4a3441', '#8e5337', '#643d38'])
}
function board(p: T.Group, i: number) {
  const g = group(p, -0.818, 2.074, 1.46)
  box(g, dark, 0, 0, 0, 3.313, 0.787, 0.169, 0.078, 2)
  box(g, brass, 0, 0, 0.069, 3.263, 0.741, 0.106, 0.051)
  for (const x of [-1.292, 1.292]) cyl(g, brass, x, 0.513, 0, 0.043, 0.411, 8)
  const img = paint(768, 160, () => {})
  const tex = map(img)
  plane(g, printed(tex, 1.152), 0, 0, 0.128, 3.154, 0.646)
  function update(l: number) {
    const c = img.getContext('2d')!
    c.fillStyle = grad(c, 0, 0, 0, 160, '#293652', '#0d1426')
    c.fillRect(0, 0, 768, 160)
    c.drawImage(coinImages[i], 21, 16, 128, 128)
    c.fillStyle = 'white'
    c.font = '900 92px Nunito, sans-serif'
    c.textAlign = 'left'
    c.fillText(floors[i].id, 169, 113)
    c.fillStyle = '#51607a'
    c.fillRect(451, 24, 5, 112)
    c.fillStyle = l ? '#ffca42' : '#a6b5d9'
    c.font = '900 77px Nunito, sans-serif'
    c.textAlign = 'center'
    c.fillText(l ? 'LV. ' + l : 'LOCK', 604, 109)
    tex.needsUpdate = true
  }
  return update
}
export function buildFloor(parent: T.Scene, i: number) {
  const g = group(parent, 0, floorY(i))
  chamber(group(g), i)
  const arrow = shaft(g)
  const gears = [
    gear(g, -2.486, 1.367, -0.903, 0.773),
    gear(g, -1.426, 0.981, -0.878, 0.391),
    gear(g, 1.814, 1.485, -0.922, 0.669),
  ]
  const active = group(g)
  const updateSign = board(g, i)
  track(active, 3.732)
  const worker = rig(active, i)
  const stand = group(active, -4.546, 0.05, 1.293)
  cyl(stand, dark, 0, 0.104, 0, 0.851, 0.197, 12)
  cyl(stand, iron, 0, 0.247, 0, 0.737, 0.102, 12)
  shadow(stand, 0, 0.026, 0, 2.63, 2.12)
  const band = ring(stand, brass, 0, 0.252, 0, 0.731, 0.048, true)
  const pool = managers.map(() => null as null | ReturnType<typeof manager>)
  let actor: ReturnType<typeof manager> | null = null
  const aura = glow(stand, 0, 0.67, 0, 1.93, '#00f6ff', 0.4)
  const plus = group(stand, 0, 1.034, 0)
  for (const d of [0, 1])
    box(plus, light('#a5ceeb', 0.84), 0, 0, 0, d ? 0.57 : 0.158, d ? 0.157 : 0.578, 0.108, 0.034)
  const gate = group(g)
  for (let j = 0; j < 16; j++) box(gate, iron, -5.052 + j * 0.766, 1.422, 0.526, 0.158, 2.868, 0.138)
  for (const y of [0.56, 2.247]) box(gate, dark, 0.674, y, 0.572, 12.731, 0.226, 0.211)
  ring(gate, gold, -0.767, 1.231, 1.028, 0.301, 0.104)
  box(gate, brass, -0.767, 0.955, 1.078, 0.945, 0.712, 0.33, 0.071)
  cyl(gate, dark, -0.767, 0.966, 1.253, 0.098, 0.057, 12, 'z')
  batch(gate)
  let level = -1,
    flash = 0
  const pulse = glow(g, 3.645, 1.361, 2.035, 4, '#fdf983', 0)
  function set(l: number, m: number) {
    if (level !== -1 && level !== l) flash = 1
    level = l
    active.visible = !!l
    gate.visible = !l
    updateSign(l)
    worker.setLevel(l)
    if (actor) actor.g.visible = false
    actor = null
    if (m !== -1) {
      actor = pool[m] ??= manager(stand, m)
      actor.g.visible = true
      actor.g.scale.setScalar(m === 2 ? 0.835 : 0.988)
      actor.g.rotation.y = 0.32
    }
    const color = m === -1 ? '#a5ceeb' : managers[m].color
    band.material = light(color, m === -1 ? 0.63 : 2.52)
    aura.material.color.set(color)
    aura.visible = !!actor
    plus.visible = !actor
  }
  function tick(t: number, dt: number) {
    const p = t + i * 0.772
    arrow.position.y = 1.687 + 0.38 * ((t * 1.47 + i * 0.23) % 1)
    gears.forEach((gear, j) => (gear.rotation.z = p * (j === 1 ? -0.655 : 0.335)))
    if (!level) return
    pulse.material.opacity = flash * 0.65
    flash = Math.max(0, flash - dt * 2.34)
    worker.tick(p)
    plus.position.y = 1.057 + Math.sin(p * 2) * 0.084
    if (actor) {
      actor.g.position.y = 0.287 + Math.abs(Math.sin(p * 2.6)) * 0.074
      actor.head.rotation.y = 0.321 * Math.sin(1.72 * p)
      actor.head.rotation.z = 0.102 * Math.sin(3.5 * p)
      actor.body.rotation.z = 0.037 * Math.sin(3.5 * p)
    }
  }
  return { g, set, tick }
}
export function buildBase(scene: T.Scene) {
  const back = group(scene, 0, -12.363, -3.77)
  back.rotation.y = Math.PI
  cyl(back, gold, 0, 0, 0, 3.665, 0.56, 48, 'z')
  const emblem = mesh(back, new T.CircleGeometry(3.57, 56), printed(coinMaps[7]), 0, 0, 0.294)
  emblem.castShadow = false
  const g = group(scene, 0, floorY(7) - 0.49)
  for (let j = 0; j < 19; j++)
    for (let k = 0; k < 6; k++) {
      const high = (1.2 + rand() * 1.69) * (1 - Math.abs(j - 9) / 17)
      box(g, rocky(), (j - 9) * 0.845, -high * 0.414, k - 0.25 * 10, 0.887, high, 1.044, 0.141)
      if (rand() < 0.36) ball(g, rocky(), (j - 9) * 0.835, -high * 0.769, k - 2.5, 0.71, 0.761, 0.72, true)
    }
  batch(g)
}
