import { gsap } from 'gsap'

/** One moment of the day. Numbers and colours are blended between moments. */
export type Sky = {
  top: string; mid: string; low: string
  sunY: number; sun: string; sunO: number
  moonY: number; moonO: number; moonGlow: number
  stars: number; motes: number
  cloud: string; cloudO: number
  hillFar: string; hillNear: string
}

const base: Sky = {
  top: '#05070f', mid: '#090d20', low: '#141333',
  sunY: 108, sun: '#ffe3ae', sunO: 0,
  moonY: 8, moonO: 0.85, moonGlow: 0.6,
  stars: 0.75, motes: 0,
  cloud: '#8c82b8', cloudO: 0.06,
  hillFar: '#0d1028', hillNear: '#070919',
}
const s = (o: Partial<Sky>): Sky => ({ ...base, ...o })

export const skies = {
  night: base,
  dawn: s({ top: '#c9c3e4', mid: '#f3c9d5', low: '#ffdfc2', sunY: 92, sunO: 0.9, moonO: 0, stars: 0.05, cloud: '#fff8f0', cloudO: 0.75, hillFar: '#e7b7c2', hillNear: '#c99bb0' }),
  morning: s({ top: '#cfe0f2', mid: '#fbe3da', low: '#fff0cf', sunY: 30, sun: '#fff1c4', sunO: 1, moonO: 0, stars: 0, cloud: '#ffffff', cloudO: 0.9, hillFar: '#ecc9bd', hillNear: '#cfa9a4' }),
  noon: s({ top: '#f6dcae', mid: '#fbe6c4', low: '#f8d3b4', sunY: 24, sun: '#fff6d8', sunO: 1, moonO: 0, stars: 0, motes: 1, cloud: '#fff8f0', cloudO: 0.55, hillFar: '#d9a983', hillNear: '#b98468' }),
  sunset: s({ top: '#5d3f7d', mid: '#b4567c', low: '#e58a68', sunY: 46, sun: '#ffd09a', sunO: 1, moonO: 0, stars: 0, motes: 0.35, cloud: '#f3a9b8', cloudO: 0.45, hillFar: '#8c3f68', hillNear: '#53274f' }),
  dusk: s({ top: '#2b1f56', mid: '#6d3b74', low: '#c4667a', sunY: 96, sun: '#ff9f7a', sunO: 0.85, moonO: 0.1, stars: 0.15, cloud: '#b07ab0', cloudO: 0.3, hillFar: '#43255a', hillNear: '#24163d' }),
  blue: s({ top: '#121638', mid: '#292044', low: '#4a3a7a', moonY: 40, moonO: 0.35, moonGlow: 0.3, stars: 0.45, cloud: '#8f7fc4', cloudO: 0.16, hillFar: '#201b47', hillNear: '#131130' }),
  deep: s({ top: '#0b0f27', mid: '#1b1740', low: '#2f2658', moonY: 30, moonO: 0.55, moonGlow: 0.45, stars: 0.75, cloudO: 0.09, hillFar: '#15143a', hillNear: '#0b0c24' }),
  midnight: s({ moonY: 17, moonO: 1, moonGlow: 1, stars: 1, cloudO: 0.14 }),
  lamp: s({ top: '#0c0b1c', mid: '#1d1430', low: '#4a2c3e', moonY: 14, moonO: 0.35, moonGlow: 0.3, stars: 0.5, cloudO: 0.05 }),
  birthday: s({ top: '#050817', mid: '#12113a', low: '#382660', moonY: 8, moonO: 1, moonGlow: 1.6, stars: 1, motes: 0.8, cloudO: 0.1 }),
}
export type SkyName = keyof typeof skies

export function mix(a: Sky, b: Sky, t: number): Sky {
  if (t <= 0) return a
  if (t >= 1) return b
  const out = {} as Record<string, unknown>
  for (const k in a) {
    const key = k as keyof Sky
    out[key] = gsap.utils.interpolate(a[key] as never, b[key] as never, t)
  }
  return out as Sky
}

/** Live values shared with the canvas, updated on every scroll frame. */
export const live = { stars: 0.75, motes: 0, finale: 0 }
