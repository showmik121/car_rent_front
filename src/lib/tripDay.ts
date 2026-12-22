import { useSyncExternalStore } from 'react'

/** scheduled → enroute (রওনা দিয়েছেন) → arrived (পিকআপে পৌঁছেছেন) → started (PIN মিলেছে) → done */
export type DayStatus = 'scheduled' | 'enroute' | 'arrived' | 'started' | 'done'
export interface DayState { status: DayStatus; tries: number }

export const MAX_TRIES = 3

// ডেমো: শুধু এই সেশনে থাকে। ব্যাকএন্ড হলে সার্ভারে থাকবে।
const states = new Map<string, DayState>()
const listeners = new Set<() => void>()
const INITIAL: DayState = { status: 'scheduled', tries: 0 }
const set = (key: string, s: DayState) => { states.set(key, s); listeners.forEach((l) => l()) }

export const useDay = (key: string): DayState =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => states.get(key) ?? INITIAL)

export function advance(key: string, to: 'enroute' | 'arrived' | 'done') {
  set(key, { ...(states.get(key) ?? INITIAL), status: to })
}

/** ড্রাইভার/হোস্ট PIN দিলে: মিললে ট্রিপ শুরু, ভুল হলে চেষ্টা গোনা, ৩ বারে লক */
export function verifyPin(key: string, entered: string): 'ok' | 'wrong' | 'locked' {
  const cur = states.get(key) ?? INITIAL
  if (cur.tries >= MAX_TRIES) return 'locked'
  if (entered === pinFor(key)) { set(key, { ...cur, status: 'started' }); return 'ok' }
  const tries = cur.tries + 1
  set(key, { ...cur, tries })
  return tries >= MAX_TRIES ? 'locked' : 'wrong'
}

/** প্রতি ট্রিপের স্থির ৪ সংখ্যার PIN। আসল অ্যাপে সার্ভার বানাবে */
export function pinFor(key: string): string {
  let h = 7
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 9000
  return String(1000 + h)
}

/** ডেমো নাম্বার: 010 কোনো আসল অপারেটর কোড নয়, তাই ভুল করে কারও কাছে কল যাবে না */
export function demoPhone(seed: string): string {
  let h = 11
  for (const c of seed) h = (h * 37 + c.charCodeAt(0)) % 1_000_000
  return `01000${String(h).padStart(6, '0')}`
}
