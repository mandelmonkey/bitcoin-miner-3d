import * as T from 'three'
import { floors, pick, rand } from './data'

type Ctx = CanvasRenderingContext2D
export function paint(w: number, h: number, draw: (c: Ctx, w: number, h: number) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!, w, h)
  return canvas
}
export function map(canvas: HTMLCanvasElement) {
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export function grad(c: Ctx, x: number, y: number, x2: number, y2: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x2, y2)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
function polygon(c: Ctx, points: number[], color: string | CanvasGradient) {
  c.beginPath()
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.closePath()
  c.fillStyle = color
  c.fill()
}
function circle(c: Ctx, x: number, y: number, r: number, color: string | CanvasGradient) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
}
function fleck(c: Ctx, w: number, h: number, n: number, size: number, colors: string[]) {
  for (let i = 0; i < n; i++) {
    const s = Math.ceil((0.2 + rand()) * size)
    c.fillStyle = pick(colors)
    c.fillRect(rand() * w, rand() * h, s * (rand() + 0.55), s)
  }
}
export const timberMap = map(
  paint(1024, 256, (c, w, h) => {
    c.fillStyle = grad(c, 0, 0, 0, h, '#a05d34', '#df9452', '#c77b3c', '#b46633', '#82452a')
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 150; i++) {
      const y = rand() * h,
        x = rand() * w * 1.35 - w * 0.35
      const l = rand() * 700
      c.fillStyle = pick(['#63281944', '#ffd78038', '#5f310c45', '#ffdfa831'])
      c.beginPath()
      c.moveTo(x, y)
      c.bezierCurveTo(x + l * 0.4, y + rand() * 14, x + l * 0.7, y - 7, x + l, y)
      c.lineTo(x + l * 0.3, y + rand() * 8)
      c.fill()
    }
    for (let i = 0; i < 5; i++) {
      const x = rand() * w,
        y = rand() * h
      for (let j = 0; j < 3; j++) {
        c.beginPath()
        c.ellipse(x, y, 9 + j * 17, 4 + 6 * j, 0, 0, Math.PI * 2)
        c.strokeStyle = '#672b1744'
        c.lineWidth = 3
        c.stroke()
      }
    }
    fleck(c, w, h, 10000, 2, ['#5c230e23', '#fff5911b'])
  }),
)
export const rockMap = map(
  paint(512, 256, (c, w, h) => {
    c.fillStyle = grad(c, 0, 0, 0, h, '#e5ecff', '#d3dcec', '#c9d0de', '#adb4c4')
    c.fillRect(0, 0, w, h)
    fleck(c, w, h, 170, 32, ['#39435a12', '#fffde914', '#4b587a14'])
    fleck(c, w, h, 530, 9, ['#44415723', '#ffffff1d'])
    for (let i = 0; i < 100; i++) {
      const x = rand() * w,
        y = rand() * h
      polygon(c, [x, y, x + 4 + rand() * 36, y - rand() * 15, x + 10, y + rand() * 13], '#35374617')
    }
    fleck(c, w, h, 24000, 2, ['#00000011', '#ffffff18'])
  }),
)
export const soilMap = map(
  paint(768, 512, (c, w, h) => {
    c.fillStyle = '#623833'
    c.fillRect(0, 0, w, h)
    const layers = ['#352434', '#563036', '#864338', '#784334', '#a45a37', '#844130', '#673833', '#422736']
    for (let j = 0; j < layers.length; j++) {
      c.beginPath()
      c.moveTo(0, h)
      for (let i = 0; i <= w; i += 24) {
        const y = h - 65 * (j + 1) + Math.sin(i / 96 + j * 0.52) * 24 + rand() * 26
        c.lineTo(i, y)
        c.lineTo(i + 24, y)
      }
      c.lineTo(w, h)
      c.fillStyle = layers[7 - j]
      c.fill()
    }
    for (let i = 0; i < 230; i++) {
      const x = rand() * w,
        y = rand() * h,
        r = rand() * 23
      polygon(
        c,
        [
          x - r,
          y,
          x - r * 0.6,
          y - r * 0.55,
          x + r * 0.75,
          y - r * 0.5,
          x + r,
          y,
          x + r * 0.6,
          y + r * 0.6,
          x - r * 0.35,
          y + r * 0.6,
        ],
        pick(['#25173142', '#281b2733', '#fec17e28']),
      )
    }
    fleck(c, w, h, 3900, 7, ['#ffd88229', '#24172a30'])
  }),
)
export const grassMap = map(
  paint(768, 768, (c, w, h) => {
    c.fillStyle = '#9cd943'
    c.fillRect(0, 0, w, h)
    fleck(c, w, h, 1400, 23, ['#57942625', '#fffc682b', '#87ca3223'])
    fleck(c, w, h, 3400, 6, ['#578b2528', '#fcff9d6a'])
    for (let i = 0; i < 400; i++) {
      const x = rand() * w,
        y = rand() * h
      polygon(c, [x, y, x - 4, y - 8, x + 1, y - 3, x + 4, y - 10, x + 5, y], '#48862055')
    }
  }),
)
export const glowMap = map(
  paint(128, 128, (c, w, h) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'white')
    g.addColorStop(0.2, '#ffffffad')
    g.addColorStop(0.5, '#ffffff3c')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
  }),
)
export const envMap = map(
  paint(1024, 512, (c, w, h) => {
    c.fillStyle = grad(
      c,
      0,
      0,
      0,
      h,
      '#ffffff',
      '#ffedd8',
      '#b9d9ff',
      '#7e8fb6',
      '#42384b',
      '#f5b968',
      '#594462',
    )
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#ffffff' : '#1b1d36'
      c.fillRect(52 + i * 160, 135, 68, 215)
    }
  }),
)
envMap.mapping = T.EquirectangularReflectionMapping

// Crypto glyphs use a 256-unit coordinate space centered at the origin.
export function symbol(c: Ctx, i: number, size: number) {
  c.save()
  c.scale(size / 256, size / 256)
  const white = '#fffef5',
    black = '#161423'
  switch (i) {
    case 0:
    case 2: {
      const doge = i === 2
      const fur = doge ? '#e8aa4e' : '#ff7813'
      polygon(
        c,
        [
          -106, -21, -102, -105, -51, -72, 0, -82, 51, -72, 102, -105, 106, -21, 118, 22, 93, 76, 40, 103,
          -40, 103, -93, 76, -118, 22,
        ],
        fur,
      )
      for (const d of [-1, 1]) {
        c.save()
        c.scale(d, 1)
        polygon(c, [62, -57, 92, -87, 91, -24], doge ? '#976133' : '#ffb291')
        polygon(c, [0, 15, 26, 21, 76, 9, 112, 30, 80, 82, 30, 103, 0, 103], doge ? '#ffecaf' : white)
        circle(c, 42, -27, 12, '#fff7dd')
        if (doge) {
          circle(c, 54, -3, 20, white)
          circle(c, 47, -5, 16, black)
          circle(c, 43, -11, 5, white)
        } else polygon(c, [26, 7, 75, -7, 61, 12, 37, 16], black)
        c.restore()
      }
      circle(c, 0, 49, 41, doge ? '#fff0c4' : white)
      c.fillStyle = black
      c.beginPath()
      c.roundRect(-22, 26, 44, 24, 12)
      c.fill()
      c.strokeStyle = black
      c.lineWidth = 6
      c.beginPath()
      c.moveTo(-36, 59)
      c.quadraticCurveTo(-27, 78, 0, 58)
      c.quadraticCurveTo(27, 78, 36, 59)
      c.stroke()
      if (!doge) polygon(c, [-11, 69, 11, 69, 6, 80, -6, 80], '#fe5951')
      break
    }
    case 1:
      for (let j = 0; j < 3; j++) {
        c.save()
        c.translate(0, (j - 1) * 65)
        if (j === 1) c.scale(-1, 1)
        polygon(
          c,
          [-104, 21, -65, -21, 104, -21, 65, 21],
          grad(
            c,
            0,
            -80,
            0,
            80,
            ...[
              ['#5cffb5', '#1bfccc', '#2de2e8'],
              ['#2ae6db', '#3caef4', '#7675fa'],
              ['#5c93ff', '#a05aff', '#ee26ff'],
            ][j],
          ),
        )
        c.restore()
      }
      break
    case 3:
      polygon(c, [0, -120, -75, 8, 0, 50, 75, 8], '#f6faff')
      polygon(c, [0, -120, 0, 50, 75, 8], '#98a3f9')
      polygon(c, [0, -25, -75, 8, 0, 50, 75, 8], '#4c539a')
      polygon(c, [0, -25, -75, 8, 0, 50], '#aebafa')
      polygon(c, [0, 67, -75, 26, 0, 121, 75, 26], white)
      polygon(c, [0, 67, 75, 26, 0, 121], '#878ff7')
      break
    case 4:
      c.strokeStyle = white
      c.lineWidth = 25
      for (const d of [-1, 1]) {
        c.beginPath()
        c.moveTo(-99, 78 * d)
        c.lineTo(-37, 27 * d)
        c.quadraticCurveTo(0, -3 * d, 37, 27 * d)
        c.lineTo(99, 78 * d)
        c.stroke()
      }
      break
    case 5:
      c.beginPath()
      for (let j = 0; j < 6; j++) c.lineTo(Math.sin((j * Math.PI) / 3) * 94, Math.cos((j * Math.PI) / 3) * 94)
      c.closePath()
      c.strokeStyle = white
      c.lineWidth = 34
      c.stroke()
      break
    case 6:
      c.fillStyle = white
      c.fillRect(-80, -77, 160, 33)
      c.fillRect(-18, -56, 36, 152)
      c.strokeStyle = white
      c.lineWidth = 8
      c.beginPath()
      c.ellipse(0, 1, 107, 21, 0, 0, Math.PI * 2)
      c.stroke()
      break
    default:
      c.rotate(0.22)
      c.fillStyle = white
      c.fillRect(-35, -111, 13, 220)
      c.fillRect(1, -111, 13, 220)
      c.font = '1000 232px Arial, sans-serif'
      c.textAlign = 'center'
      c.fillText('B', 0, 82)
  }
  c.restore()
}
export const coinImages = floors.map((f, i) =>
  paint(512, 512, (c) => {
    const gold = [0, 2, 7].includes(i)
    const light = gold ? '#ffec76' : i === 3 ? '#e5edff' : f.color
    const dark = gold ? '#a94603' : f.dark
    c.translate(256, 256)
    circle(c, 0, 0, 256, grad(c, -170, -170, 170, 170, light, 'white', dark, light, 'white', dark))
    circle(c, 0, 0, 236, dark)
    for (let j = 0; j < 68; j++) {
      c.rotate(Math.PI / 34)
      c.fillStyle = light
      c.fillRect(-4, 216, 8, 15)
    }
    circle(c, 0, 0, 213, grad(c, 0, -213, 0, 213, 'white', dark, light))
    circle(
      c,
      0,
      0,
      199,
      grad(
        c,
        -70,
        -205,
        70,
        205,
        ...[
          ['#fa3f0e', '#9a1c0c'],
          ['#292a53', '#080924'],
          ['#ffe17a', '#be7112'],
          ['#555cad', '#192445'],
          ['#126096', '#07182d'],
          ['#397fff', '#0f2ebb'],
          ['#39d9a7', '#057c71'],
          ['#ffcd13', '#fb8300'],
        ][i],
      ),
    )
    c.shadowColor = '#100422bb'
    c.shadowOffsetY = 7
    c.shadowBlur = 4
    symbol(c, i, 394)
    c.shadowColor = 'transparent'
    const shine = grad(c, -60, -150, 20, 120, '#ffffff4d', '#ffffff00', '#ffffff00')
    circle(c, 0, 0, 193, shine)
  }),
)
export const coinMaps = coinImages.map(map)

export function screenMap(i: number) {
  const f = floors[i]
  return map(
    paint(512, 320, (c, w, h) => {
      c.fillStyle = grad(c, 0, 0, w, h, '#091329', '#081024', f.dark)
      c.fillRect(0, 0, w, h)
      c.strokeStyle = f.color + '44'
      c.lineWidth = 2
      for (let j = 0; j < 19; j++) {
        c.beginPath()
        c.moveTo(j * 28, 0)
        c.lineTo(j * 28, h)
        c.moveTo(0, j * 28)
        c.lineTo(w, j * 28)
        c.stroke()
      }
      c.save()
      c.translate(138, 159)
      symbol(c, i, 247)
      c.restore()
      c.fillStyle = '#fff'
      c.font = 'bold 56px monospace'
      c.fillText(f.id, 277, 84)
      c.fillStyle = f.color
      for (let j = 0; j < 12; j++) {
        const l = rand() * 65 + j * 5
        c.fillRect(282 + j * 16, 228 - l, 10, l)
      }
      c.fillRect(285, 254, 170, 10)
      for (let y = 0; y < h; y += 6) {
        c.fillStyle = '#061c3525'
        c.fillRect(0, y, w, 2)
      }
    }),
  )
}
export function faceMap(id: number) {
  return map(
    paint(256, 224, (c) => {
      const skin =
        id < 0
          ? ['#ffba79', '#e69a67', '#ffcc93', '#a05b40', '#eb9861'][(-id - 1) % 5]
          : ['#f3b98c', '#fcf6df', '#251342', '#fa4331', '#eba039', '#ffbf1d'][id]
      c.fillStyle = grad(c, 0, 0, 0, 224, skin, skin, skin, '#00000035')
      c.fillRect(0, 0, 256, 224)
      for (const d of [-1, 1]) {
        c.save()
        c.translate(128, 0)
        c.scale(d, 1)
        if (id === 4) polygon(c, [0, 113, 45, 128, 128, 95, 128, 224, 0, 224], '#fff0c5')
        if (id === 0) {
          c.fillStyle = '#572c26'
          c.fillRect(15, 68, 100, 76)
          c.fillStyle = '#8eeffc'
          c.fillRect(26, 79, 78, 53)
        }
        if (id === 2) {
          polygon(c, [24, 123, 87, 95, 81, 130, 41, 139], '#89fffa')
        } else {
          c.fillStyle = '#211425'
          c.beginPath()
          c.roundRect(43, id === 1 ? 53 : 90, id === 1 ? 49 : 25, id === 1 ? 70 : 41, 7)
          c.fill()
          c.fillStyle = '#fff'
          c.fillRect(46, id === 1 ? 67 : 93, 10, 10)
        }
        if (id < 1 || id > 2) {
          c.fillStyle = '#f4675a99'
          c.fillRect(70, 142, 35, 15)
        }
        c.restore()
      }
      if (id === 1) {
        c.fillStyle = '#140e1b'
        c.beginPath()
        c.ellipse(128, 163, 24, 46, 0, 0, Math.PI * 2)
        c.fill()
      } else if (id !== 2) {
        c.fillStyle = '#5b2532'
        c.fillRect(105, 157, 46, 16)
        c.fillStyle = '#fff'
        c.fillRect(105, 157, 46, 6)
        if (id === 4) {
          c.fillStyle = '#211425'
          c.fillRect(109, 127, 38, 19)
        }
      }
    }),
  )
}
