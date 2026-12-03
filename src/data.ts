// Digital Edition data model + demo persistence (localStorage).
import de0 from './assets/de0.webp'
import de1 from './assets/de1.webp'
import de2 from './assets/de2.webp'
import de3 from './assets/de3.webp'
import de4 from './assets/de4.webp'
import de5 from './assets/de5.webp'
import de6 from './assets/de6.webp'
import de7 from './assets/de7.webp'
import de8 from './assets/de8.webp'
import de9 from './assets/de9.webp'
import de10 from './assets/de10.webp'
import lv0 from './assets/lv0.svg'
import lv1 from './assets/lv1.svg'
import lv2 from './assets/lv2.svg'
import lv3 from './assets/lv3.svg'
import lv4 from './assets/lv4.svg'
import lv5 from './assets/lv5.svg'
import lv6 from './assets/lv6.svg'
import lv7 from './assets/lv7.svg'
import lv8 from './assets/lv8.svg'
import lv9 from './assets/lv9.svg'
import lv10 from './assets/lv10.svg'

export const DE_IMAGES = [de0, de1, de2, de3, de4, de5, de6, de7, de8, de9, de10]
export const LV_BADGES = [lv0, lv1, lv2, lv3, lv4, lv5, lv6, lv7, lv8, lv9, lv10]
/** right inset (%) of the "LV. xx" vector inside the badge, per level (from Figma) */
export const LV_RIGHT = [16.45, 10.33, 4.01, 3.93, 2.75, 3.97, 3.19, 4.03, 3.05, 3.19, 9.63]

/** kind: 'round' = price set by a round (Multiple Edit / seed), 'single' = Single Edit on one DE. time = ISO UTC. */
export type HistoryEntry = { time: string; price: number; round: number; kind: 'round' | 'single' }

export type DigitalEdition = {
  level: number
  price: number // USD price that is live right now (kept in sync by syncLive)
  bdr: number // Basic daily rewards (ATOK)
  tier: number // Referral tier apply
  discount: number // %
  image?: string // custom uploaded image (data URL); falls back to DE_IMAGES
  history: HistoryEntry[] // may contain one future (scheduled) 'round' entry
}

/** Round N prices = Original price × (N + 1). Countdown starts at kickoff (00:00 UTC) and runs `days` days;
 *  when it reaches zero the round goes live. Round 1 is live from the seed date. */
export type Round = { round: number; kickoff: string; days: number; liveAt: string }

export type CmsState = { rounds: Round[]; editions: DigitalEdition[] }

const SEED_TIME = '2024-10-17T09:17:00.000Z' // 16:17 GMT+7
const BASE_PRICE = [50, 100, 200, 400, 800, 1600, 3200, 6400, 12800, 25600, 51200]
const BDR = [0.72, 1.09, 2.17, 4.35, 8.7, 17.39, 34.78, 69.57, 139.13, 278.26, 556.52]
const TIER = [1, 3, 5, 10, 15, 20, 25, 30, 35, 40, 50]

export const multiplierOf = (round: number) => round + 1

export function seedState(): CmsState {
  return {
    rounds: [{ round: 1, kickoff: SEED_TIME.slice(0, 10), days: 0, liveAt: SEED_TIME }],
    editions: BASE_PRICE.map((price, level) => ({
      level,
      price,
      bdr: BDR[level],
      tier: TIER[level],
      discount: level * 2,
      history: [{ time: SEED_TIME, price, round: 1, kind: 'round' as const }],
    })),
  }
}

const KEY = 'atok.cms.digital-edition.v2'

export function loadState(): CmsState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as CmsState
      if (s && Array.isArray(s.editions) && s.editions.length === 11 && Array.isArray(s.rounds)) return s
    }
  } catch {
    /* ignore */
  }
  return seedState()
}

export function saveState(s: CmsState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage full / unavailable – demo keeps working in memory */
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

/** Level 0 is the free starter DE: its price is fixed and not part of round price updates. */
export const isFixedPrice = (level: number) => level === 0

export const nowIso = () => new Date().toISOString()
const t = (iso: string) => new Date(iso).getTime()

/** Live round at `now` and the scheduled one (if any). */
export function roundStatus(s: CmsState, now: number) {
  const live = [...s.rounds].reverse().find((r) => t(r.liveAt) <= now) ?? s.rounds[0]
  const next = s.rounds.find((r) => t(r.liveAt) > now)
  return { live, next }
}

/** History entries that are already effective at `now`. */
export const effective = (de: DigitalEdition, now: number) => de.history.filter((h) => t(h.time) <= now)

/** Live price of a DE at `now`. */
export function livePrice(de: DigitalEdition, now: number) {
  const e = effective(de, now)
  return e.length ? e[e.length - 1].price : de.history[0].price
}

/** Keep `price` equal to the live price (scheduled rounds kick in on their own). */
export function syncLive(s: CmsState, now: number): CmsState {
  let changed = false
  const editions = s.editions.map((de) => {
    const p = livePrice(de, now)
    if (p === de.price) return de
    changed = true
    return { ...de, price: p }
  })
  return changed ? { ...s, editions } : s
}

/** Local date + time for an ISO timestamp. */
export const splitTime = (iso: string) => {
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}` }
}

/** "30D : 23H: 59M: 30S" (design format) */
export function fmtCountdown(ms: number) {
  const x = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(x / 86400)
  const h = Math.floor((x % 86400) / 3600)
  const m = Math.floor((x % 3600) / 60)
  const sec = x % 60
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d}D : ${p(h)}H: ${p(m)}M: ${p(sec)}S`
}

export const fmtUsd = (n: number) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 2 })
export const fmtNum = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 })
export const fmtPlain = (n: number) => String(Number(n.toFixed(4)))
export const round2 = (n: number) => Math.round(n * 100) / 100

/** Price entry of a level as of the end of a given round (only effective entries). */
export function entryAtRound(de: DigitalEdition, round: number, now: number) {
  const e = effective(de, now).filter((h) => h.round <= round)
  return { cur: e[e.length - 1], prev: e.length > 1 ? e[e.length - 2] : undefined }
}
