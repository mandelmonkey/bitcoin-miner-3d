import type { World } from './world'
import { coinImages } from './textures'
import { fmt, floors, managers, presets } from './data'
import { axe, bolt, coin, layers, logo, mini, stack, trophy } from './icons'
import { Sounds } from './audio'
import { Game } from './game'
import { strengths, type HeadTrack } from './headTrack'

declare global {
  interface Window {
    __BM_DEMO__: {
      setCameraPreset: (id: string) => void
      triggerPowerSurge: () => void
      triggerPickaxe: () => void
      setManagersModalOpen: (open: boolean) => void
      setHudVisible: (visible: boolean) => void
      setHeadTrackPreview: (x: number, y: number, z: number) => void
      setHeadTrackEnabled: (enabled: boolean) => void
      getHeadTrackState: () => HeadTrack['state']
    }
  }
}
export function hud(game: Game, world: World) {
  const audio = new Sounds()
  game.sfx = (effect) => audio.play(effect)
  const unlock = () => audio.unlock()
  window.addEventListener('pointerdown', unlock, { once: true })
  window.addEventListener('keydown', unlock, { once: true })
  const get = (s: string) => document.querySelector<HTMLElement>(s)!
  const hud = get('#hud')
  const images = world.getPortraits()
  const icons = coinImages.map((c) => c.toDataURL())
  const disk = (i: number) => `<img class="disc" src="${icons[i]}" alt="">`
  const price = (n: number) => `<i class="money"></i>${fmt(n)}`
  const title = (s: string) =>
    `<div class="title-bar">${s}<button class="close" aria-label="Close">${mini('close')}</button></div>`
  hud.innerHTML = `
    <div class="brand" aria-label="Bitcoin Miner">${logo}</div>
    <div class="resources">
      <div class="metric coins"><i>${coin('goldDisc')}</i><div><b id="balance"></b><em id="income"></em></div></div>
      <div class="metric bitcoin"><i>${coin('btcDisc', true)}</i><div><b id="sats"></b><em>SATS</em></div></div>
      <div class="mission"><i>${trophy}</i><div class="mission-inner"><div><span>Tap to mine</span><strong id="objective"></strong></div><div class="meter"><div id="progress"></div></div></div></div>
    </div>
    <div class="options">
      <button id="audio" class="tool" title="Mute sound" aria-label="Mute sound">${mini('sound')}</button>
      <button id="hide" class="tool" title="Hide HUD (H)" aria-label="Hide HUD (H)">${mini('eye')}</button>
    </div>
    <nav class="presets" aria-label="Camera presets">
      ${presets.map(([id, label, icon], i) => `<button data-camera="${id}" class="${!i ? 'selected' : ''}" aria-label="${label}" title="${label}">${mini(icon)}<span>${label}</span></button>`).join('')}
      <button id="head-toggle" aria-label="Head Track 3D" title="Head Track 3D · Use camera" aria-pressed="false" aria-controls="head-controls">
        ${mini('head')}<span>Head Track 3D</span>
      </button>
      <section id="head-controls" aria-label="Head Track 3D" hidden>
        <div class="head-header">
          <div id="head-status" role="status">
            <div><span id="head-message"></span><small id="head-tracker"></small></div>
          </div>
          <button id="head-off" aria-label="Turn off Head Track 3D" title="Turn off Head Track 3D">${mini('close')}</button>
        </div>
        <div class="head-options" hidden>
          <button id="head-pip" aria-label="Camera preview" title="Hide camera preview" aria-pressed="true">
            ${mini('eye')}
            <svg class="head-lock" preserveAspectRatio="xMidYMid slice" aria-hidden="true" hidden>
              <rect fill="none" stroke="#72ff99" stroke-width="1.25" vector-effect="non-scaling-stroke"/>
            </svg>
          </button>
          <button id="head-center" title="Set current head position as center">${mini('focus')} Recenter</button>
          <div class="head-depth" role="group" aria-label="Depth">
            ${Object.keys(strengths).map((s) => `<button data-depth="${s}" title="${s} depth" aria-pressed="${s === 'Normal'}">${s}</button>`).join('')}
          </div>
        </div>
      </section>
    </nav>
    <div class="side">
      <button class="floors panel-button"><div>${layers}</div><span>Floors</span><b>!</b></button>
      <button class="managers panel-button"><div><img src="${images[0]}" alt=""></div><span>Managers</span></button>
    </div>
    <div class="actions">
      <button id="double" class="action" aria-pressed="false">${stack}<span>X2 Income</span></button>
      <button id="strike" title="Mine (Space)" aria-label="Mine (Space)">${axe('ax')}<div class="meter"><div id="combo"></div></div></button>
      <button id="surge" class="action">${bolt}<span>Power Surge</span></button>
    </div>
    <aside class="drawer panel" hidden>${title('Mine Floors')}<div class="floor-list"></div></aside>
    <div class="shade" hidden>
      <section class="recruit panel" role="dialog" aria-modal="true" aria-label="Manager Recruitment">
        ${title('Manager Recruitment')}
        <div class="assign">Assign to <label><select aria-label="Assign to floor"></select>${mini('down')}</label></div>
        <div class="cards"></div>
      </section>
    </div>
    <div role="status" id="toast"></div>
    <div class="overdrive"></div>`
  const drawer = get('.drawer'),
    shade = get('.shade'),
    audioBtn = get('#audio')
  const head = world.head
  const toggle = get('#head-toggle')
  const strip = get('#head-controls')
  const status = get('#head-status')
  const message = get('#head-message')
  const tracker = get('#head-tracker')
  const pip = get('#head-pip')
  const recenter = get('#head-center') as HTMLButtonElement
  const lock = pip.querySelector<SVGSVGElement>('.head-lock')!
  const box = lock.querySelector('rect')!
  pip.insertBefore(head.video, lock)
  // The SVG shares the video's center crop and horizontal mirror.
  head.video.addEventListener('resize', () => {
    lock.setAttribute('viewBox', `0 0 ${head.video.videoWidth} ${head.video.videoHeight}`)
  })
  head.onFace = (face) => {
    lock.toggleAttribute('hidden', !face)
    if (!face) return
    box.setAttribute('x', String(face.x))
    box.setAttribute('y', String(face.y))
    box.setAttribute('width', String(face.width))
    box.setAttribute('height', String(face.height))
  }
  head.onChange = () => {
    const tracking = head.status === 'Tracking'
    toggle.setAttribute('aria-pressed', String(head.enabled))
    toggle.title = head.enabled ? 'Turn off Head Track 3D' : 'Head Track 3D · Use camera'
    strip.hidden = !head.enabled
    message.textContent = head.simulated ? 'Simulated' : head.status
    tracker.textContent = head.tracker?.delegate ? `MediaPipe · ${head.tracker.delegate}` : head.tracker?.name ?? ''
    status.title = head.tracker && !head.tracker.delegate ? 'MediaPipe unavailable. Using a fallback detector.' : ''
    status.classList.toggle('live', tracking)
    status.classList.toggle('error', !head.active && head.status !== 'Starting camera…')
    get('.head-options').hidden = !head.active
    pip.hidden = head.simulated
    recenter.disabled = !tracking
  }
  window.addEventListener('pagehide', () => head.setEnabled(false))
  let visible = true,
    toastTimer = 0
  game.toast = (message) => {
    get('#toast').textContent = message
    get('#toast').classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = window.setTimeout(() => get('#toast').classList.remove('show'), 2050)
  }
  const floorList = get('.floor-list')
  function showFloors(open: boolean) {
    world.setDrawer(open)
    drawer.hidden = !open
    hud.classList.toggle('floors-open', open)
    if (!open) return
    shade.hidden = true
    floorList.innerHTML = floors
      .map((f, i) => {
        const l = game.levels[i],
          m = game.crew[i]
        return `<div class="floor-row ${!l ? 'locked' : ''}">
        <button class="go" data-floor="${i}" title="View ${f.name}">
          ${disk(i)}<span>${f.id}<small>${l ? 'Lv. ' + l + ' · ' + fmt(game.value(i)) + '/coin' : 'Floor ' + (i + 1) + ' locked'}</small></span>
        </button>
        ${l ? `<button class="assign-btn" data-assign="${i}" title="${m === -1 ? 'Assign manager' : managers[m].name}">${m === -1 ? '+' : '<img src="' + images[m] + '" alt="">'}<small>${m === -1 ? '' : managers[m].boost + '×'}</small></button>` : ''}
        <button class="green upgrade" data-upgrade="${i}">${l ? 'Upgrade' : 'Unlock'}<span>${price(game.price(i))}</span></button>
      </div>`
      })
      .join('')
  }
  const select = get('.assign select') as HTMLSelectElement
  function modal(open: boolean, floor = -1) {
    shade.hidden = !open
    if (!open) return
    showFloors(false)
    const free = game.crew.findIndex((m, i) => m === -1 && game.levels[i] > 0)
    const selected = floor !== -1 ? floor : Math.max(0, free)
    select.innerHTML = floors
      .slice(0, game.open)
      .map(
        (f, i) =>
          `<option value="${i}" ${i === selected ? 'selected' : ''}>Floor ${i + 1} · ${f.id}${game.crew[i] === -1 ? '' : ' · ' + managers[game.crew[i]].name}</option>`,
      )
      .join('')
    roster()
  }
  select.addEventListener('change', roster)
  function roster() {
    const target = game.crew[Number(select.value)]
    get('.cards').innerHTML = managers
      .map((m, i) => {
        const assigned = game.crew.indexOf(i)
        const bench = game.available[i] > 0
        const action =
          target === i ? 'Assigned' : bench ? 'Assign' : target === -1 ? 'Recruit & Assign' : 'Hire & Replace'
        return `<article class="card ${m.rarity}">
        <h2>${m.name}</h2>
        <div class="portrait"><img src="${images[i]}" alt="${m.name}"><b>×${m.boost}</b></div>
        <div class="rarity">${m.rarity}</div>
        <button class="green recruit-btn" data-recruit="${i}" ${target === i ? 'disabled' : ''}>
          ${action}<span>${target === i ? '' : bench ? 'Available' : price(m.cost)}</span>
        </button>
        ${assigned !== -1 ? `<div class="assigned" title="On floor ${assigned + 1}">${mini('check')}</div>` : ''}
      </article>`
      })
      .join('')
  }
  function showHud(show: boolean) {
    visible = show
    world.setHud(show)
    if (!show) {
      modal(false)
      showFloors(false)
    }
    hud.hidden = !show
    get('#popups').hidden = !show
  }
  function pick() {
    game.strike()
    get('#strike').animate(
      [{ transform: 'scale(.9) translateY(5px)' }, { transform: 'scale(1.055)' }, { transform: 'none' }],
      { duration: 205, easing: 'ease-out' },
    )
  }
  function power() {
    game.power()
  }
  hud.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (target === shade) {
      modal(false)
      return
    }
    const btn = target.closest('button')
    if (!btn) return
    const data = btn.dataset
    if (data.camera) world.setCameraPreset(data.camera)
    if (btn === toggle) head.setEnabled(!head.enabled)
    if (btn.id === 'head-off') {
      head.setEnabled(false)
      toggle.focus({ preventScroll: true })
    }
    if (btn === pip) {
      const show = pip.getAttribute('aria-pressed') !== 'true'
      pip.setAttribute('aria-pressed', String(show))
      pip.title = show ? 'Hide camera preview' : 'Show camera preview'
    }
    if (btn === recenter) head.recenter()
    if (data.depth) {
      head.strength = data.depth as keyof typeof strengths
      strip.querySelectorAll('[data-depth]').forEach((el) => el.setAttribute('aria-pressed', String(el === btn)))
    }
    if (btn.id === 'hide') showHud(false)
    if (btn.id === 'audio') {
      audio.toggle()
      audioBtn.innerHTML = mini(audio.muted ? 'mute' : 'sound')
      audioBtn.title = audio.muted ? 'Enable sound' : 'Mute sound'
      audioBtn.setAttribute('aria-label', audioBtn.title)
    }
    if (btn.id === 'strike') pick()
    if (btn.id === 'surge') power()
    if (btn.id === 'double') {
      game.double = !game.double
      game.sfx('coin')
      btn.setAttribute('aria-pressed', String(game.double))
      btn.querySelector('span')!.textContent = game.double ? 'X2 Active' : 'X2 Income'
      if (!drawer.hidden) showFloors(true)
    }
    if (btn.matches('.close')) {
      showFloors(false)
      modal(false)
    }
    if (btn.matches('.managers')) modal(true)
    if (btn.matches('.floors')) showFloors(drawer.hidden)
    if (data.upgrade) {
      const i = Number(data.upgrade)
      const y = floorList.scrollTop
      if (game.upgrade(i)) {
        world.focusFloor(i)
        showFloors(true)
        floorList.scrollTop = y
        if (innerWidth < 1100) showFloors(false)
      }
    }
    if (data.floor) {
      world.focusFloor(Number(data.floor))
      showFloors(false)
    }
    if (data.assign) modal(true, Number(data.assign))
    if (data.recruit) {
      const i = Number(select.value)
      if (game.recruit(Number(data.recruit), i)) {
        modal(false)
        world.focusFloor(i)
      }
    }
  })
  world.observeCamera((id) => {
    hud
      .querySelectorAll<HTMLElement>('[data-camera]')
      .forEach((el) => el.classList.toggle('selected', el.dataset.camera === id))
  })
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyH' && !e.repeat) showHud(!visible)
    if (e.key === 'Escape') {
      if (head.enabled) head.setEnabled(false)
      modal(false)
      showFloors(false)
      showHud(true)
    }
    const headControl = e.target === toggle || (e.target instanceof Node && strip.contains(e.target))
    if (e.code === 'Space' && shade.hidden && e.target !== select && !headControl) {
      e.preventDefault()
      if (!e.repeat) pick()
    }
  })
  // Restore the overlay with a tap on the unobstructed canvas.
  const canvas = get('#world')
  let downX = 0,
    downY = 0
  canvas.addEventListener('pointerdown', (e) => {
    downX = e.clientX
    downY = e.clientY
  })
  canvas.addEventListener('pointerup', (e) => {
    if (Math.hypot(downX - e.clientX, downY - e.clientY) > 5) return
    if (!visible) {
      showHud(true)
      return
    }
    if (!drawer.hidden) {
      showFloors(false)
      return
    }
    const hit = world.pickFloor(e.clientX, e.clientY)
    if (!hit) return
    if (hit.crew) modal(true, hit.i)
    else {
      showFloors(true)
      const row = floorList.children[hit.i] as HTMLElement
      row.scrollIntoView({ block: 'nearest' })
      row.classList.add('focused')
    }
  })
  window.__BM_DEMO__ = {
    setCameraPreset: world.setCameraPreset,
    triggerPowerSurge: power,
    triggerPickaxe: pick,
    setManagersModalOpen: (b) => {
      if (b) showHud(true)
      modal(b)
    },
    setHudVisible: showHud,
    setHeadTrackPreview: (x, y, z) => head.setPreview(x, y, z),
    setHeadTrackEnabled: (enabled) => head.setEnabled(enabled),
    getHeadTrackState: () => head.state,
  }
  const balance = get('#balance'),
    income = get('#income'),
    sats = get('#sats'),
    obj = get('#objective'),
    bar = get('#progress'),
    combo = get('#combo'),
    surge = get('#surge span')
  const set = (el: HTMLElement, s: string) => {
    if (el.textContent !== s) el.textContent = s
  }
  return () => {
    if (!visible) return
    set(balance, fmt(game.balance))
    set(income, '+' + fmt(game.income) + '/s')
    set(sats, game.sats.toLocaleString('en-US'))
    set(obj, game.taps + ' / ' + game.target)
    bar.style.width = (100 * game.taps) / game.target + '%'
    combo.style.width = 100 * game.combo + '%'
    set(surge, game.surge > 0 ? 'Surge ' + Math.ceil(game.surge) + 's' : 'Power Surge')
    hud.classList.toggle('surging', game.surge > 0)
    const ready = floors.some((_, i) => game.balance >= game.price(i) && i <= game.open)
    get('.floors b').hidden = !ready
    if (!drawer.hidden)
      floorList
        .querySelectorAll<HTMLElement>('.upgrade')
        .forEach((el, i) => el.classList.toggle('expensive', game.balance < game.price(i) || i > game.open))
  }
}
