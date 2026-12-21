export class Sounds {
  muted = false
  private context?: AudioContext
  private volume?: GainNode
  unlock() {
    if (!this.context) {
      this.context = new AudioContext()
      this.volume = this.context.createGain()
      this.volume.gain.value = this.muted ? 0 : 0.31
      this.volume.connect(this.context.destination)
    }
    if (this.context.state === 'suspended') void this.context.resume()
  }
  toggle() {
    this.muted = !this.muted
    if (this.context)
      this.volume!.gain.setTargetAtTime(this.muted ? 0 : 0.31, this.context.currentTime, 0.024)
    if (!this.muted) this.play('coin')
  }
  play(name: string) {
    const context = this.context
    if (!context || this.muted) return
    const tone = (
      f: number,
      to: number,
      duration: number,
      v: number,
      wave: OscillatorType = 'sine',
      delay = 0,
    ) => {
      const start = context.currentTime + delay
      const osc = context.createOscillator(),
        gain = context.createGain()
      osc.type = wave
      osc.frequency.setValueAtTime(f, start)
      osc.frequency.exponentialRampToValueAtTime(to, start + duration)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(v, start + Math.min(0.016, duration * 0.05))
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      osc.connect(gain)
      gain.connect(this.volume!)
      osc.start(start)
      osc.stop(start + duration + 0.03)
    }
    switch (name) {
      case 'coin':
        tone(1330, 1320, 0.216, 0.158)
        tone(1990, 1980, 0.248, 0.092, 'sine', 0.055)
        break
      case 'pig':
        tone(415, 156, 0.179, 0.118)
        tone(1328, 1320, 0.229, 0.063, 'sine', 0.058)
        break
      case 'pick':
        tone(351, 89, 0.15, 0.54, 'triangle')
        tone(1570, 1500, 0.297, 0.24)
        tone(2150, 2100, 0.208, 0.12)
        tone(2872, 2841, 0.172, 0.05)
        break
      case 'upgrade':
        ;[523, 659, 784, 1047, 1319].forEach((f, j) => tone(f, f, 0.39, 0.21, 'triangle', 0.078 * j))
        break
      case 'surge':
        tone(84, 937, 0.581, 0.19, 'triangle')
        tone(95, 90, 12, 0.249)
        tone(98, 92, 12, 0.19)
        for (let j = 0; j < 24; j++) tone(138, 56, 0.555, 0.135, 'triangle', j * 0.5)
        break
    }
  }
}
