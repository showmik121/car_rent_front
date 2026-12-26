import { useSyncExternalStore } from 'react'

/** আমি = করিম ভাই (ড্যাশবোর্ডের ড্রাইভার) */
export const ME = 'করিম ভাই'

export interface ChatMsg { id: number; at: number; from: string; text: string }

/**
 * ট্রিপ হস্তান্তর: এক ড্রাইভারের হাতে যাত্রী আছে, কিন্তু তিনি নিজে যেতে পারছেন না (বা গাড়ির ধরন মিলছে না)।
 * অন্য ড্রাইভার ট্রিপটা নিলে ভাড়া ভাগ হয়: যাত্রী যিনি দিলেন তিনি sharePct% পান, ট্রিপ যিনি চালালেন বাকিটা।
 */
export type HandoffStatus = 'open' | 'taken' | 'done' | 'closed'
export interface HandoffRequest { by: string; status: 'new' | 'accepted' | 'declined' }
export interface Handoff {
  id: number
  poster: string
  route: string
  when: string
  passengers: number
  vehicle: string
  /** যাত্রীর সঙ্গে ঠিক হওয়া মোট ভাড়া */
  fare: number
  /** যাত্রী-দাতার ভাগ, শতকরা */
  sharePct: number
  /** আসল যাত্রী এই নতুন ড্রাইভারে রাজি কি না (নিরাপত্তা) */
  passengerOk: boolean
  status: HandoffStatus
  takenBy?: string
  requests: HandoffRequest[]
}

export const splitOf = (fare: number, pct: number) => {
  const giver = Math.round((fare * pct) / 100 / 50) * 50
  return { giver, taker: fare - giver }
}

let seq = 100
const now = Date.now()
let messages: ChatMsg[] = [
  { id: 1, at: now - 52 * 60_000, from: 'আলমগীর ভাই', text: 'ভাইয়েরা, আজ বিকালে ঢাকা থেকে কাপাসিয়া ফিরব, ২ সিট খালি।' },
  { id: 2, at: now - 41 * 60_000, from: 'রহিম মিয়া', text: 'আমার গাড়ি আজ সার্ভিসে। ৩ জন যাত্রী আছে, কেউ নিলে বলেন।' },
  { id: 3, at: now - 38 * 60_000, from: 'সোহেল ভাই', text: 'ট্রিপ হস্তান্তর বোর্ডে দেন, এখানে হারিয়ে যাবে।' },
]
let handoffs: Handoff[] = [
  { id: 1, poster: 'রহিম মিয়া', route: 'কাপাসিয়া → ঢাকা', when: 'আজ বিকাল ৫:০০', passengers: 3, vehicle: 'Noah বা বড় গাড়ি', fare: 2700, sharePct: 50, passengerOk: false, status: 'open', requests: [] },
  { id: 2, poster: 'জাহিদ ভাই', route: 'কাপাসিয়া → ঢাকা', when: 'কাল সকাল ৮:০০', passengers: 2, vehicle: 'যেকোনো সেডান', fare: 2400, sharePct: 30, passengerOk: false, status: 'open', requests: [] },
]
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const sub = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }

export const useMessages = () => useSyncExternalStore(sub, () => messages)
export const useHandoffs = () => useSyncExternalStore(sub, () => handoffs)

export function sendMessage(text: string) {
  messages = [...messages, { id: ++seq, at: Date.now(), from: ME, text }]
  emit()
  const replies: [string, string][] = [['মামুন ভাই', 'ঠিক আছে ভাই, দেখছি।'], ['বাবুল ভাই', 'আমি আছি, বোর্ডে দিলে নিয়ে নেব।']]
  const [from, reply] = replies[seq % replies.length]
  setTimeout(() => { messages = [...messages, { id: ++seq, at: Date.now(), from, text: reply }]; emit() }, 1500)
}

const patchHandoff = (id: number, fn: (h: Handoff) => Handoff) => { handoffs = handoffs.map((h) => (h.id === id ? fn(h) : h)); emit() }

export function postHandoff(h: Pick<Handoff, 'route' | 'when' | 'passengers' | 'vehicle' | 'fare' | 'sharePct'>) {
  handoffs = [{ ...h, id: ++seq, poster: ME, passengerOk: false, status: 'open', requests: [] }, ...handoffs]
  emit()
  // ডেমো: কিছুক্ষণ পর আরেক ড্রাইভার নিতে চায়
  const id = seq
  setTimeout(() => patchHandoff(id, (x) => (x.status === 'open' ? { ...x, requests: [{ by: 'বাবুল ভাই', status: 'new' }] } : x)), 2200)
}

/** অন্যের পোস্ট নিতে চাই */
export function requestHandoff(id: number) {
  patchHandoff(id, (h) => (h.requests.some((r) => r.by === ME) ? h : { ...h, requests: [...h.requests, { by: ME, status: 'new' }] }))
  // ডেমো: পোস্টদাতা ও যাত্রী রাজি হন
  setTimeout(() => patchHandoff(id, (h) => (h.status === 'open' ? { ...h, status: 'taken', takenBy: ME, passengerOk: true, requests: h.requests.map((r) => (r.by === ME ? { ...r, status: 'accepted' } : r)) } : h)), 1800)
}

/** নিজের পোস্টে অনুরোধকারীকে নেওয়া। যাত্রীর সম্মতি আসার পর ট্রিপ পাকা হয় */
export function acceptRequest(id: number, by: string) {
  patchHandoff(id, (h) => ({ ...h, status: 'taken', takenBy: by, requests: h.requests.map((r) => ({ ...r, status: r.by === by ? 'accepted' : 'declined' })) }))
  setTimeout(() => patchHandoff(id, (h) => ({ ...h, passengerOk: true })), 1500)
}

export const declineRequest = (id: number, by: string) =>
  patchHandoff(id, (h) => ({ ...h, requests: h.requests.map((r) => (r.by === by ? { ...r, status: 'declined' } : r)) }))

/** ট্রিপ শেষে যিনি চালিয়েছেন তিনি ক্যাশ পাওয়ার কথা নিশ্চিত করলে খাতায় পাওনা-দেনা বসে */
export function completeHandoff(id: number) { patchHandoff(id, (h) => ({ ...h, status: 'done' })) }
export function closeHandoff(id: number) { patchHandoff(id, (h) => ({ ...h, status: 'closed' })) }

/** পাওনা-দেনা: সম্পন্ন ট্রিপ থেকে। owedToMe = অন্যরা আমাকে দেবে, iOwe = আমি অন্যদের দেব */
export function ledger(list: Handoff[]) {
  let owedToMe = 0, iOwe = 0
  for (const h of list) {
    if (h.status !== 'done') continue
    const { giver } = splitOf(h.fare, h.sharePct)
    if (h.poster === ME) owedToMe += giver
    if (h.takenBy === ME) iOwe += giver
  }
  return { owedToMe, iOwe }
}
