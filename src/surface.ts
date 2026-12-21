import * as T from 'three'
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
  lumber,
  mesh,
  metal,
  pipe,
  ring,
  shadow,
  soil,
  tau,
  turf,
  walnut,
} from './shapes'
import { pick, rand } from './data'

export function lantern(p: T.Object3D, x: number, y: number, z: number, s = 1) {
  const g = group(p, x, y, z)
  g.scale.setScalar(s)
  cyl(g, dark, 0, 0.39, 0, 0.039, 0.32)
  cyl(g, brass, 0, 0.235, 0, 0.185, 0.11, 8)
  cyl(g, dark, 0, -0.245, 0, 0.2, 0.095, 8)
  cyl(g, light('#ffae23', 3.6), 0, 0, 0, 0.168, 0.46, 8)
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, dark, a * 0.121, 0, b * 0.121, 0.028, 0.44, 0.028)
  glow(g, 0, 0, 0.16, 2.1, '#ff7c12', 0.78)
}
function piggy(p: T.Group) {
  const g = group(p, 4.36, 0, 0.44)
  const pivot = group(g)
  pivot.rotation.y = 1.13
  const pink = metal('#ff72a2', 0.04, 0.24),
    blush = metal('#fa3f78', 0.05, 0.27),
    pale = metal('#ff95b5', 0.02, 0.23)
  const black = metal('#250f27', 0.1, 0.18)
  box(pivot, pink, 0, 1.62, 0, 2.78, 2.46, 3.65, 1.02, 6)
  for (const d of [-1, 1]) {
    for (const b of [-1, 1]) {
      box(pivot, blush, d * 0.79, 0.37, b * 1.05, 0.55, 0.68, 0.6, 0.19, 3)
      box(pivot, '#9e365a', d * 0.79, 0.125, b * 1.05, 0.56, 0.23, 0.61, 0.1, 2)
    }
    const ear = group(pivot, d * 0.93, 2.65, 1.06)
    ear.rotation.z = -d * 0.32
    ear.rotation.x = -0.19
    box(ear, pink, 0, 0, 0, 0.73, 0.88, 0.42, 0.18, 4)
    box(ear, blush, 0, 0.015, 0.164, 0.48, 0.59, 0.17, 0.08, 3)
    ball(pivot, black, d * 0.762, 1.92, 1.774, 0.143, 0.197, 0.095)
    ball(pivot, light('#ffffff'), d * 0.762 + 0.032, 1.99, 1.859, 0.041)
    const cheek = ball(pivot, blush, d * 0.965, 1.55, 1.685, 0.225, 0.102, 0.035)
    cheek.rotation.y = d * 0.61
  }
  box(pivot, blush, 0, 1.465, 1.876, 1.15, 0.8, 0.42, 0.207, 5)
  box(pivot, pale, 0, 1.5, 1.967, 1.14, 0.79, 0.39, 0.19, 5)
  for (const d of [-1, 1]) box(pivot, '#8b234a', d * 0.222, 1.51, 2.163, 0.195, 0.33, 0.045, 0.022, 3)
  pipe(
    pivot,
    '#6c1d40',
    [
      [-0.19, 1.012, 1.82],
      [0, 0.952, 1.812],
      [0.19, 1.012, 1.82],
    ],
    0.033,
  )
  box(pivot, blush, 0, 2.845, 0, 0.43, 0.07, 1.4, 0.034)
  box(pivot, '#451634', 0, 2.876, 0, 0.317, 0.05, 1.27, 0.024)
  const tail = [
    [-0.58, 1.45, -1.65],
    [-0.99, 1.47, -1.97],
  ]
  for (let i = 0; i < 26; i++) {
    const r = 0.32 - i * 0.004,
      a = i * 0.303
    tail.push([
      -1.19 - r * 0.75 * Math.sin(a),
      1.822 - r * Math.cos(a),
      -2.163 - r * 0.664 * Math.sin(a) - i * 0.01,
    ])
  }
  pipe(pivot, pink, tail, 0.082)
  batch(pivot)
  shadow(g, 0, 0.06, 0, 5.2, 3.65)
  return pivot
}
function barrel(p: T.Group, x: number, z: number, s = 1) {
  const g = group(p, x, 0, z)
  g.scale.setScalar(s)
  const geo = new T.LatheGeometry(
    [new T.Vector2(0.42, 0), new T.Vector2(0.5, 0.53), new T.Vector2(0.425, 1.12)],
    14,
  )
  mesh(g, geo, lumber)
  for (let j = 0; j < 14; j++) {
    const a = (j * tau) / 14,
      b = Math.sin(a),
      c = Math.cos(a)
    for (const i of [0, 1])
      beam(g, walnut, [b * 0.425, 1.11 * i, c * 0.425], [b * 0.504, 0.53, c * 0.504], 0.025, 0.02, 0)
  }
  cyl(g, walnut, 0, 1.1, 0, 0.43, 0.045, 14)
  for (const y of [0.15, 0.94]) cyl(g, iron, 0, y, 0, 0.469, 0.111, 14)
  ring(g, brass, 0, 1.12, 0, 0.423, 0.029, true, 14)
  shadow(g, 0, 0.055, 0, 1.9, 1.8)
}
function entrance(p: T.Group) {
  const g = group(p, -3.34, 0, -0.93)
  box(g, walnut, 0, 1.13, -0.49, 3.31, 2.3, 1.96, 0.08)
  box(g, '#23172c', 0, 1.08, 0.51, 2.59, 2.15, 0.12, 0.05)
  for (const side of [-1, 1]) {
    beam(g, iron, [side * 0.5, 0.07, 0.4], [side * 0.69, 0.07, 2.68], 0.1, 0.095)
    box(g, lumber, side * 1.43, 1.19, 0.85, 0.41, 2.42, 0.61, 0.055)
    box(g, iron, side * 1.43, 0.26, 0.85, 0.47, 0.55, 0.67, 0.05)
    for (const y of [0.31, 2.23]) cyl(g, brass, side * 1.43, y, 1.21, 0.09, 0.095, 8, 'z')
    beam(g, walnut, [side * 1.43, 1.38, 0.874], [side * 0.68, 2.19, 0.874], 0.24, 0.37)
    lantern(g, side * 1.22, 1.59, 1.39, 0.93)
    const roof = group(g, 0, 3.39, 0)
    roof.rotation.z = -side * 0.49
    box(roof, walnut, side * 1.23, 0, 0, 2.58, 0.27, 3.04, 0.045)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        const tile = box(
          roof,
          pick(['#e85121', '#cb3519', '#fe6628', '#e54a17']),
          side * (0.32 + j * 0.593),
          0.2,
          -1.23 + i * 0.615,
          0.74,
          0.18,
          0.59,
          0.049,
        )
        tile.rotation.z = side * 0.11
      }
    box(roof, lumber, side * 1.22, 0.014, 1.54, 2.59, 0.25, 0.19, 0.035)
  }
  for (let i = 0; i < 5; i++) box(g, walnut, 0, 0.04, 0.9 + i * 0.44, 1.75, 0.09, 0.19)
  for (let j = 0; j < 4; j++) box(g, walnut, 0, 2.49 + j * 0.232, 0.86, 3 - j * 0.67, 0.224, 0.26)
  box(g, lumber, 0, 2.245, 0.96, 3.56, 0.36, 0.59, 0.045)
  box(g, '#ff7226', 0, 3.58, 0, 0.36, 0.29, 3.25, 0.087)
  cyl(g, gold, 0, 2.69, 1.6, 0.59, 0.19, 24, 'z')
  cyl(g, '#432232', 0, 2.69, 1.705, 0.495, 0.04, 24, 'z')
  for (const d of [-1, 1]) {
    const tool = group(g, 0, 2.69, 1.755 + d * 0.015)
    tool.rotation.z = d * 0.77
    box(tool, '#ffbe45', 0, -0.02, 0, 0.091, 0.81, 0.04)
    box(tool, light('#fff099', 1), 0, 0.29, 0, 0.49, 0.1, 0.042, 0.02)
  }
  shadow(g, 0, 0.042, 0.55, 5, 4)
}
function tree(p: T.Object3D, x: number, z: number, s: number) {
  const g = group(p, x, 0, z)
  g.scale.setScalar(s)
  cyl(g, walnut, 0, 0.98, 0, 0.253, 2.04, 8)
  for (const d of [-1, 1]) beam(g, lumber, [0, 1.13, 0], [d * 0.73, 2.31, 0.08], 0.26, 0.25)
  const top = group(g, 0, 1.52, 0)
  // Overlapping, faceted clusters with brighter sunlit tips.
  for (let j = 0; j < 3; j++) {
    const r = 1.13 - j * 0.29
    for (let k = 0; k < 6 - j; k++) {
      const a = (k * tau) / (6 - j) + j
      const leaf = ball(
        top,
        pick(
          [
            ['#239447', '#58b428', '#399d23'],
            ['#61c927', '#95d621', '#7ac617'],
            ['#b6e823', '#94d622', '#bde921'],
          ][j],
        ),
        Math.cos(a) * r * 0.7,
        0.6 + j * 0.76 + rand() * 0.3,
        Math.sin(a) * r * 0.65,
        r * 0.89,
        0.84,
        r * 0.87,
        true,
      )
      leaf.rotation.set(rand() * 0.48, rand() * 3, rand() * 0.3)
    }
  }
  ball(top, '#b3e530', 0.08, 2.38, 0.02, 0.76, 0.74, 0.77, true)
  batch(top)
  shadow(g, 0, 0.035, 0, 4.6, 4.1)
  return top
}
export function buildSurface(scene: T.Scene) {
  const ground = group(scene)
  box(ground, soil, 0, -0.425, 0, 16.16, 0.65, 6.02, 0.08)
  box(ground, turf, 0, -0.135, 0, 16.39, 0.33, 6.24, 0.103)
  for (let j = 0; j < 34; j++) {
    const h = 0.12 + rand() * 0.18
    box(
      ground,
      pick(['#75bd17', '#9fdb32', '#64b731', '#a8da26']),
      -7.99 + j * 0.484,
      -h * 0.51,
      3.087,
      0.5,
      h,
      0.132,
      0.038,
    )
  }
  for (const d of [-1, 1])
    for (let j = 0; j < 12; j++) {
      const h = 0.15 + rand() * 0.32
      box(ground, '#69b926', d * 8.155, -h * 0.5, -2.78 + j * 0.485, 0.18, h, 0.51, 0.03)
    }
  for (let j = 0; j < 8; j++) {
    const x = -6.9 + j * 1.98
    ball(ground, turf, x, -0.18, -2.1, 1.86, 0.53 + rand() * 0.54, 1.24, true)
  }
  // Fencing with iron pin heads
  for (let j = 0; j < 13; j++) {
    const x = -7.63 + j * 1.26
    box(ground, lumber, x, 0.59, -1.71, 0.21, 1.18, 0.21, 0.024)
    for (const y of [0.41, 0.93]) {
      cyl(ground, iron, x, y, -1.566, 0.045, 0.081, 8, 'z')
      if (j !== 12) box(ground, lumber, x + 0.63, y, -1.81, 1.28, 0.19, 0.12, 0.02)
    }
  }
  entrance(ground)
  barrel(ground, -5.65, 0.48, 0.95)
  barrel(ground, -1.16, 0.58, 1.09)
  barrel(ground, -0.39, 1.1, 0.77)
  barrel(ground, 7.08, 0.99, 0.86)
  for (let j = 0; j < 112; j++) {
    let x = (rand() - 0.5) * 15.85,
      z = (rand() - 0.5) * 5.94
    if (z > -1.45 && Math.abs(x) < 5.8 && z < 2.75) continue
    const size = 0.06 + rand() * 0.12
    if (rand() < 0.23) {
      ball(ground, pick(['#9ba2be', '#707582', '#ccc3a5']), x, 0.09, z, size * 1.64, size * 1.35, size, true)
    } else
      for (let k = -1; k <= 1; k++)
        box(
          ground,
          pick(['#6ead15', '#599921', '#caf22f']),
          x + k * 0.08,
          size * 0.6,
          z,
          0.059,
          size * 1.72,
          0.058,
        ).rotation.z = -k * 0.31
  }
  for (const [x, z] of [
    [-7.4, 0.34],
    [-6.87, -0.36],
    [-7.6, 1.75],
    [-1.05, 1.68],
    [0.8, 0.78],
    [1.3, 0.33],
    [6.93, 1.79],
    [7.39, 0.2],
    [7.69, -0.18],
    [2.66, 2.6],
    [5.42, 2.62],
    [6.1, 2.51],
  ]) {
    for (let j = 0; j < 3; j++) {
      const b = group(ground, x + rand() * 0.53, 0, z + rand() * 0.38)
      const h = 0.21 + rand() * 0.18
      box(b, '#378f2d', 0, h / 2, 0, 0.047, h, 0.047)
      const col = pick(['#fffbed', '#ff5936', '#ffcb19'])
      for (const t of [-1, 1]) {
        box(b, col, t * 0.073, h, 0, 0.09, 0.09, 0.08)
        box(b, col, 0, h + t * 0.073, 0, 0.09, 0.09, 0.08)
      }
      box(b, '#ffa900', 0, h, 0.04, 0.081, 0.081, 0.085)
    }
  }
  for (const [x, z] of [
    [-7.7, -0.75],
    [-6.25, -1.58],
    [-0.5, -1.81],
    [1, -1.34],
    [7.52, -1],
    [6.65, -0.76],
  ]) {
    for (let j = 0; j < 7; j++)
      ball(
        ground,
        pick(['#428b23', '#90d923', '#70b91f', '#3baf39']),
        x + rand() - 0.5,
        0.18 + rand() * 0.28,
        z + rand() - 0.5,
        0.49,
        0.53,
        0.51,
        true,
      )
  }
  for (const [x, z, n] of [
    [2.4, 1.46, 5],
    [2.01, 1.78, 3],
    [6.17, 2, 5],
    [5.74, 2.09, 2],
    [3.16, 2, 2],
  ]) {
    for (let j = 0; j < n; j++) {
      cyl(ground, gold, x, j * 0.098 + 0.108, z, 0.24, 0.095, 24)
      cyl(ground, brass, x, j * 0.098 + 0.07, z, 0.246, 0.027, 24)
    }
  }
  for (const d of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const z = rand() * 5.59 - 2.795,
        n = 2 + Math.floor(rand() * 5)
      for (let k = 0; k < n; k++) {
        ball(
          ground,
          k === n - 1 ? '#71bc1d' : '#4d991c',
          8.314 * d,
          0.03 - k * 0.229,
          z + Math.sin(k * 1.5 + j) * 0.14,
          0.152,
          0.224,
          0.173,
          true,
        )
      }
    }
  batch(ground)
  const trees = [
    [-6.91, -1.6, 0.933],
    [-5.15, -2.34, 0.79],
    [0.26, -2.05, 0.92],
    [1.66, -2.36, 0.67],
    [6.9, -1.93, 1.04],
    [5.43, -2.3, 0.68],
  ].map(([x, z, s]) => tree(scene, x, z, s))
  const pig = piggy(group(scene))
  return { pig, trees }
}
