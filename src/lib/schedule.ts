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
