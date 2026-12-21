export const floors = [
  { id: 'SHIB', name: 'Shiba Inu', color: '#ff8b22', dark: '#bc2410', level: 12, value: 10200, cost: 48000 },
  { id: 'SOL', name: 'Solana', color: '#3fffd3', dark: '#8339ff', level: 9, value: 15300, cost: 76000 },
  { id: 'DOGE', name: 'Dogecoin', color: '#ffca23', dark: '#c0780c', level: 7, value: 22600, cost: 126000 },
  { id: 'ETH', name: 'Ethereum', color: '#b4baff', dark: '#484fdc', level: 5, value: 36400, cost: 212000 },
  { id: 'XRP', name: 'XRP', color: '#00dfff', dark: '#094b9e', level: 3, value: 56000, cost: 360000 },
  { id: 'LINK', name: 'Chainlink', color: '#578fff', dark: '#163cd0', level: 0, value: 88000, cost: 1800000 },
  { id: 'USDT', name: 'Tether', color: '#23ffc2', dark: '#02966b', level: 0, value: 144000, cost: 5200000 },
  { id: 'BTC', name: 'Bitcoin', color: '#ffb50e', dark: '#ee6900', level: 0, value: 252000, cost: 12500000 },
]
export const managers = [
  { name: 'Mad Scientist', rarity: 'Rare', boost: 1.5, color: '#4af4fd', cost: 75000 },
  { name: 'Phantom', rarity: 'Epic', boost: 2, color: '#bd84ff', cost: 220000 },
  { name: 'Dark Sorcerer', rarity: 'Epic', boost: 2.5, color: '#fb7bff', cost: 540000 },
  { name: 'Alien Crab', rarity: 'Rare', boost: 1.8, color: '#ff7041', cost: 145000 },
  { name: 'Cyber Doge', rarity: 'Legendary', boost: 3, color: '#7dff5b', cost: 1200000 },
  { name: 'Gold Whale', rarity: 'Legendary', boost: 4, color: '#ffcc34', cost: 2400000 },
]
export const presets = [
  ['diorama', 'Diorama 3/4', 'cube'],
  ['front', 'Classic Front', 'front'],
  ['piggy', 'Piggy Bank', 'pig'],
  ['deep', 'Deep Mine', 'deep'],
  ['orbit', 'Cinematic Orbit', 'orbit'],
] as const
export const floorY = (i: number) => -3.55 - 3.32 * i
export const fmt = (n: number) => {
  const e = Math.min(5, Math.floor(Math.log10(Math.max(n, 1)) / 3))
  const s = n / 1000 ** e
  return Number(s.toFixed(!e ? 0 : s >= 100 ? 0 : s >= 10 ? 1 : 2)) + ['', 'k', 'm', 'b', 't', 'q'][e]
}
let seed = 923
export function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) | 0
  return (seed >>> 0) / 4294967296
}
export function pick<T>(options: T[]) {
  return options[Math.floor(rand() * options.length)]
}
