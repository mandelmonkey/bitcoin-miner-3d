import type { Pose } from './headTrack'

type Detector = {
  detect: (video: HTMLVideoElement, now: number) => Pose | null | Promise<Pose | null>
  close?: () => void
}

// Camera pixels are unmirrored. The viewer's left is image-right, so it
// gives negative X. Subtracting log sizes measures the relative change in scale.
function pose(cx: number, cy: number, size: number): Pose {
  return { x: (0.5 - cx) * 4, y: (0.5 - cy) * 3.5, z: Math.log(size) * 2.5 }
}

function bounds(video: HTMLVideoElement, x: number, y: number, w: number, h: number) {
  const { videoWidth, videoHeight } = video
  if (!videoWidth || !videoHeight || !(w > 0 && h > 0)) return null
  return pose((x + w / 2) / videoWidth, (y + h / 2) / videoHeight, Math.sqrt(w * h) / videoHeight)
}

// Pin the module and its matching WASM together. Only model assets are
// requested over the network. Inference reads the local video element.
const vision = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
const model = 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'

async function mediaPipe(signal: AbortSignal): Promise<Detector | undefined> {
  const { FaceDetector, FilesetResolver } = await import(/* @vite-ignore */ `${vision}/vision_bundle.mjs`)
  if (signal.aborted) return
  const files = await FilesetResolver.forVisionTasks(`${vision}/wasm`)
  if (signal.aborted) return
  const task = await FaceDetector.createFromOptions(files, {
    baseOptions: { modelAssetPath: model, delegate: 'CPU' },
    runningMode: 'VIDEO',
    minDetectionConfidence: 0.55,
  })
  return {
    detect(video, now) {
      const box = task.detectForVideo(video, now).detections[0]?.boundingBox
      return box ? bounds(video, box.originX, box.originY, box.width, box.height) : null
    },
    close() {
      try {
        task.close()
      } catch {
        // A WASM failure during inference may already have torn down the task.
      }
    },
  }
}

function nativeDetector(): Detector | undefined {
  const { FaceDetector } = window as Window & {
    FaceDetector?: new (options: { fastMode: boolean; maxDetectedFaces: number }) => {
      detect: (video: HTMLVideoElement) => Promise<{ boundingBox: DOMRectReadOnly }[]>
    }
  }
  if (!FaceDetector) return
  const detector = new FaceDetector({ fastMode: true, maxDetectedFaces: 1 })
  return {
    async detect(video) {
      const box = (await detector.detect(video))[0]?.boundingBox
      return box ? bounds(video, box.x, box.y, box.width, box.height) : null
    },
  }
}

// Last resort for offline browsers without a native detector. Find connected
// regions in a tiny chroma mask. Motion helps choose between regions, but a
// still face must keep its centroid and size when the viewer stops moving.
function motionDetector(): Detector {
  const w = 80, h = 60
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  const previous = new Uint8Array(w * h)
  const mask = new Uint8Array(w * h)
  const queue = new Uint16Array(w * h)
  return {
    detect(video) {
      context.drawImage(video, 0, 0, w, h)
      const pixels = context.getImageData(0, 0, w, h).data
      for (let i = 0; i < mask.length; i++) {
        const r = pixels[i * 4], g = pixels[i * 4 + 1], b = pixels[i * 4 + 2]
        const luma = 0.299 * r + 0.587 * g + 0.114 * b
        const cb = 128 + 0.564 * (b - luma), cr = 128 + 0.713 * (r - luma)
        const skin = luma > 23 && cb > 75 && cb < 132 && cr > 132 && cr < 181 && r > g
        mask[i] = skin ? (Math.abs(luma - previous[i]) > 14 ? 3 : 1) : 0
        previous[i] = luma
      }
      let best = 0, result: Pose | null = null
      for (let i = 0; i < mask.length; i++) {
        if (!mask[i]) continue
        let count = 0, sx = 0, sy = 0, score = 0
        const visit = (index: number) => {
          if (!mask[index]) return
          score += mask[index]
          mask[index] = 0
          queue[count++] = index
        }
        visit(i)
        for (let j = 0; j < count; j++) {
          const index = queue[j], x = index % w
          sx += x + 0.5
          sy += Math.floor(index / w) + 0.5
          if (x > 0) visit(index - 1)
          if (x + 1 < w) visit(index + 1)
          visit(index - w)
          visit(index + w)
        }
        if (count < 50 || count > w * h * 0.52 || score <= best) continue
        best = score
        result = pose(sx / count / w, sy / count / h, Math.sqrt(count) / h)
      }
      return result
    },
  }
}

export async function trackFace(
  video: HTMLVideoElement,
  signal: AbortSignal,
  receive: (pose: Pose | null) => void,
  unavailable: () => void,
) {
  let detector: Detector | undefined
  let timer = 0
  const release = () => {
    clearTimeout(timer)
    detector?.close?.()
    detector = undefined
  }
  signal.addEventListener('abort', release, { once: true })

  // Fall back even if a CDN is hanging. Dispose of a late WASM task as well.
  const pending = mediaPipe(signal).catch(() => undefined)
  const timeout = new Promise<undefined>((resolve) => {
    timer = window.setTimeout(() => resolve(undefined), 6000)
    signal.addEventListener('abort', () => resolve(undefined), { once: true })
  })
  detector = await Promise.race([pending, timeout])
  clearTimeout(timer)
  if (!detector) void pending.then((late) => late?.close?.())
  if (signal.aborted) return release()

  const fallbacks = [nativeDetector, motionDetector]
  function fallback() {
    release()
    while (!detector && fallbacks.length) {
      try {
        detector = fallbacks.shift()!()
      } catch {
        // A browser can expose FaceDetector but lack the underlying service.
      }
    }
    if (!detector) unavailable()
  }
  if (!detector) fallback()
  let lastFrame = -1
  let lastVideoTime = 0
  async function tick() {
    if (signal.aborted || !detector) return
    const now = performance.now()
    try {
      if (video.readyState >= 2 && video.currentTime !== lastFrame) {
        lastFrame = video.currentTime
        lastVideoTime = now
        const result = await detector.detect(video, now)
        if (!signal.aborted) receive(result)
      } else if (now - lastVideoTime > 250) {
        receive(null)
      }
    } catch {
      if (!signal.aborted) fallback()
    }
    // One inference in flight at a time, at most ~25 fps.
    if (!signal.aborted) timer = window.setTimeout(tick, Math.max(0, 40 - (performance.now() - now)))
  }
  void tick()
}
