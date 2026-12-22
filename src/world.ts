import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { buildSurface } from './surface'
import { buildBase, buildFloor, track } from './mine'
import { buildFlow } from './flow'
import { envMap } from './textures'
import { Game } from './game'
import { backdrop } from './sky'
import { floorY, floors, managers, presets } from './data'
import { contacts, makeDepth } from './contact'
import { manager } from './crew'
import { HeadTrack, strengths, type Pose } from './headTrack'

const vec = T.Vector3
const smooth = (p: number) => p * p * (3 - 2 * p)

// The orbit target lies on the virtual window. A long eye distance keeps
// the toys close to their orthographic sizes on either side of that plane.
function windowView(
  eye: T.PerspectiveCamera,
  base: T.OrthographicCamera,
  target: T.Vector3,
  pose: Pose,
  strength: number,
) {
  const distance = 240
  const x = distance * 0.26 * pose.x * strength
  const y = distance * 0.21 * pose.y * strength
  const lean = pose.z * strength
  const z = distance * (1 - lean * 0.22)
  eye.quaternion.copy(base.quaternion)
  eye.position.set(x, y, z).applyQuaternion(eye.quaternion).add(target)
  // Keep the same world-space clipping planes and good depth precision.
  const shift = z - base.position.distanceTo(target)
  eye.near = base.near + shift
  eye.far = base.far + shift

  // Unproject the orthographic window, including zoom and drawer view offset.
  // Lean also crops it slightly so objects at the window itself can zoom.
  const m = base.projectionMatrixInverse.elements
  const crop = 1 - lean * 0.12
  const k = eye.near / z
  eye.projectionMatrix.makePerspective(
    ((m[12] - m[0]) * crop - x) * k,
    ((m[12] + m[0]) * crop - x) * k,
    ((m[13] + m[5]) * crop - y) * k,
    ((m[13] - m[5]) * crop - y) * k,
    eye.near,
    eye.far,
  )
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
  eye.updateMatrixWorld()
  return crop
}

export function world(game: Game) {
  const canvas = document.querySelector<HTMLCanvasElement>('#world')!
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    powerPreference: 'high-performance',
    antialias: true,
  })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.974
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 0.5, -0.5, 0.1, 135)
  const head = new HeadTrack()
  const eye = new T.PerspectiveCamera()
  const sky = backdrop()
  scene.background = sky
  scene.environment = envMap
  scene.environmentIntensity = 0.349
  const sun = new T.DirectionalLight(0xffefd1, 2.43)
  sun.position.set(-9, 16, 8)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 10, bottom: -22, near: 1, far: 48 })
  sun.shadow.normalBias = 0.032
  sun.shadow.bias = -0.00018
  sun.shadow.radius = 2.412
  const skyLight = new T.HemisphereLight(0xe2f3ff, 0xcc92b5, 0.856)
  const fill = new T.DirectionalLight(0xffefd9, 0.861)
  fill.position.set(5, 3, 9)
  const rim = new T.DirectionalLight(0xfff4ce, 1.311)
  rim.position.set(4, 6, -5)
  scene.add(sun, skyLight, fill, rim)
  const lamps = [-3.18, 1.674].map((x) => {
    const lamp = new T.PointLight(0xff8526, 5, 3.8, 1.7)
    lamp.position.set(x, -1.41, 1.84)
    scene.add(lamp)
    return lamp
  })
  const mineLight = new T.PointLight(0xffae46, 2.5, 4, 1.65)
  mineLight.position.set(-3.34, 1.42, 0.45)
  scene.add(mineLight)
  const { pig, trees } = buildSurface(scene)
  track(scene, 1.28, true)
  const levels = floors.map((_, i) => buildFloor(scene, i))
  buildBase(scene)
  const flow = buildFlow(scene, game, pig)
  levels.forEach((l, i) => l.set(game.levels[i], game.crew[i]))
  const rt = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4, depthTexture: makeDepth() })
  const composer = new EffectComposer(renderer, rt)
  const bloom = new UnrealBloomPass(new T.Vector2(1, 1), 0.28, 0.36, 1.14)
  const renderPass = new RenderPass(scene, camera)
  composer.addPass(renderPass)
  const shade = contacts()
  composer.addPass(shade)
  composer.addPass(bloom)
  composer.addPass(new OutputPass())

  const controls = new OrbitControls(camera, canvas)
  controls.enableDamping = true
  controls.dampingFactor = 0.086
  controls.minZoom = 1 / 48
  controls.maxZoom = 1 / 4
  controls.minPolarAngle = 0.13
  controls.maxPolarAngle = Math.PI - 0.18
  controls.zoomSpeed = 0.92
  controls.rotateSpeed = 0.527
  controls.panSpeed = 0.955
  controls.mouseButtons = { LEFT: T.MOUSE.ROTATE, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.PAN }
  controls.touches = { ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_PAN }
  camera.position.set(0, 0, 50)
  let aspect = 1,
    pixelRatio = 1,
    drawerOpen = false,
    offset = 0,
    hudVisible = true
  function drawerSpace() {
    return drawerOpen && innerWidth >= 1100 ? 150 : 0
  }
  let current = 'diorama',
    auto = false,
    zoom = 16.47,
    angle = 0.307,
    pitch = 0.207
  let tween: null | { from: T.Vector3; to: T.Vector3; rot: number[]; time: number } = null
  let onCamera = (_id: string) => {}
  function pose(x: number, y: number, z: number, h: number, a: number, b: number, now = false) {
    const delta =
      T.MathUtils.euclideanModulo(a - controls.getAzimuthalAngle() + Math.PI, Math.PI * 2) - Math.PI
    const fromA = controls.getAzimuthalAngle()
    tween = {
      from: controls.target.clone(),
      to: new vec(x, y, z),
      rot: [1 / camera.zoom, h, fromA, fromA + delta, Math.PI / 2 - controls.getPolarAngle(), b],
      time: now ? 1 : 0,
    }
  }
  function setCameraPreset(id: string, now = false) {
    const alias: Record<string, string> = {
      classic: 'front',
      surface: 'piggy',
      hero: 'diorama',
      cinematic: 'orbit',
    }
    const raw = id.toLowerCase().replace(/[^a-z0-9]/g, '')
    const key = alias[raw] || raw
    const p = presets.find((v) => v[0] === key || v[1].toLowerCase().replace(/[^a-z0-9]/g, '') === key)
    if (!p) return
    current = p[0]
    auto = current === 'orbit'
    onCamera(current)
    const small = aspect < 0.88
    const height = Math.max(17.46, (small ? 18.83 : 23.25) / aspect)
    const safeTop = Math.max(134, innerHeight * 0.166)
    const y = small
      ? 4.867 - height * (0.5 - safeTop / innerHeight)
      : Math.max(6.75, 4.809 + (height * 70) / innerHeight) - height * 0.5
    switch (current) {
      case 'diorama':
        pose(0, y, 0, height, 0.364, 0.228, now)
        break
      case 'front': {
        const h = Math.max(23.64, height * 0.985)
        pose(0, small ? y - 0.45 : 7.25 - h * 0.5, 0, h, 0, 0.017, now)
        break
      }
      case 'piggy':
        pose(3.03, 1.24, 0.117, Math.max(8.76, 10.4 / aspect), 0.404, 0.303, now)
        break
      case 'deep':
        pose(
          0,
          Math.max(-21.29, floorY(game.open - 1) + 3.426),
          0,
          Math.min(30.5, Math.max(15.5, 21.54 / aspect)),
          -0.397,
          0.173,
          now,
        )
        break
      case 'orbit':
        pose(
          0,
          hudVisible ? -12.87 : -11.19,
          0,
          Math.max(hudVisible ? 47.94 : 38.4, 19 / aspect),
          0.524,
          0.278,
          now,
        )
        break
    }
  }
  function focusFloor(i: number) {
    current = ''
    auto = false
    onCamera(current)
    const h = Math.max(12.86, 18.61 / (aspect - (2 * drawerSpace()) / innerHeight))
    pose(0.115, Math.max(-26.431 + h * 0.235, floorY(i) + 1.63), 0.12, h, 0.152, 0.106)
  }
  function pickFloor(x: number, y: number) {
    const ray = new T.Raycaster()
    ray.setFromCamera(new T.Vector2((2 * x) / innerWidth - 1, 1 - (2 * y) / innerHeight), renderPass.camera)
    if (ray.ray.direction.z > -0.43) return
    const hit = ray.ray.intersectPlane(new T.Plane(new vec(0, 0, 1), -1.51), new vec())
    if (!hit || hit.y > -0.61) return
    const i = Math.round((floorY(0) + 1.41 - hit.y) / 3.32)
    if (i < 0 || i >= floors.length || Math.abs(hit.y - floorY(i) - 1.41) > 1.43) return
    if (Math.abs(hit.x + 4.546) < 1.02 && game.levels[i]) return { i, crew: true }
    if ((hit.x > 2.034 && hit.x < 7.2) || Math.abs(hit.x + 0.818) < 1.8) return { i, crew: false }
  }
  function release() {
    tween = null
    auto = false
    current = ''
    onCamera('')
  }
  controls.addEventListener('start', release)
  canvas.addEventListener('dblclick', () => setCameraPreset('diorama'))
  function resize() {
    const w = window.innerWidth,
      h = window.innerHeight
    aspect = w / h
    camera.clearViewOffset()
    offset = 0
    pixelRatio = Math.min(devicePixelRatio, 1.65, Math.sqrt(2550000 / (w * h)))
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(w, h, false)
    composer.setPixelRatio(pixelRatio)
    composer.setSize(w, h)
    bloom.setSize(w * pixelRatio * 0.66, h * pixelRatio * 0.66)
    camera.left = -aspect / 2
    camera.right = aspect / 2
    sky.repeat.x = Math.min(1.34, aspect * 0.625)
    if (current) setCameraPreset(current, true)
    camera.updateProjectionMatrix()
  }
  window.addEventListener('resize', resize)
  resize()
  game.onChange = (i) => levels[i].set(game.levels[i], game.crew[i])
  function render(dt: number) {
    const t = game.time
    if (auto && !tween) {
      zoom = T.MathUtils.damp(zoom, Math.max(hudVisible ? 47.94 : 38.4, 19 / aspect), 6, dt)
      controls.target.y = T.MathUtils.damp(controls.target.y, hudVisible ? -12.87 : -11.19, 6, dt)
    }
    const set = !!tween || auto
    if (tween) {
      const tr = tween,
        r = tr.rot
      tr.time = Math.min(1, tr.time + dt * 1.21)
      const p = smooth(tr.time)
      controls.target.lerpVectors(tr.from, tr.to, p)
      zoom = T.MathUtils.lerp(r[0], r[1], p)
      angle = T.MathUtils.lerp(r[2], r[3], p)
      pitch = T.MathUtils.lerp(r[4], r[5], p)
      if (tr.time === 1) tween = null
    } else if (auto) angle += dt * 0.155
    if (set) {
      camera.position.setFromSphericalCoords(50, Math.PI / 2 - pitch, angle).add(controls.target)
      camera.zoom = 1 / zoom
      camera.updateProjectionMatrix()
    }
    controls.update()
    const delta = drawerSpace() - offset
    if (Math.abs(delta) > 0.025) {
      offset += delta * (1 - Math.exp(-dt * 10))
      camera.setViewOffset(innerWidth, innerHeight, offset, 0, innerWidth, innerHeight)
    }
    const deep = auto
      ? 0.12
      : T.MathUtils.smoothstep(-controls.target.y - (1 / camera.zoom - 16) * 0.31, 2, 18)
    sky.offset.y = T.MathUtils.lerp(0.375, 0, deep)
    sky.offset.x = (1 - sky.repeat.x) * 0.5 + Math.sin(controls.getAzimuthalAngle()) * 0.046
    const pose = head.update(dt)
    const view = pose ? eye : camera
    if (renderPass.camera !== view) {
      renderPass.camera = view
      // Compile separate depth kernels so the original orthographic math
      // stays identical and the sample loop has no runtime mode checks.
      shade.material.defines.PERSPECTIVE_DEPTH = !!pose
      shade.material.needsUpdate = true
      if (!pose) {
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }
    }
    let crop = 1
    if (pose) {
      const strength = strengths[head.strength]
      crop = windowView(eye, camera, controls.target, pose, strength)
      shade.uniforms.clip.value.set(eye.near, eye.far)
      shade.uniforms.viewHeight.value = 2 / eye.projectionMatrix.elements[5]
      sky.offset.x -= pose.x * strength * 0.032
      sky.offset.y -= pose.y * strength * 0.017
    } else {
      shade.uniforms.viewHeight.value = 1 / camera.zoom
    }
    trees.forEach((tree, j) => {
      tree.rotation.z = 0.036 * Math.sin(0.989 * t + j * 1.65)
      tree.rotation.x = 0.022 * Math.sin(1.214 * t + j)
    })
    const elapsed = flow(dt, window.innerHeight * pixelRatio * camera.zoom / crop, controls.target, renderPass.camera)
    levels.forEach((l) => l.tick(elapsed, dt))
    const active = game.surge > 0
    lamps.forEach((l, i) => {
      l.position.y = floorY(Math.max(0, Math.min(7, Math.round((-controls.target.y - 1.528) / 3.32)))) + 2.061
      l.intensity = (active ? 7 : 3.27) + 0.353 * Math.sin(t * 4 + i * 4)
      l.color.set(active ? 0x00dcff : 0xff8c31)
    })
    fill.color.set(active ? 0x6debff : 0xffefd9)
    rim.color.set(active ? 0x13cbff : 0xfff4ce)
    bloom.strength = active ? 0.382 + 0.042 * Math.cos(t * 5.312) : 0.207
    shade.uniforms.depthTex.value = composer.readBuffer.depthTexture
    composer.render()
  }
  let portraits: string[] = []
  function getPortraits() {
    if (portraits.length) return portraits
    const studio = new T.Scene(),
      cam = new T.OrthographicCamera(-1.58, 1.58, 1.52, -1.52, 0.01, 40)
    cam.position.set(2.72, 2.56, 8)
    cam.lookAt(0, 1.183, 0)
    studio.add(sun.clone(), fill.clone(), skyLight.clone())
    studio.environment = envMap
    const dpr = renderer.getPixelRatio()
    renderer.setPixelRatio(1)
    renderer.setSize(288, 288, false)
    renderer.setClearColor(0x000000, 0)
    portraits = managers.map((_, i) => {
      const model = manager(studio, i)
      model.head.rotation.z = 0.085
      if (i === 2) model.g.scale.setScalar(0.917)
      renderer.render(studio, cam)
      model.g.removeFromParent()
      return renderer.domElement.toDataURL()
    })
    renderer.setPixelRatio(dpr)
    renderer.setSize(innerWidth, innerHeight, false)
    return portraits
  }
  return {
    head,
    render,
    setCameraPreset,
    focusFloor,
    getPortraits,
    pickFloor,
    setDrawer: (open: boolean) => (drawerOpen = open),
    setHud: (visible: boolean) => (hudVisible = visible),
    observeCamera: (fn: typeof onCamera) => (onCamera = fn),
  }
}
export type World = ReturnType<typeof world>
