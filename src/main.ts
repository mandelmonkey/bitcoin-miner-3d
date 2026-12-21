import { hud } from './hud'
import '@fontsource/nunito/latin-900.css'
import '@fontsource/lilita-one/latin-400.css'
import './styles.css'
import { world } from './world'
import { Game } from './game'

const game = new Game()
await document.fonts.load('900 64px Nunito')
const mine = world(game)
const updateHud = hud(game, mine)
let last = performance.now()
function frame(now: number) {
  const dt = Math.max(0.001, Math.min((now - last) / 1000, 0.12))
  last = now
  game.tick(dt)
  updateHud()
  mine.render(dt)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
