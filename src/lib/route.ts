import { useSyncExternalStore } from 'react'

export const KAPASIA_STAND = 'কাপাসিয়া বাজার স্ট্যান্ড'

export type Place = { name: string; area: string; keys: string }

/** পরামর্শের তালিকা — তালিকার বাইরের যেকোনো জায়গাও লিখে দেওয়া যাবে */
export const PLACES: Place[] = [
  { name: 'কাপাসিয়া বাজার স্ট্যান্ড', area: 'কাপাসিয়া, গাজীপুর', keys: 'kapasia bazar stand bazaar' },
  { name: 'কাপাসিয়া বাসস্ট্যান্ড', area: 'কাপাসিয়া, গাজীপুর', keys: 'kapasia bus stand' },
  { name: 'ঢাকা', area: 'ঢাকা বিভাগ', keys: 'dhaka dacca' },
  { name: 'গুলিস্তান', area: 'ঢাকা', keys: 'gulistan gulishtan' },
  { name: 'মহাখালী', area: 'ঢাকা', keys: 'mohakhali' },
  { name: 'উত্তরা', area: 'ঢাকা', keys: 'uttara' },
  { name: 'ফার্মগেট', area: 'ঢাকা', keys: 'farmgate' },
  { name: 'সায়েদাবাদ', area: 'ঢাকা', keys: 'sayedabad saidabad' },
  { name: 'গাজীপুর চৌরাস্তা', area: 'গাজীপুর', keys: 'gazipur chowrasta' },
  { name: 'বিমানবন্দর', area: 'ঢাকা', keys: 'airport biman bondor' },
  { name: 'টঙ্গী', area: 'গাজীপুর', keys: 'tongi' },
  { name: 'শ্রীপুর', area: 'গাজীপুর', keys: 'sreepur shreepur' },
  { name: 'কালিয়াকৈর', area: 'গাজীপুর', keys: 'kaliakoir' },
  { name: 'মিরপুর', area: 'ঢাকা', keys: 'mirpur' },
  { name: 'বনানী', area: 'ঢাকা', keys: 'banani' },
  { name: 'গুলশান', area: 'ঢাকা', keys: 'gulshan' },
  { name: 'মতিঝিল', area: 'ঢাকা', keys: 'motijheel' },
  { name: 'কমলাপুর', area: 'ঢাকা', keys: 'kamalapur' },
]

const RECENT_KEY = 'garitrip.recent'
export function getRecent(): string[] {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') as string[] } catch { return [] }
}
export function addRecent(name: string) {
  try {
    const list = [name, ...getRecent().filter((x) => x !== name)].slice(0, 4)
    localStorage.setItem(RECENT_KEY, JSON.stringify(list))
  } catch { /* ignore */ }
}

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
