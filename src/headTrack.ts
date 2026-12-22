import * as T from 'three'
import type { FaceBox, Tracker } from './faceTracker'

export const strengths = { Subtle: 0.5, Normal: 1, Deep: 1.5 }
const axes = ['x', 'y', 'z'] as const
type Strength = keyof typeof strengths
type Status =
  | 'Off'
  | 'Starting camera…'
  | 'Loading tracker…'
  | 'Tracking'
  | 'Finding face…'
  | 'Camera blocked'
  | 'Tracking unavailable'
export type Pose = { x: number; y: number; z: number }

export class HeadTrack {
  readonly video = document.createElement('video')
  status: Status = 'Off'
  strength: Strength = 'Normal'
  simulated = false
  tracker: Tracker | null = null
  onChange = () => {}
  onFace: (face: FaceBox | null) => void = () => {}

  private session?: AbortController
  private lastSeen = 0
  private sample = new T.Vector3()
  private neutral = new T.Vector3()
  private target = new T.Vector3()
  private offset = new T.Vector3()

  get enabled() {
    return this.status !== 'Off'
  }

  get active() {
    return this.status === 'Loading tracker…' || this.status === 'Tracking' || this.status === 'Finding face…'
  }

  get state() {
    const { enabled, simulated, status, strength } = this
    const { x, y, z } = this.offset
    const tracker = this.tracker?.name ?? null
    const delegate = this.tracker?.delegate ?? null
    return { enabled, simulated, status, tracker, delegate, offset: { x, y, z }, strength }
  }

  private setStatus(status: Status) {
    if (this.status === status) return
    this.status = status
    this.onChange()
  }

  private resetCalibration(tracker: Tracker | null) {
    this.tracker = tracker
    this.onFace(null)
    this.lastSeen = 0
    this.neutral.setScalar(0)
    this.target.setScalar(0)
  }

  private reset() {
    this.session?.abort()
    this.session = undefined
    this.simulated = false
    this.status = 'Off'
    this.resetCalibration(null)
    this.offset.setScalar(0)
  }

  setEnabled(enabled: boolean) {
    if (enabled && this.session) return
    this.reset()
    if (!enabled) {
      this.onChange()
      return
    }
    this.session = new AbortController()
    this.setStatus('Starting camera…')
    void this.start(this.session.signal)
  }

  private async start(signal: AbortSignal) {
    const fail = (status: Status) => {
      if (signal.aborted) return
      this.reset()
      this.setStatus(status)
    }
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      })
    } catch {
      fail('Camera blocked')
      return
    }
    // Closing while the browser's permission prompt is open must also stop a late stream.
    const stop = () => stream.getTracks().forEach((track) => track.stop())
    if (signal.aborted) return stop()
    const video = this.video
    signal.addEventListener('abort', () => {
      stop()
      video.pause()
      video.srcObject = null
    }, { once: true })
    const track = stream.getVideoTracks()[0]
    if (!track || track.readyState === 'ended') return fail('Camera blocked')
    track.addEventListener('ended', () => fail('Camera blocked'), { signal })
    try {
      video.muted = true
      video.playsInline = true
      video.srcObject = stream
      // Let the viewer frame their face while the detector is loading.
      this.setStatus('Loading tracker…')
      await video.play()
      if (signal.aborted) return
      const { trackFace } = await import('./faceTracker')
      if (signal.aborted) return
      await trackFace(
        video,
        signal,
        (tracker) => {
          // Each detector can frame the same face differently.
          this.resetCalibration(tracker)
          this.setStatus(tracker ? 'Finding face…' : 'Loading tracker…')
        },
        (face) => this.receiveFace(face),
      )
    } catch (error) {
      if (!signal.aborted) console.warn('[Head Track 3D] Could not start tracking', error)
    }
    // The loop exits when stopped or when all detectors have failed.
    if (!signal.aborted) fail('Tracking unavailable')
  }

  private receiveFace(face: FaceBox | null) {
    const { videoWidth, videoHeight } = this.video
    if (!face || !videoWidth || !videoHeight || face.width <= 0 || face.height <= 0) {
      this.onFace(null)
      return this.receive(null)
    }
    this.onFace(face)
    const cx = (face.x + face.width / 2) / videoWidth
    const cy = (face.y + face.height / 2) / videoHeight
    const size = Math.sqrt(face.width * face.height) / videoHeight
    // Viewer-left is image-right in the raw feed, hence negative camera X.
    // Subtracting log sizes measures the relative change since calibration.
    this.receive({ x: (0.5 - cx) * 4, y: (0.5 - cy) * 3.5, z: Math.log(size) * 2.5 })
  }

  setPreview(x: number, y: number, z: number) {
    if (!this.simulated) {
      this.reset()
      this.simulated = true
      this.setStatus('Tracking')
    }
    this.receive({ x, y, z })
  }

  recenter() {
    if (this.status !== 'Tracking') return
    // Debug inputs are already absolute offsets from the center.
    if (!this.simulated) this.neutral.copy(this.sample)
    this.target.setScalar(0)
  }

  private receive(pose: Pose | null) {
    const now = performance.now()
    if (!pose) {
      // Ignore a blink or a dropped frame before easing back to the center.
      if (this.lastSeen && now - this.lastSeen < 180) return
      this.target.setScalar(0)
      this.setStatus('Finding face…')
      return
    }
    this.sample.copy(pose)
    if (!this.simulated && !this.lastSeen) this.neutral.copy(this.sample)
    this.lastSeen = now
    for (const axis of axes) {
      const value = T.MathUtils.clamp(this.sample[axis] - this.neutral[axis], -1, 1)
      // Hysteresis keeps sub-pixel detector noise from moving a stationary view.
      const noise = this.simulated ? 0 : axis === 'z' ? 0.045 : 0.016
      if (Math.abs(value - this.target[axis]) > noise) this.target[axis] = value
    }
    this.setStatus('Tracking')
  }

  // Both sources use the same frame-rate-independent adaptive low pass. Big
  // movements catch up quickly, small corrections settle without oscillation.
  update(dt: number) {
    if (!this.active) return null
    for (const axis of axes) {
      const delta = Math.abs(this.target[axis] - this.offset[axis])
      const rate = this.status === 'Tracking' ? 12 + 24 * T.MathUtils.smoothstep(delta, 0.02, 0.24) : 3.8
      this.offset[axis] = delta < 0.0005
        ? this.target[axis]
        : T.MathUtils.damp(this.offset[axis], this.target[axis], rate, dt)
    }
    return this.offset
  }
}
