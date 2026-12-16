import { useSyncExternalStore } from 'react'

export const KAPASIA_STAND = 'কাপাসিয়া বাজার স্ট্যান্ড'

/** পিকআপ ও গন্তব্যের পরামর্শ — যে কোনো জায়গা লিখেও দেওয়া যাবে */
export const PLACE_SUGGESTIONS = [
  'কাপাসিয়া বাজার স্ট্যান্ড',
  'কাপাসিয়া বাসস্ট্যান্ড',
  'ঢাকা',
  'গুলিস্তান',
  'মহাখালী',
  'উত্তরা',
  'ফার্মগেট',
  'সায়েদাবাদ',
  'গাজীপুর চৌরাস্তা',
  'বিমানবন্দর',
]

export type Route = { from: string; to: string }

const KEY = 'garitrip.route'
const DEFAULT: Route = { from: KAPASIA_STAND, to: 'ঢাকা' }
let current: Route = DEFAULT
try {
  const raw = localStorage.getItem(KEY)
  if (raw) {
    const r = JSON.parse(raw) as Route
    if (r.from && r.to) current = r
  }
} catch { /* স্টোরেজ না থাকলে ডিফল্ট */ }

const listeners = new Set<() => void>()

export function setRoute(next: Route) {
  current = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* ignore */ }
  listeners.forEach((l) => l())
}

export function useRoute(): Route {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => current,
  )
}
