import { useSyncExternalStore } from 'react'
import { bn } from './format'

/** null মানে "এখনই"। শুধু এই সেশনে থাকে */
let current: number | null = null
const listeners = new Set<() => void>()

export function setWhen(next: number | null) {
  current = next
  listeners.forEach((l) => l())
}

export function useWhen(): number | null {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => current,
  )
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
const DAY = 86_400_000

/** আজ / কাল / বৃহ, ১৮ ডিসেম্বর */
export function dayLabel(ts: number, now = Date.now()): string {
  const diff = Math.round((startOfDay(new Date(ts)) - startOfDay(new Date(now))) / DAY)
  if (diff === 0) return 'আজ'
  if (diff === 1) return 'কাল'
  return new Date(ts).toLocaleDateString('bn-BD', { weekday: 'short', day: 'numeric', month: 'short' })
}

export function timeLabel(ts: number): string {
  const d = new Date(ts)
  const h = d.getHours()
  const part = h < 5 ? 'রাত' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত'
  return `${part} ${bn(h % 12 === 0 ? 12 : h % 12)}:${bn(String(d.getMinutes()).padStart(2, '0'))}`
}

export function formatWhen(ts: number | null): string {
  return ts == null ? 'এখনই' : `${dayLabel(ts)}, ${timeLabel(ts)}`
}

/** এখন থেকে ৩০ মিনিট পর, ৫ মিনিটের ধাপে */
export function defaultSlot(now = Date.now()): number {
  const step = 5 * 60_000
  return Math.ceil((now + 30 * 60_000) / step) * step
}

/** এক দিকে / রাউন্ড ট্রিপ। শুধু এই সেশনে থাকে */
export type TripKind = 'oneway' | 'round'
let kind: TripKind = 'oneway'
let returnAt: number | null = null
const tripListeners = new Set<() => void>()
const notifyTrip = () => tripListeners.forEach((l) => l())
const subTrip = (cb: () => void) => { tripListeners.add(cb); return () => { tripListeners.delete(cb) } }

export const setTripKind = (k: TripKind) => { kind = k; if (k === 'oneway') returnAt = null; notifyTrip() }
export const setReturnAt = (ts: number | null) => { returnAt = ts; notifyTrip() }
export const useTripKind = (): TripKind => useSyncExternalStore(subTrip, () => kind)
export const useReturnAt = (): number | null => useSyncExternalStore(subTrip, () => returnAt)

/** ড্রাইভারের অপেক্ষা ও থাকা-খাওয়ার খরচ (আপাতত নমুনা সংখ্যা)। একই দিনে ফিরলে এক রকম, রাত কাটালে প্রতি রাতে আলাদা */
export const DRIVER_COST_SAME_DAY = 800
export const DRIVER_COST_PER_NIGHT = 1500

export function nightsBetween(go: number | null, back: number | null, now = Date.now()): number {
  if (back == null) return 0
  const a = new Date(go ?? now), b = new Date(back)
  const d = Math.round((startOfDay(b) - startOfDay(a)) / DAY)
  return Math.max(0, d)
}

export function driverCost(go: number | null, back: number | null): number {
  const n = nightsBetween(go, back)
  return n === 0 ? DRIVER_COST_SAME_DAY : n * DRIVER_COST_PER_NIGHT
}

/** রাউন্ড ট্রিপের ভাড়া = যাওয়া + ফেরা + ড্রাইভার খরচ */
export const roundFare = (oneWay: number, go: number | null, back: number | null) => oneWay * 2 + driverCost(go, back)
