import { floors, fmt, managers } from './data'

export class Game {
  balance = 1250000
  sats = 528
  levels = floors.map((f) => f.level)
  crew = [0, 1, -1, -1, -1, -1, -1, -1]
  available = managers.map(() => 0)
  mission = 1
  taps = 0
  combo = 0
  surge = 0
  double = false
  time = 0
  boost = 0
  swing = 0
  claimed = 0
  hit = 0
  onChange = (_i: number) => {}
  toast = (_message: string) => {}
  sfx = (_effect: string) => {}
  get speed() {
    return (this.surge > 0 ? 3 : 1) * (1 + this.boost * 0.8 + this.combo * 0.38)
  }
  get target() {
    return this.mission * 10 + 10
  }
  get open() {
    return this.levels.filter(Boolean).length
  }
  get income() {
    return (this.levels.reduce((sum, _, i) => sum + this.value(i), 0) * this.speed) / 1.92
  }
  value(i: number) {
    if (!this.levels[i]) return 0
    return Math.floor(
      floors[i].value *
        (this.double ? 2 : 1) *
        (managers[this.crew[i]]?.boost || 1) *
        1.22 ** (this.levels[i] - Math.max(1, floors[i].level)),
    )
  }
  price(i: number) {
    return Math.floor(
      floors[i].cost *
        (this.levels[i]
          ? (floors[i].level ? 1 : 0.27) * 1.46 ** (this.levels[i] - Math.max(1, floors[i].level))
          : 1),
    )
  }
  upgrade(i: number) {
    const price = this.price(i),
      locked = !this.levels[i]
    if (locked && i && !this.levels[i - 1]) {
      this.toast('Unlock ' + floors[i - 1].name + ' first')
      return false
    }
    if (this.balance < price) {
      this.toast('Mine ' + fmt(price - this.balance) + ' more coins')
      return false
    }
    this.balance -= price
    this.levels[i]++
    this.sfx('upgrade')
    this.onChange(i)
    return true
  }
  recruit(id: number, i: number) {
    const previous = this.crew[i]
    if (!this.levels[i] || previous === id) return false
    const cost = this.available[id] > 0 ? 0 : managers[id].cost
    if (this.balance < cost) {
      this.toast('Mine ' + fmt(cost - this.balance) + ' more coins')
      return false
    }
    this.balance -= cost
    if (previous !== -1) this.available[previous]++
    if (!cost) this.available[id]--
    this.crew[i] = id
    this.sfx('upgrade')
    this.onChange(i)
    this.toast(managers[id].name + ' joined ' + floors[i].id + '!')
    return true
  }
  strike() {
    this.swing++
    this.boost = 1
    this.combo = Math.min(1, this.combo + 0.106)
    this.taps++
    this.balance += this.levels.reduce(
      (sum, _, i) => sum + Math.round(this.value(i) * (0.12 + this.combo * 0.19)),
      0,
    )
    this.sfx('pick')
    if (this.taps >= this.target) {
      this.sats += 100 * this.mission
      this.toast('Mission complete!  +' + 100 * this.mission + ' sats')
      this.taps = 0
      this.mission++
      this.sfx('upgrade')
    }
  }
  power() {
    if (this.surge > 0) return
    this.surge = 12
    this.sfx('surge')
  }
  receive(i: number) {
    this.hit++
    const v = this.value(i)
    this.balance += v
    if (this.hit % 3 === 0) this.sats++
    if (this.time - this.claimed > 0.34) {
      this.sfx('pig')
      this.claimed = this.time
    }
    return v
  }
  tick(dt: number) {
    this.time += dt
    this.surge = Math.max(0, this.surge - dt)
    this.boost = Math.max(0, this.boost - dt * 1.63)
    this.combo = Math.max(0, this.combo - dt * 0.057)
  }
}
