import * as T from 'three'
import { Game } from './game'
import { floorY, floors, rand, fmt } from './data'
import { rideY, shaftX, trackZ } from './mine'
import { batch, beam, box, cyl, dark, gold, group, light, mesh, metal, ring, silver, walnut } from './shapes'
import { coinMaps, map, paint } from './textures'

const face = new T.CircleGeometry(0.419, 48)
const milled = map(
  paint(512, 32, (c, w, h) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#9b8e84'
    for (let j = 0; j < w; j += 8) c.fillRect(j, 1, 3, h - 2)
  }),
)
const prototypes = coinMaps.map((m, i) => {
  const g = new T.Group()
  const rim = [0, 2, 7].includes(i) ? gold : metal(i === 3 ? '#d2ddff' : floors[i].color, 0.6, 0.27)
  const edge = rim.clone()
  edge.map = milled
  cyl(g, edge, 0, 0, 0, 0.451, 0.169, 40, 'z')
  const pigment = new T.MeshStandardMaterial({
    color: '#ffffff',
    map: m,
    emissiveMap: m,
    emissive: '#ffffff',
    emissiveIntensity: 0.45,
    bumpMap: m,
    bumpScale: 0.022,
    roughness: 0.4,
    metalness: 0.21,
  })
  for (const d of [-1, 1]) {
    ring(g, rim, 0, 0, d * 0.074, 0.425, 0.028, false, 40)
    const o = mesh(g, face, pigment, 0, 0, d * 0.091)
    if (d === -1) o.rotation.y = Math.PI
  }
  batch(g)
  return g
})
const twinkle = map(
  paint(64, 64, (c) => {
    c.fillStyle = 'white'
    c.translate(32, 32)
    c.beginPath()
    c.moveTo(0, -32)
    for (let j = 0; j < 4; j++) {
      c.quadraticCurveTo(3, -3, 32, 0)
      c.rotate(Math.PI / 2)
    }
    c.fill()
  }),
)
function particles(scene: T.Scene, count: number, ambient: boolean) {
  const geo = new T.BufferGeometry()
  const xyz = new Float32Array(count * 3),
    colors = new Float32Array(count * 3),
    sizes = new Float32Array(count)
  const vel = new Float32Array(count * 3),
    life = new Float32Array(count)
  let cursor = 0
  geo.setAttribute('position', new T.BufferAttribute(xyz, 3))
  geo.setAttribute('color', new T.BufferAttribute(colors, 3))
  geo.setAttribute('size', new T.BufferAttribute(sizes, 1))
  const mat = new T.ShaderMaterial({
    uniforms: { sprite: { value: twinkle }, unit: { value: 1 } },
    vertexShader: `attribute float size; attribute vec3 color; uniform float unit; varying vec3 vColor;
    void main(){vColor=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); gl_PointSize=max(1.,size*unit); if(size<=0.)gl_Position.x=3.;}`,
    fragmentShader: `uniform sampler2D sprite; varying vec3 vColor;
    void main(){gl_FragColor=vec4(vColor,texture2D(sprite,gl_PointCoord).a);}`,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const points = new T.Points(geo, mat)
  points.frustumCulled = false
  scene.add(points)
  if (ambient)
    for (let j = 0; j < count; j++) {
      xyz[3 * j] = (rand() - 0.5) * 45
      xyz[3 * j + 1] = rand() * 38 - 31
      xyz[3 * j + 2] = (rand() - 0.5) * 14
      colors.set([2.2, 1.15, 0.25], 3 * j)
    }
  return {
    emit(x: number, y: number, z: number, n: number, blue = false) {
      for (let j = 0; j < n; j++) {
        const a = cursor++ % count
        xyz.set([x, y, z], a * 3)
        vel.set([(rand() - 0.5) * 6, rand() * 5 + 0.8, (rand() - 0.5) * 4], a * 3)
        life[a] = 0.48 + rand() * 0.43
        colors.set(blue && j % 2 ? [0.05, 3, 5] : [4, 1 + rand(), 0.09], a * 3)
      }
      geo.attributes.color.needsUpdate = true
    },
    tick(t: number, dt: number, unit: number) {
      mat.uniforms.unit.value = unit
      for (let a = 0; a < count; a++) {
        if (ambient) {
          xyz[3 * a] += dt * Math.sin(t + a) * 0.16
          xyz[3 * a + 1] += dt * (0.07 + (a % 8) * 0.019)
          if (xyz[3 * a + 1] > 6.6) xyz[3 * a + 1] = -31
          sizes[a] = 0.108 + 0.078 * Math.sin(t * 1.7 + a * 4.7)
        } else if (life[a] > 0) {
          life[a] -= dt
          vel[a * 3 + 1] -= dt * 11
          for (let j = 0; j < 3; j++) xyz[3 * a + j] += vel[3 * a + j] * dt
          sizes[a] = Math.max(0, life[a]) * (0.22 + 0.22 * Math.sin(t * 9 + a))
        } else sizes[a] = 0
      }
      geo.attributes.position.needsUpdate = true
      geo.attributes.size.needsUpdate = true
    },
  }
}
function tool(scene: T.Scene) {
  const g = group(scene)
  box(g, walnut, 0, 0.91, 0, 0.195, 2.341, 0.196, 0.043)
  for (const d of [-1, 1]) {
    beam(g, silver, [0, 1.92, 0], [d * 0.721, 1.764, 0], 0.277, 0.29, 0.044)
    beam(g, silver, [d * 0.721, 1.764, 0], [d * 1.131, 1.402, 0], 0.184, 0.251, 0.032)
    box(g, gold, 0, d === 1 ? 1.94 : 0.413, 0, 0.314, 0.355, 0.34, 0.041)
  }
  for (let j = 0; j < 5; j++) box(g, dark, 0, -0.108 + 0.097 * j, 0, 0.242, 0.073, 0.236)
  return batch(g)
}
const horizontal = 4.73,
  surface = 1.612,
  arc = 0.891
const startX = 3.655,
  liftSpeed = 9.77,
  launchX = 1.277
export function buildFlow(scene: T.Scene, game: Game, pig: T.Group) {
  const dust = particles(scene, 320, true),
    burst = particles(scene, 760, false)
  const pickaxe = tool(scene)
  const wave = ring(scene, light('#ffb412', 3.18), 0, 0, 0, 1, 0.023, true, 56)
  const popups = document.querySelector<HTMLElement>('#popups')!
  const items: { g: T.Group; i: number; left: number }[] = []
  const pools = floors.map(() => [] as T.Group[])
  const next: number[] = []
  const duration = (i: number) => horizontal - floorY(i) / liftSpeed + surface + arc
  function coin(i: number, left: number) {
    const obj = pools[i].pop() || prototypes[i].clone()
    scene.add(obj)
    items.push({ g: obj, i, left })
  }
  function preload(i: number) {
    let left = 0.16 + i * 0.384
    while (left < duration(i)) {
      coin(i, left)
      left += 1.92
    }
    next[i] = left - duration(i)
  }
  for (let i = 0; i < game.open; i++) preload(i)
  const position = new T.Vector3(4.38, 2.93, 0.44)
  let lastPopup = -1
  function popup(value: number, cam: T.Camera) {
    if (game.time - lastPopup < 0.343) return
    lastPopup = game.time
    const el = document.createElement('b')
    el.textContent = '+' + fmt(value)
    const anchor = position.clone().project(cam)
    el.style.left = (anchor.x * 0.5 + 0.5) * 100 + '%'
    el.style.top = (-anchor.y * 0.5 + 0.5) * 100 + '%'
    popups.append(el)
    el.addEventListener('animationend', () => el.remove(), { once: true })
    setTimeout(() => el.remove(), 1400)
  }
  const sparks = Array.from({ length: 9 }, () => {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(3 * 20), 3))
    const obj = new T.Line(geo, new T.LineBasicMaterial({ color: new T.Color(0.3, 4, 5) }))
    obj.frustumCulled = false
    scene.add(obj)
    return obj
  })
  const fountain = Array.from({ length: 22 }, () => {
    const o = prototypes[7].clone()
    o.traverse((child) => (child.castShadow = false))
    scene.add(o)
    return o
  })
  let jump = 1,
    swing = -1,
    strikeTime = -1,
    zap = -1,
    elapsed = 0
  function tick(dt: number, unit: number, target: T.Vector3, cam: T.Camera) {
    const t = game.time,
      surge = game.surge > 0
    const step = dt * game.speed
    elapsed += step
    jump += dt
    for (let i = 0; i < game.open; i++) {
      if (next[i] === undefined) {
        // Slip new lines halfway between existing arrivals on the shared lift.
        const phase = next[0] + duration(0) + 0.192 + 0.384 * (i - 5)
        next[i] = T.MathUtils.euclideanModulo(phase - duration(i), 1.92)
        coin(i, duration(i) + next[i] - 1.92)
      }
      next[i] -= step
      if (next[i] <= 0) {
        next[i] += 1.92
        coin(i, duration(i))
        burst.emit(startX, floorY(i) + 0.91, trackZ, 4, surge)
      }
    }
    if (swing !== game.swing && game.swing) {
      strikeTime = t
      for (let i = 0; i < game.open; i++) {
        burst.emit(2.851, floorY(i) + 0.96, trackZ, 13, surge)
        if (items.length < 92) coin(i, duration(i) - 0.09)
      }
      pickaxe.position.set(target.x + 0.7, Math.min(0.5, target.y + 1.138), 3.976)
      wave.position.copy(pickaxe.position)
      wave.position.y -= 1
      burst.emit(wave.position.x, wave.position.y, 4.16, 35)
    }
    swing = game.swing
    const u = (t - strikeTime) / 0.556
    pickaxe.visible = wave.visible = u < 1
    if (u < 1) {
      pickaxe.rotation.z = 0.27 + Math.min(u * 6.7, 2.12) - Math.max(0, u - 0.38) * 0.796
      pickaxe.scale.setScalar(Math.min(1.15, (1 - u) * 4))
      wave.scale.setScalar(u * 5.302)
    }
    for (let j = items.length - 1; j >= 0; j--) {
      const a = items[j],
        g = a.g
      const l = (a.left -= step)
      if (l <= 0) {
        scene.remove(g)
        pools[a.i].push(g)
        items.splice(j, 1)
        popup(game.receive(a.i), cam)
        burst.emit(4.37, 3.02, 0.485, 13, surge)
        jump = 0
        continue
      }
      let scale = 1
      const y = floorY(a.i)
      const age = duration(a.i) - l
      if (age < horizontal) {
        g.position.set(T.MathUtils.lerp(startX, shaftX, age / horizontal), y + rideY, trackZ)
        scale = Math.min(1, age * 4)
      } else if (l > surface + arc) {
        g.position.set(shaftX, rideY - (l - surface - arc) * liftSpeed, trackZ)
      } else if (l > arc) {
        g.position.set(T.MathUtils.lerp(launchX, shaftX, (l - arc) / surface), rideY, trackZ)
      } else {
        const p = 1 - l / arc
        g.position.set(
          T.MathUtils.lerp(launchX, 4.36, 1 - (1 - p) ** 1.65),
          T.MathUtils.lerp(rideY, 2.91, p) + 2.01 * Math.sin(Math.PI * p),
          T.MathUtils.lerp(trackZ, 0.44, p),
        )
        scale = Math.min(1, (1 - p) * 4)
      }
      g.scale.setScalar(Math.max(0.001, scale))
      const spin = age * 1.279 + a.i * 1.17 + elapsed * 0.13
      g.rotation.y = 0.203 + spin - 0.356 * Math.sin(spin * 2)
      g.rotation.z = Math.sin(age * 3) * 0.19
    }
    const bounce = Math.sin(jump * 22) * Math.exp(-jump * 6.3)
    pig.scale.set(1 + bounce * 0.143, 1 - bounce * 0.164, 1 + bounce * 0.143)
    pig.position.y = Math.max(0, -bounce) * 0.536
    pig.rotation.z = bounce * 0.073
    const flash = surge && t - zap > 0.078
    if (flash) zap = t
    sparks.forEach((o, i) => {
      o.visible = surge
      if (!flash) return
      const a = o.geometry.attributes.position
      const y = i === 8 ? 0.851 : floorY(i) + 0.88
      const x = -7 + rand() * 8
      for (let j = 0; j < 20; j++)
        a.setXYZ(j, x + j * 0.291, y + rand() * 0.42 + Math.sin(j * 0.59) * 0.214, 2.9 + rand() * 0.333)
      a.needsUpdate = true
      burst.emit(x, y, 2.82, 2, true)
    })
    fountain.forEach((o, i) => {
      o.visible = surge
      if (!surge) return
      const a = (t * 1.12 + i * 0.157) % 1,
        b = i * 4.74
      o.position.set(
        4.33 + Math.cos(b) * a * 3.7,
        2.81 + Math.sin(a * Math.PI) * 2.483,
        0.428 + Math.sin(b) * a * 3.78,
      )
      o.rotation.set(a * 5, t * 7 + i, 0)
      o.scale.setScalar(0.543 * (1 - a ** 3))
    })
    dust.tick(t, dt, unit)
    burst.tick(t, dt, unit)
    return elapsed
  }
  return tick
}
