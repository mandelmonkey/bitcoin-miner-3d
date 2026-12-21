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
```

## Source guide

- `src/main.ts`, `world.ts`, and `contact.ts` run the animation loop, camera, lighting, and post-processing.
- `src/surface.ts`, `mine.ts`, `crew.ts`, and `flow.ts` build and animate the scene.
- `src/shapes.ts`, `textures.ts`, and `sky.ts` create and batch the models and textures.
- `src/game.ts` and `data.ts` contain the economy and progression.
- `src/hud.ts`, `icons.ts`, `styles.css`, and `audio.ts` provide the controls and feedback.
