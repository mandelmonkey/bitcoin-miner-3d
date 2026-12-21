import * as T from 'three'
import { grad, map, paint } from './textures'
import { pick, rand } from './data'

// A wide matte painting with an extra cavern section below the horizon.
export function backdrop() {
  const tex = map(
    paint(2400, 2400, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, 1450)
      for (const [y, color] of [
        [0, '#2476e2'],
        [0.2, '#4db9ff'],
        [0.38, '#acf2ff'],
        [0.52, '#9ae5f5'],
        [0.67, '#5098ca'],
        [0.85, '#28438b'],
        [1, '#131d4d'],
      ] as const)
        sky.addColorStop(y, color)
      c.fillStyle = sky
      c.fillRect(0, 0, w, h)
      const halo = c.createRadialGradient(711, 266, 0, 711, 266, 750)
      halo.addColorStop(0, '#fffadcb5')
      halo.addColorStop(1, '#fffcdd00')
      c.fillStyle = halo
      c.fillRect(0, 0, w, 1180)
      for (let i = 0; i < 16; i++) {
        const a = rand() * 3
        c.beginPath()
        c.moveTo(712, 190)
        c.lineTo(710 + Math.cos(a) * 1100, 190 + Math.sin(a) * 1100)
        c.lineTo(710 + Math.cos(a + 0.083) * 1100, 190 + Math.sin(a + 0.083) * 1100)
        c.fillStyle = '#ffffff10'
        c.fill()
      }
      function cloud(x: number, y: number, s: number) {
        c.save()
        c.translate(x, y)
        c.scale(s, s)
        c.beginPath()
        for (let i = 0; i < 9; i++) {
          const r = rand() * 39 + 15 + Math.sin((i / 8) * Math.PI) * 72
          c.roundRect(i * 50 - 226, -r + 34, 80 + r * 0.39, r, 27)
        }
        c.fillStyle = grad(c, 0, -85, 0, 38, '#ffffffed', '#ecffffc7', '#d5f6ff69')
        c.fill()
        c.restore()
      }
      for (let i = 0; i < 24; i++) cloud(rand() * w, 290 + rand() * 330, 0.36 + rand() * 0.94)
      cloud(197, 197, 0.891)
      cloud(2156, 246, 1.16)
      cloud(1911, 97, 0.55)
      function ridge(x: number, y: number, width: number, color: string, cap: string, trees: boolean) {
        c.fillStyle = color
        c.beginPath()
        c.roundRect(x, y, width, 1540, Math.min(width / 3, 42))
        c.fill()
        c.fillStyle = cap
        c.beginPath()
        c.roundRect(x - 4, y, width + 8, 35, 16)
        c.fill()
        for (let j = 0; j < width / 12; j++) {
          c.fillStyle = pick(['#0b39800f', '#c1effe15', '#0b39801a'])
          c.fillRect(x + rand() * (width - 24), y + 40, 18, rand() * 397)
        }
        if (!trees) return
        for (let j = 0; j < width / 32; j++) {
          const tx = x + rand() * width,
            z = rand() * 62 + 31
          c.fillStyle = cap
          for (let k = 0; k < 3; k++) {
            c.beginPath()
            c.moveTo(tx, y - z + (k * z) / 4)
            c.lineTo(tx - z * 0.277, y - z * 0.5 + (k * z) / 4 + 6)
            c.lineTo(tx + z * 0.277, y - z * 0.5 + (k * z) / 4 + 6)
            c.fill()
          }
        }
      }
      for (let j = -1; j < 25; j++)
        ridge(j * 109, 520 + rand() * 160, 139 + rand() * 110, '#82c7e4', '#a6dfd8', false)
      for (let j = -1; j < 18; j++) ridge(j * 163, 710 + rand() * 147, 194, '#599bce', '#60bdc7', true)
      ridge(55, 598, 195, '#589ac8', '#5dbbb5', true)
      ridge(2044, 606, 249, '#519ad1', '#5bbeb6', true)
      for (const d of [0, 1]) {
        c.save()
        if (d) {
          c.translate(w, 25)
          c.scale(-1, 1)
        }
        ridge(-210, 682, 319, '#467ebb', '#4da7b4', true)
        ridge(223, 858, 127, '#3871af', '#448dac', true)
        const fog = grad(c, 0, 725, 0, 1290, '#74cbfa00', '#5067b7c2', '#172257')
        c.fillStyle = fog
        c.fillRect(0, 711, w / 2, 1620)
        for (let j = 0; j < 7; j++) {
          const x = -67 + j * 144,
            y = 822 + rand() * 151 + j * 70
          ridge(x, y, 171, '#274882', '#2b558e', true)
        }
        c.restore()
      }
      c.fillStyle = grad(c, 0, 938, 0, 1614, '#273a8800', '#162459', '#11183c')
      c.fillRect(0, 938, w, 1600)
      for (let j = 0; j < 260; j++) {
        c.fillStyle = pick(['#8dddff66', '#9fc6ff55', '#ffe0ae55'])
        const a = rand() * 3 + 1
        c.fillRect(rand() * w, 713 + rand() * 1700, a, a)
      }
    }),
  )
  tex.wrapS = T.MirroredRepeatWrapping
  tex.repeat.y = 0.625
  tex.offset.y = 0.375
  return tex
}
