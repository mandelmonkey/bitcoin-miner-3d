// All detectors report unmirrored pixels in the video's intrinsic coordinate space.
export type FaceBox = { x: number; y: number; width: number; height: number }
type Delegate = 'GPU' | 'CPU'
export type Tracker =
  | { name: 'MediaPipe'; delegate: Delegate }
  | { name: 'Native detector' | 'Basic tracker'; delegate?: never }

type Detector = {
  detect: (video: HTMLVideoElement) => FaceBox | null | Promise<FaceBox | null>
  close?: () => void
}

async function mediaPipe(signal: AbortSignal, delegate: Delegate): Promise<Detector | undefined> {
  const { FaceDetector, FilesetResolver } = await import('@mediapipe/tasks-vision')
  if (signal.aborted) return
  const files = await FilesetResolver.forVisionTasks(new URL('./mediapipe/wasm', document.baseURI).href)
  if (signal.aborted) return
  const task = await FaceDetector.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: new URL('./mediapipe/blaze_face_short_range.tflite', document.baseURI).href,
      delegate,
    },
    canvas: delegate === 'GPU' ? document.createElement('canvas') : undefined,
    runningMode: 'VIDEO',
    minDetectionConfidence: 0.35,
  })
  let lastTs = -1
  return {
    detect(video) {
      lastTs = Math.max(lastTs + 1, Math.floor(performance.now()))
      for (const { boundingBox: box, keypoints = [] } of task.detectForVideo(video, lastTs).detections) {
        if (!box) continue
        // At low confidence, patterns can register as faces with the mouth
        // nearly level with the eyes. Allow a generous margin for head tilt.
        const [rightEye, leftEye, , mouth] = keypoints
        if (mouth && (mouth.y - (rightEye.y + leftEye.y) / 2) * video.videoHeight < box.height * 0.18) continue
        return { x: box.originX, y: box.originY, width: box.width, height: box.height }
      }
      return null
    },
    close: () => task.close(),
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
      return (await detector.detect(video))[0]?.boundingBox ?? null
    },
  }
}

// Last resort when both MediaPipe and native detection fail. Find connected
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
      let best = 0, result: FaceBox | null = null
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
        const size = Math.sqrt(count) / h * video.videoHeight
        result = {
          x: sx / count / w * video.videoWidth - size / 2,
          y: sy / count / h * video.videoHeight - size / 2,
          width: size,
          height: size,
        }
      }
      return result
    },
  }
}

const trackers: Tracker[] = [
  { name: 'MediaPipe', delegate: 'GPU' },
  { name: 'MediaPipe', delegate: 'CPU' },
  { name: 'Native detector' },
  { name: 'Basic tracker' },
]

export async function trackFace(
  video: HTMLVideoElement,
  signal: AbortSignal,
  onTracker: (tracker: Tracker | null) => void,
  receive: (face: FaceBox | null) => void,
) {
  // A slow first download or a frame without a face is not a detector failure.
  // Retry on CPU even if the GPU failed after initialization.
  for (const tracker of trackers) {
    if (signal.aborted) return
    const label = tracker.delegate ? `MediaPipe (${tracker.delegate})` : tracker.name
    let detector: Detector | undefined
    try {
      if (tracker.name === 'MediaPipe') detector = await mediaPipe(signal, tracker.delegate)
      else if (tracker.name === 'Native detector') detector = nativeDetector()
      else detector = motionDetector()
      if (signal.aborted || !detector) continue
      console.info(`[Head Track 3D] ${label} ready`)
      onTracker(tracker)

      // Limit to one inference at a time and ~30 fps. A live MediaStream can
      // keep delivering pixels even when currentTime is frozen or rounded.
      while (!signal.aborted) {
        const start = performance.now()
        const face = video.readyState >= 2 && video.videoWidth ? await detector.detect(video) : null
        if (signal.aborted) return
        receive(face)
        const delay = 1000 / 30 - (performance.now() - start)
        await new Promise((resolve) => setTimeout(resolve, Math.max(0, delay)))
      }
    } catch (error) {
      if (signal.aborted) return
      console.warn(`[Head Track 3D] ${label} failed during ${detector ? 'detection' : 'startup'}`, error)
      onTracker(null)
    } finally {
      // Also release a task whose initialization completed after toggle-off.
      try {
        detector?.close?.()
      } catch (error) {
        console.warn(`[Head Track 3D] Could not close ${label}`, error)
      }
    }
  }
}
