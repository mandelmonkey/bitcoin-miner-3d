import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { glowMap, grassMap, rockMap, soilMap, timberMap } from './textures'

type Parent = T.Object3D
type Paint = string | T.Material
export const tau = Math.PI * 2
export const colors = new Map<string, T.MeshStandardMaterial>()
export const basicColors = new Map<string, T.MeshBasicMaterial>()
export function matte(col: string) {
  if (!colors.has(col)) colors.set(col, new T.MeshStandardMaterial({ color: col, roughness: 0.72 }))
  return colors.get(col)!
}
export const metal = (color: string, metalness = 0.58, roughness = 0.31) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
export function light(color: string, power = 1.5) {
  const id = color + power
  if (!basicColors.has(id))
    basicColors.set(id, new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power) }))
  return basicColors.get(id)!
}
export const printed = (map: T.Texture, power = 1) =>
  new T.MeshBasicMaterial({ map, color: new T.Color().multiplyScalar(power) })
export const lumber = new T.MeshStandardMaterial({ map: timberMap, bumpMap: timberMap, bumpScale: 0.045 })
export const walnut = lumber.clone()
walnut.color.set('#ad7863')
export const stone = new T.MeshStandardMaterial({
  map: rockMap,
  bumpMap: rockMap,
  bumpScale: 0.045,
  vertexColors: true,
})
export const soil = new T.MeshStandardMaterial({ map: soilMap, bumpMap: soilMap, bumpScale: 0.09 })
export const turf = new T.MeshStandardMaterial({ map: grassMap, bumpMap: grassMap, bumpScale: 0.035 })
export const gold = metal('#ffb528', 0.63, 0.25),
  brass = metal('#e69133'),
  iron = metal('#40506a'),
  dark = metal('#222435', 0.42),
  copper = metal('#e67d3c', 0.58, 0.28),
  silver = metal('#c6d9ed')
export function group(p: Parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  p.add(g)
  return g
}
export function mesh(p: Parent, geo: T.BufferGeometry, m: Paint, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, typeof m === 'string' ? matte(m) : m)
  o.position.set(x, y, z)
  o.castShadow = !(o.material instanceof T.MeshBasicMaterial || o.material.transparent)
  o.receiveShadow = true
  p.add(o)
  return o
}
const cube = new T.BoxGeometry()
const rounded = new Map<string, T.BufferGeometry>()
export function box(
  p: Parent,
  m: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
  segments = 1,
) {
  if (!r) {
    const o = mesh(p, cube, m, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  const key = [w, h, d, r, segments].join(':')
  if (!rounded.has(key)) rounded.set(key, new RoundedBoxGeometry(w, h, d, segments, r))
  return mesh(p, rounded.get(key)!, m, x, y, z)
}
const quad = new T.PlaneGeometry()
export function plane(p: Parent, m: Paint, x: number, y: number, z: number, w: number, h: number) {
  const o = mesh(p, quad, m, x, y, z)
  o.scale.set(w, h, 1)
  o.castShadow = false
  return o
}
export function beam(p: Parent, m: Paint, a: number[], b: number[], thick: number, depth = thick, r = 0.025) {
  const delta = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const o = box(
    p,
    m,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    delta.length(),
    thick,
    depth,
    r,
  )
  o.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), delta.normalize())
  return o
}
const cylinders = new Map<number, T.CylinderGeometry>()
export function cyl(
  p: Parent,
  m: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  n = 16,
  axis = 'y',
) {
  if (!cylinders.has(n)) cylinders.set(n, new T.CylinderGeometry(1, 1, 1, n))
  const o = mesh(p, cylinders.get(n)!, m, x, y, z)
  o.scale.set(r, h, r)
  if (axis === 'x') o.rotation.z = Math.PI / 2
  if (axis === 'z') o.rotation.x = Math.PI / 2
  return o
}
const ballGeo = new T.SphereGeometry(1, 24, 16)
const rock = new T.DodecahedronGeometry(1, 0)
export function ball(
  p: Parent,
  m: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  h = r,
  d = r,
  low = false,
) {
  const o = mesh(p, low ? rock : ballGeo, m, x, y, z)
  o.scale.set(r, h, d)
  return o
}
export function ring(
  p: Parent,
  m: Paint,
  x: number,
  y: number,
  z: number,
  r: number,
  t: number,
  flat = false,
  n = 24,
) {
  const o = mesh(p, new T.TorusGeometry(r, t, 6, n), m, x, y, z)
  if (flat) o.rotation.x = Math.PI / 2
  return o
}
export function pipe(p: Parent, m: Paint, pts: number[][], r: number) {
  const curve = new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a)))
  return mesh(p, new T.TubeGeometry(curve, pts.length * 4, r, 8, false), m)
}
const ao = new T.MeshBasicMaterial({
  map: glowMap,
  transparent: true,
  depthWrite: false,
  color: '#190b23',
  opacity: 0.8,
})
export function shadow(p: Parent, x: number, y: number, z: number, w: number, d: number) {
  const o = plane(p, ao, x, y, z, w, d)
  o.rotation.x = -Math.PI / 2
  o.renderOrder = 1
  return o
}
export function glow(
  p: Parent,
  x: number,
  y: number,
  z: number,
  size: number,
  color: string,
  opacity = 0.55,
) {
  const m = new T.SpriteMaterial({
    map: glowMap,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    color,
    opacity,
  })
  const o = new T.Sprite(m)
  o.scale.setScalar(size)
  o.position.set(x, y, z)
  p.add(o)
  return o
}
const vertexMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })
const vertexLight = new T.MeshBasicMaterial({ vertexColors: true })
export function tint(geo: T.BufferGeometry, color: T.Color) {
  const n = geo.attributes.position.count
  const t = new Float32Array(n * 3)
  for (let k = 0; k < n; k++) color.toArray(t, k * 3)
  geo.setAttribute('color', new T.BufferAttribute(t, 3))
  return geo
}
// Flatten rigid assemblies by material. Animated joints and lights stay separate.
export function batch(p: Parent) {
  const bins = new Map<T.Material, T.BufferGeometry[]>()
  p.updateWorldMatrix(true, true)
  const inv = p.matrixWorld.clone().invert()
  const remove: T.Mesh[] = []
  p.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || obj.material.transparent) return
    const g: T.BufferGeometry = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone()
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, obj.matrixWorld))
    let m = obj.material
    if (m instanceof T.MeshStandardMaterial && colors.get('#' + m.color.getHexString()) === m) {
      tint(g, m.color)
      m = vertexMat
    } else if (m instanceof T.MeshBasicMaterial && !m.map && !m.vertexColors) {
      tint(g, m.color)
      m = vertexLight
    }
    if (!bins.has(m)) bins.set(m, [])
    bins.get(m)!.push(g)
    remove.push(obj)
  })
  remove.forEach((o) => o.removeFromParent())
  bins.forEach((gs, m) => {
    const o = mesh(p, gs.length === 1 ? gs[0] : mergeGeometries(gs), m)
    o.geometry.computeBoundingSphere()
  })
  return p
}
export function release(p: Parent) {
  p.traverse((o) => {
    if (o instanceof T.Mesh) o.geometry.dispose()
  })
  p.clear()
}
