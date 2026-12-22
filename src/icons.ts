// Hand-built SVG ornaments scale sharply on high-DPI HUDs.
const svg = (contents: string, view = '0 0 100 100') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" aria-hidden="true">${contents}</svg>`
const defs = (id: string, ...colors: string[]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const glint = (x: number, y: number, s: number) =>
  `<path fill="white" d="M0 -12 Q1 -1 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -1 0 -12" transform="translate(${x} ${y}) scale(${s})"/>`
export const mini = (id: string) => {
  const paths: Record<string, string> = {
    cube: '<path d="M12 2 22 7.4v10L12 23 2 17.4v-10z M2 7.4 12 13 22 7.4M12 13v10 M7 4.7l10 5.4"/>',
    front: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M2 9h20M2 15h20M8 9v6m8 0v6M13 3v6"/>',
    deep: '<path d="m2 6 10-4 10 4-10 4zM2 11l10 4 10-4M2 16l10 5 10-5"/>',
    pig: '<path d="M4 11c0-4 4-6 8-6l6-2v4l2 3h2v6l-3 1-1 4h-3l-1-3H9l-1 3H5l-1-6v-4q-3 1-3-2M9 8h4M17 11h.2"/>',
    orbit: '<ellipse cx="12" cy="12" rx="6" ry="9"/><path d="M4 8q-6 6 4 8t14-4M18 10l4 1 1 4"/>',
    head: '<path d="M2 7V5q0-3 3-3h2m10 0h2q3 0 3 3v2m0 10v2q0 3-3 3h-2M7 22H5q-3 0-3-3v-2"/><circle cx="12" cy="9" r="3.5"/><path d="M6 18q1-3.8 6-3.8t6 3.8"/>',
    sound: '<path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8M19 5q6 7 0 14"/>',
    mute: '<path d="M2 9h4l6-5v16l-6-5H2z" fill="currentColor"/><path d="m16 10 6 6m0-6-6 6"/>',
    eye: '<path d="M2 12c5-10 15-10 20 0-5 10-15 10-20 0Z"/><circle cx="12" cy="12" r="3.1"/>',
    close: '<path d="m6 6 12 12M6 18 18 6" stroke-width="4"/>',
    check: '<path d="m4 12 5 5 11-11" stroke-width="3.4"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    focus: '<circle cx="12" cy="12" r="7.5"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',
    down: '<path d="m6 9 6 6 6-6" stroke-width="3.4"/>',
  }
  return svg(
    `<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.15">${paths[id]}</g>`,
    '0 0 24 24',
  )
}
export function axe(id: string) {
  return svg(`<defs>${defs(id + 's', '#feffff', '#a9dafb', '#45639d')}${defs(id + 'w', '#ffcc71', '#d5761c', '#97361b')}${defs(id + 'a', '#fff497', '#ffc72b', '#fa7011')}</defs>
  <g stroke="#301d30" stroke-width="4.5" stroke-linejoin="round">
  <path d="M11 81L71 15L83 27L21 93Q11 94 11 81Z" fill="url(#${id}w)"/>
  <path d="M15 83L70 23" stroke="#ffc468" stroke-width="3"/>
  <path d="M20 74L29 83 M25 68L34 77 M30 63L39 72 M35 58L44 67" stroke="#762f21" stroke-width="3"/>
  <path d="M37 55L47 65L52 59L42 50Z" fill="#ffca1b"/>
  <path d="M16 16Q38 9 65 25Q95 45 88 83L75 63L59 44L33 24Z" fill="url(#${id}s)"/>
  <path d="M16 16L35 19L62 32L81 52L88 83L76 64L58 45L33 24Z" fill="#627db2" stroke-width="2.2"/>
  <path d="M22 16Q45 12 65 28Q83 40 87 68L80 47L62 30L36 19Z" fill="white" stroke="none"/>
  <path d="M40 34L57 16L77 35L60 54Z" fill="url(#${id}a)"/>
  <path d="M44 34L57 21L71 34L57 27Z" fill="#fff897" stroke="none"/>
  <circle cx="58" cy="35" r="5" fill="#ff9620" stroke="#8f440d" stroke-width="2.5"/>
  </g>${glint(26, 16, 1.1)}${glint(83, 45, 0.8)}${glint(56, 72, 0.6)}`)
}
export const logo = svg(
  `<defs>${defs('titleA', '#fff898', '#ffcd19', '#ff9817')}${defs('titleB', '#ffffff', '#ffffff', '#bddbf6')}</defs>
  <g transform="translate(13 8) skewX(-8)" font-family="Lilita One" stroke-linejoin="round" text-anchor="middle">
  ${['BITCOIN', 'MINER']
    .map((word, i) => {
      const t = `<text x="116" y="${i ? 110 : 56}" font-size="${i ? 70 : 66}" letter-spacing="-1" textLength="${i ? 194 : 223}" lengthAdjust="spacingAndGlyphs">${word}</text>`
      return `<g transform="translate(0 7)" stroke="#0c1637" stroke-width="13">${t}</g><g stroke="#101d3a" stroke-width="13">${t}</g><g transform="translate(0 4)" stroke="${i ? '#528dce' : '#ce5605'}" stroke-width="2">${t}</g><g stroke="${i ? '#ffffff' : '#ffed74'}" stroke-width="1.5" fill="url(#title${i ? 'B' : 'A'})">${t}</g>`
    })
    .join('')}</g>${glint(49, 23, 1)}${glint(194, 76, 0.82)}`,
  '-2 0 261 140',
)
export function coin(id: string, btc = false) {
  return svg(`<defs>${defs(id, btc ? '#ffcc26' : '#fff97a', btc ? '#ff930e' : '#ffdc0e', btc ? '#f4660f' : '#ffab01')}</defs>
  <g stroke-linejoin="round" transform="rotate(15,50,50)">
  <circle cx="50" cy="53" r="44" fill="#bf5601" stroke="#361e1b" stroke-width="6"/>
  <circle cx="50" cy="47" r="43" fill="url(#${id})" stroke="#ffdf47" stroke-width="4"/>
  <circle cx="50" cy="47" r="34" fill="none" stroke="#e18b01" stroke-width="4"/>
  <path d="M18 43A33 33 0 0 1 77 27" stroke="#fffda9" fill="none" stroke-width="4"/>
  ${btc ? '<path d="M29 27h26c18 0 18 20 8 21 14 6 8 22-7 22H29v-7h5V34h-5Zm16 7v11h7c10 0 9-11 0-11Zm0 17v12h9c10 0 10-12 0-12Z" fill="white" fill-rule="evenodd"/><path d="M42 21v8m12-8v8M42 68v8m12-8v8" stroke="white" stroke-width="5"/>' : '<path fill="#fff480" d="M23 45L45 21H59L25 56Z M29 62L67 24L72 28L33 67Z"/>'}
  </g>${glint(20, 19, 1.16)}`)
}
export const trophy = svg(`<defs>${defs('cup', '#fff96e', '#ffb308', '#f08300')}</defs>
  <g stroke-linejoin="round" stroke="#73370e" stroke-width="5">
  <path d="M28 21H7Q6 54 34 54H67Q93 54 93 21H72" stroke="#70380d" stroke-width="13" fill="none"/>
  <path d="M28 21H7Q6 54 34 54H67Q93 54 93 21H72" stroke="#ffc422" stroke-width="7" fill="none"/>
  <path d="M45 47H55V66L68 78H32L45 66Z" fill="#ffb400"/>
  <path d="M21 9H79L75 39Q69 62 50 62Q31 62 25 39Z" fill="url(#cup)"/>
  <path d="M24 13H75" stroke="#fff499"/>
  <path d="M32 76H68L73 92H27Z" fill="#94491b"/>
  <path d="M37 84H63" stroke="#ffde4e" stroke-width="7"/>
  <path d="M50 19L55 29L67 31L58 39L60 50L50 45L40 50L42 39L33 31L45 29Z" fill="#fffbc5" stroke="#eb8902" stroke-width="2"/></g>
  ${glint(19, 12, 0.95)}`)
export const bolt = svg(`<defs>${defs('boltGlow', '#ffff89', '#ffdf07', '#ff8600')}</defs>
  <path d="M50 6L13 57L45 57L33 96L88 34L57 34L75 6Z" fill="url(#boltGlow)" stroke="#442429" stroke-width="8" stroke-linejoin="round"/>
  <path d="M50 6L13 57L45 57L33 96L88 34L57 34L75 6Z" fill="url(#boltGlow)" stroke="#fffbac" stroke-width="3" stroke-linejoin="round"/>
  ${glint(23, 30, 0.75)}${glint(80, 62, 0.83)}`)
export const stack = svg(`<defs>${defs('cash', '#fffa70', '#ffca12', '#ff9c00')}</defs>
  <g stroke-linejoin="round" stroke="#843b09" stroke-width="3">
  ${[
    [61, 69],
    [61, 55],
    [61, 41],
    [61, 27],
    [61, 13],
    [34, 78],
    [34, 64],
    [34, 50],
  ]
    .map(
      ([x, y]) =>
        `<g transform="translate(${x} ${y})"><path d="M-27 0V12C-26 26 26 26 27 12V0Z" fill="#ffa000"/><path d="M-13 6v12m6-10v12M18 7v10" stroke="#ffd623" stroke-width="4"/><ellipse rx="27" ry="10" fill="url(#cash)"/></g>`,
    )
    .join('')}</g>
  ${glint(48, 13, 0.978)}${glint(85, 42, 0.84)}`)
export const layers =
  svg(`<defs>${defs('up', '#afff3b', '#3cdd10', '#059751')}${defs('rock', '#f8a840', '#ab4320')}</defs>
  <g stroke="#15182e" stroke-width="5" stroke-linejoin="round">
  <path fill="url(#rock)" d="M6 56L50 37L94 56V79L50 97L6 79Z"/>
  <path fill="#923e24" d="M94 56L50 76V97L94 79Z"/>
  <path fill="#85f22e" d="M6 56L50 37L94 56L50 76Z"/>
  <path fill="#f6cb61" stroke="none" d="M13 68l10 4v7l-10-4zM32 79l8 3v7l-8-3z"/>
  <path d="M49 3L84 28V46L49 22L16 46V28Z" fill="url(#up)"/>
  <path d="M49 29L84 54V70L49 48L16 70V54Z" fill="url(#up)"/>
  <path d="M21 29L49 9L77 29 M21 55L49 35L77 55" fill="none" stroke="#faff8f" stroke-width="4"/>
  </g>${glint(80, 28, 0.8)}`)
