import { useSyncExternalStore } from 'react'
import { taka } from './format'

export type TextMsg = { id: number; at: number; kind: 'text'; from: 'me' | 'driver'; text: string }
/** ভাড়ার প্রস্তাব। agreed = ড্রাইভার এই ভাড়ায় রাজি (ড্রাইভারের নিজের প্রস্তাব সবসময় রাজি) */
export type OfferMsg = { id: number; at: number; kind: 'offer'; from: 'me' | 'driver'; amount: number; agreed: boolean }
export type SystemMsg = { id: number; at: number; kind: 'system'; text: string }
export type Msg = TextMsg | OfferMsg | SystemMsg

type Draft<T> = T extends unknown ? Omit<T, 'id' | 'at'> : never

export interface Thread {
  msgs: Msg[]
  typing: boolean
  started: boolean
  /** ড্রাইভারের প্রথম চাওয়া ভাড়া, দরদামের ভিত্তি */
  ask: number
  status: 'negotiating' | 'confirmed'
  fare?: number
}

// এখন নকল ড্রাইভার জবাব দেয়; ব্যাকএন্ড হলে এখানে সকেট/পোলিং বসবে।
const EMPTY: Thread = { msgs: [], typing: false, started: false, ask: 0, status: 'negotiating' }
const threads = new Map<string, Thread>()
const listeners = new Set<() => void>()
let seq = 0

const emit = () => listeners.forEach((l) => l())
const get = (id: string) => threads.get(id) ?? EMPTY
const patch = (id: string, fn: (t: Thread) => Thread) => { threads.set(id, fn(get(id))); emit() }
const stamp = (d: Draft<Msg>): Msg => ({ ...d, id: ++seq, at: Date.now() }) as Msg
const append = (t: Thread, drafts: Draft<Msg>[]): Thread => ({ ...t, msgs: [...t.msgs, ...drafts.map(stamp)] })
const roundTo50 = (n: number) => Math.round(n / 50) * 50

export function useThread(id: string): Thread {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => get(id),
  )
}

/** "বুকিং পাঠান" চাপলে: চলমান দরদাম থাকলে সেটাই চলে, নইলে নতুন চ্যাট */
export function startThread(id: string) {
  const t = threads.get(id)
  if (!t || t.status === 'confirmed') { threads.set(id, { ...EMPTY }); emit() }
}

/** ভাড়া জানার পর একবার চলে: রিকোয়েস্ট যায়, ড্রাইভার সাড়া দিয়ে নিজের ভাড়া জানায় */
export function beginChat(id: string, ask: number, round: boolean) {
  if (get(id).started) return
  patch(id, (t) => append({ ...t, started: true, ask }, [{ kind: 'system', text: 'বুকিং রিকোয়েস্ট ড্রাইভারকে পাঠানো হয়েছে' }]))
  driverSays(id, 1500, (t) =>
    append(t, [
      { kind: 'text', from: 'driver', text: round ? 'আসসালামু আলাইকুম! রাউন্ড ট্রিপে যাওয়া-আসা আর আমার খরচ ধরে ভাড়া এই।' : 'আসসালামু আলাইকুম! আপনার রিকোয়েস্ট পেয়েছি। ভাড়া এই, দরদাম করতে পারেন।' },
      { kind: 'offer', from: 'driver', amount: ask, agreed: true },
    ]),
  )
}

function driverSays(id: string, delay: number, build: (t: Thread) => Thread) {
  patch(id, (t) => ({ ...t, typing: true }))
  setTimeout(() => patch(id, (t) => ({ ...build(t), typing: false })), delay)
}

export function sendText(id: string, text: string) {
  patch(id, (t) => append(t, [{ kind: 'text', from: 'me', text }]))
  const replies = ['জি, বলুন।', 'ঠিক আছে, দেখছি।', 'আচ্ছা, বুঝেছি।']
  driverSays(id, 1200, (t) => append(t, [{ kind: 'text', from: 'driver', text: replies[seq % replies.length] }]))
}

export function sendOffer(id: string, amount: number) {
  patch(id, (t) => append(t, [{ kind: 'offer', from: 'me', amount, agreed: false }]))
  const mineId = seq
  const ask = get(id).ask
  driverSays(id, 1600, (t) => {
    if (amount >= roundTo50(ask * 0.92)) {
      const agreed = { ...t, msgs: t.msgs.map((m) => (m.id === mineId && m.kind === 'offer' ? { ...m, agreed: true } : m)) }
      return append(agreed, [{ kind: 'text', from: 'driver', text: `ঠিক আছে, ${taka(amount)}-এই রাজি। কনফার্ম করে দিন।` }])
    }
    const counter = Math.min(ask, Math.max(amount + 50, roundTo50((amount + ask) / 2)))
    return append(t, [
      { kind: 'text', from: 'driver', text: `${taka(amount)}-এ হবে না। ${taka(counter)}-এ করে দিতে পারি।` },
      { kind: 'offer', from: 'driver', amount: counter, agreed: true },
    ])
  })
}

export function noteChange(id: string, text: string) {
  patch(id, (t) => append(t, [{ kind: 'system', text }]))
}

export function confirmThread(id: string, fare: number) {
  patch(id, (t) => append({ ...t, status: 'confirmed', fare }, [{ kind: 'system', text: `বুকিং কনফার্ম হয়েছে · ${taka(fare)}` }]))
}

export const offersOf = (t: Thread): OfferMsg[] => t.msgs.filter((m): m is OfferMsg => m.kind === 'offer')
