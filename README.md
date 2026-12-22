# Bitcoin Miner 3D

A playable, procedural Three.js showcase based on the supplied Fumb Games screenshots. Each reload starts a fresh demo with five active floors and two managers. Coins and sats are simulated in memory.

## Run locally

Use Node 22.12 or newer and a browser with WebGL 2.

```sh
npm install
npm run dev
```

Run `npm run build` to type-check and bundle, then `npm run preview` to serve the result. Copy the contents of `dist/` to any static HTTP host. The bundle uses relative URLs, including at nested paths. All art and sounds are generated in code. The two typefaces are bundled locally.

## Showcase controls

| Action | Control |
| --- | --- |
| Orbit and tilt | Drag with one finger or the left mouse button |
| Zoom | Pinch or use the scroll wheel |
| Pan | Drag with two fingers or the right mouse button |
| Reset camera | Double-click the scene or select Diorama 3/4 |
| Strike | Press Space or tap the pickaxe |
| Upgrade or unlock | Tap a rig, a floor sign, or Floors |
| Recruit | Tap a pedestal or Managers, then choose a floor and a character |
| Hide or restore the HUD | Press H or use the eye button, then tap the scene to restore |
| Close a panel | Press Escape or tap the close button |

X2 Income stays active until toggled off. Power Surge triples coin speed for 12 seconds. Replaced managers can be reassigned for free. The first tap or keypress enables the Web Audio synthesizer.

## Head Track 3D

On localhost or HTTPS, select **Head Track 3D** (the framed head in the camera presets) and allow camera access. The first face sets the center. Move left or right to peek around the mine, raise your head to look down, or lean closer to zoom. Dragging, zooming and all five presets still work.

Use **Recenter** to change your neutral pose. Choose **Subtle**, **Normal** (default) or **Deep** for the amount of parallax. A green box follows your face in the mirrored preview. Tap the preview to hide or show it. Press Escape, **×** or the Head Track button to stop the camera and restore the orthographic view.

Tracking starts off. After permission, the browser loads MediaPipe Tasks Vision and BlazeFace from this site. Frames stay on your device. The status strip shows the active detector. MediaPipe tries GPU first, then CPU. If both fail, check the console for warnings. **Native detector** uses the browser's face detector and **Basic tracker** estimates position from skin tone and motion.

When upgrading `@mediapipe/tasks-vision`, replace `public/mediapipe/wasm/` with the installed package's `wasm/` directory so the JS and WASM versions match.

## Browser console

```js
const demo = window.__BM_DEMO__
demo.setCameraPreset('piggy') // diorama, front, piggy, deep, orbit
demo.triggerPickaxe()
demo.triggerPowerSurge()
demo.setManagersModalOpen(true)
demo.setManagersModalOpen(false)
demo.setHudVisible(false)
demo.setHudVisible(true)
demo.setHeadTrackPreview(-0.8, 0, 0) // No camera. Positive x, y, z mean right, up, closer.
demo.setHeadTrackPreview(0, 0, 0) // Centered, still simulated
demo.getHeadTrackState() // enabled, simulated, status, tracker, delegate, offset, strength
demo.setHeadTrackEnabled(false) // Use true for the webcam
```

## Source guide

- `src/main.ts`, `world.ts`, and `contact.ts` run the animation loop, camera, lighting, and post-processing.
- `src/headTrack.ts` manages camera access, calibration and smoothing. `faceTracker.ts` loads on demand for face detection.
- `src/surface.ts`, `mine.ts`, `crew.ts`, and `flow.ts` build and animate the scene.
- `src/shapes.ts`, `textures.ts`, and `sky.ts` create and batch the models and textures.
- `src/game.ts` and `data.ts` contain the economy and progression.
- `src/hud.ts`, `icons.ts`, `styles.css`, and `audio.ts` provide the controls and feedback.
