import { useSyncExternalStore } from 'react'
import { DRIVERS } from '../data/mock'
import { bn } from './format'

/** আমি = করিম ভাই (ড্যাশবোর্ডের ড্রাইভার) */
export const ME = 'করিম ভাই'

export interface ChatMsg { id: number; at: number; from: string; text: string }

/**
 * ট্রিপ হস্তান্তর: এক ড্রাইভারের হাতে যাত্রী আছে, কিন্তু তিনি নিজে যেতে পারছেন না (বা গাড়ির ধরন মিলছে না)।
 * অন্য ড্রাইভার ট্রিপটা নিলে ভাড়া ভাগ হয়: যাত্রী যিনি দিলেন তিনি sharePct% পান, ট্রিপ যিনি চালালেন বাকিটা।
 */
export type HandoffStatus = 'open' | 'taken' | 'done' | 'closed'
export interface HandoffRequest { by: string; status: 'new' | 'accepted' | 'declined' }
/** প্রতিটি পোস্টের নিজস্ব চ্যাটের মেসেজ। system = অবস্থার খবর, কারও কথা নয় */
export interface PostMsg { id: number; at: number; from: string; text: string; system?: boolean }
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
  /** শুধু এই পোস্টের চ্যাট। পোস্টদাতা ও "আমি যাচ্ছি" বলা ড্রাইভাররা লিখতে পারেন */
  msgs: PostMsg[]
  /** পোস্টের সময় কতজন ড্রাইভারের কাছে নোটিফিকেশন গেছে */
  notified: number
}

/** ট্রিপ কনফার্ম হলে বক্স বন্ধ হয়: ধূসর দেখায়, ভেতরের চ্যাট ও তথ্য দেখা যায়, কিন্তু নতুন মেসেজ লেখা যায় না */
export const isConfirmed = (h: Handoff) => (h.status === 'taken' && h.passengerOk) || h.status === 'done'
export const isLocked = (h: Handoff) => isConfirmed(h) || h.status === 'closed'
export const canChat = (h: Handoff) => h.poster === ME || h.requests.some((r) => r.by === ME)
/** "কার গাড়ি আজ বিকাল ৫:০০ ঢাকা যাচ্ছে?" */
export const postTitle = (h: Handoff) => `কার গাড়ি ${h.when} ${h.route.split('→').pop()?.trim() ?? ''} যাচ্ছে?`

export interface Notif { id: number; at: number; text: string; handoffId: number; read: boolean }

let seq = 100
const now = Date.now()
const OTHER_DRIVERS = DRIVERS.length - 1
const sys = (text: string): PostMsg => ({ id: ++seq, at: Date.now(), from: '', text, system: true })

let messages: ChatMsg[] = [
  { id: 1, at: now - 52 * 60_000, from: 'আলমগীর ভাই', text: 'ভাইয়েরা, আজ বিকালে ঢাকা থেকে কাপাসিয়া ফিরব, ২ সিট খালি।' },
  { id: 2, at: now - 41 * 60_000, from: 'রহিম মিয়া', text: 'আমার গাড়ি আজ সার্ভিসে। ৩ জন যাত্রী আছে, কেউ নিলে বলেন।' },
  { id: 3, at: now - 38 * 60_000, from: 'সোহেল ভাই', text: 'ট্রিপ হস্তান্তর বোর্ডে দেন, এখানে হারিয়ে যাবে।' },
]
let handoffs: Handoff[] = [
  { id: 1, poster: 'রহিম মিয়া', route: 'কাপাসিয়া → ঢাকা', when: 'আজ বিকাল ৫:০০', passengers: 3, vehicle: 'Noah বা বড় গাড়ি', fare: 2700, sharePct: 50, passengerOk: false, status: 'open', requests: [], msgs: [sys(`রহিম মিয়া পোস্ট করেছেন · ${bn(OTHER_DRIVERS)} জন ড্রাইভারকে নোটিফিকেশন গেছে`)], notified: OTHER_DRIVERS },
  { id: 2, poster: 'জাহিদ ভাই', route: 'কাপাসিয়া → ঢাকা', when: 'কাল সকাল ৮:০০', passengers: 2, vehicle: 'যেকোনো সেডান', fare: 2400, sharePct: 30, passengerOk: false, status: 'open', requests: [], msgs: [sys(`জাহিদ ভাই পোস্ট করেছেন · ${bn(OTHER_DRIVERS)} জন ড্রাইভারকে নোটিফিকেশন গেছে`)], notified: OTHER_DRIVERS },
]
let notifs: Notif[] = []
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const sub = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }

export const useMessages = () => useSyncExternalStore(sub, () => messages)
/** হুক ছাড়া বর্তমান তালিকা (টেস্টের জন্য) */
export const getHandoff = (id: number): Handoff | undefined => handoffs.find((h) => h.id === id)
export const useHandoffs = () => useSyncExternalStore(sub, () => handoffs)
export const useNotifs = () => useSyncExternalStore(sub, () => notifs)
export const useHandoff = (id: number): Handoff | undefined => useSyncExternalStore(sub, () => handoffs.find((h) => h.id === id))

export function sendMessage(text: string) {
  messages = [...messages, { id: ++seq, at: Date.now(), from: ME, text }]
  emit()
  const replies: [string, string][] = [['মামুন ভাই', 'ঠিক আছে ভাই, দেখছি।'], ['বাবুল ভাই', 'আমি আছি, বোর্ডে দিলে নিয়ে নেব।']]
  const [from, reply] = replies[seq % replies.length]
  setTimeout(() => { messages = [...messages, { id: ++seq, at: Date.now(), from, text: reply }]; emit() }, 1500)
}

const patchHandoff = (id: number, fn: (h: Handoff) => Handoff) => { handoffs = handoffs.map((h) => (h.id === id ? fn(h) : h)); emit() }
const addMsg = (id: number, from: string, text: string) => patchHandoff(id, (h) => (isLocked(h) ? h : { ...h, msgs: [...h.msgs, { id: ++seq, at: Date.now(), from, text }] }))
const notify = (text: string, handoffId: number) => { notifs = [{ id: ++seq, at: Date.now(), text, handoffId, read: false }, ...notifs]; emit() }
export const markNotifsRead = () => { if (notifs.some((n) => !n.read)) { notifs = notifs.map((n) => ({ ...n, read: true })); emit() } }
const later = (fn: () => void, ms: number) => { setTimeout(fn, ms) }

export function postHandoff(h: Pick<Handoff, 'route' | 'when' | 'passengers' | 'vehicle' | 'fare' | 'sharePct'>): number {
  const id = ++seq
  handoffs = [{ ...h, id, poster: ME, passengerOk: false, status: 'open', requests: [], notified: OTHER_DRIVERS, msgs: [sys(`পোস্ট হয়েছে · ${bn(OTHER_DRIVERS)} জন ড্রাইভারকে নোটিফিকেশন গেছে`)] }, ...handoffs]
  emit()
  // ডেমো: কিছুক্ষণ পর আরেক ড্রাইভার "আমি যাচ্ছি" বলে
  later(() => patchHandoff(id, (x) => {
    if (isLocked(x)) return x
    notify('বাবুল ভাই আপনার পোস্টে বললেন: আমি যাচ্ছি', id)
    return { ...x, requests: [...x.requests, { by: 'বাবুল ভাই', status: 'new' }], msgs: [...x.msgs, sys('বাবুল ভাই জানালেন: আমি যাচ্ছি'), { id: ++seq, at: Date.now(), from: 'বাবুল ভাই', text: 'আমি যাচ্ছি ভাই, গাড়ি রেডি আছে।' }] }
  }), 2200)
  return id
}

const autoTaking = new Set<number>()

/** অন্যের পোস্টে "আমি যাচ্ছি" */
export function requestHandoff(id: number) {
  const h = handoffs.find((x) => x.id === id)
  if (!h || isLocked(h) || h.requests.some((r) => r.by === ME)) return
  patchHandoff(id, (x) => ({ ...x, requests: [...x.requests, { by: ME, status: 'new' }], msgs: [...x.msgs, sys(`${ME} জানালেন: আমি যাচ্ছি`), { id: ++seq, at: Date.now(), from: ME, text: 'আমি যাচ্ছি ভাই।' }] }))
  later(() => addMsg(id, h.poster, 'ঠিক আছে, কয়টায় রওনা দিচ্ছেন?'), 1500)
  // না লিখলেও শেষে পোস্টদাতা নিয়ে নেন
  later(() => autoTake(id), 20_000)
}

function autoTake(id: number) {
  const h = handoffs.find((x) => x.id === id)
  if (!h || h.status !== 'open' || autoTaking.has(id) || h.poster === ME) return
  autoTaking.add(id)
  acceptRequest(id, ME)
}

/** চ্যাটে মেসেজ। ডেমোতে অপর পক্ষ জবাব দেয়, আর আমি যাচ্ছি-বলা ড্রাইভারের মেসেজের পর পোস্টদাতা তাঁকে নেন */
export function sendPostMessage(id: number, text: string) {
  const h = handoffs.find((x) => x.id === id)
  if (!h || isLocked(h) || !canChat(h)) return
  addMsg(id, ME, text)
  if (h.poster === ME) {
    const other = h.requests.find((r) => r.status === 'new')
    if (other) later(() => addMsg(id, other.by, 'জি ভাই, আমি রেডি আছি।'), 1200)
  } else if (h.status === 'open' && !autoTaking.has(id)) {
    later(() => addMsg(id, h.poster, 'ঠিক আছে, আপনিই নিন।'), 1200)
    later(() => autoTake(id), 2800)
  }
}

/** নিজের পোস্টে অনুরোধকারীকে নেওয়া। যাত্রীর সম্মতি এলে ট্রিপ কনফার্ম হয়ে বক্স বন্ধ হয় */
export function acceptRequest(id: number, by: string) {
  patchHandoff(id, (h) => ({ ...h, status: 'taken', takenBy: by, requests: h.requests.map((r) => ({ ...r, status: r.by === by ? 'accepted' : 'declined' })), msgs: [...h.msgs, sys(`${by}-কে নেওয়া হয়েছে। যাত্রীর সম্মতির অপেক্ষা…`)] }))
  later(() => patchHandoff(id, (h) => (h.status !== 'taken' ? h : { ...h, passengerOk: true, msgs: [...h.msgs, sys('যাত্রী রাজি। ট্রিপ কনফার্ম, এই বক্সের চ্যাট বন্ধ হলো। আগের কথা দেখা যাবে।')] })), 1500)
}

export const declineRequest = (id: number, by: string) =>
  patchHandoff(id, (h) => ({ ...h, requests: h.requests.map((r) => (r.by === by ? { ...r, status: 'declined' } : r)), msgs: [...h.msgs, sys(`${by}-কে না বলা হয়েছে`)] }))

/** ট্রিপ শেষে যিনি চালিয়েছেন তিনি ক্যাশ পাওয়ার কথা নিশ্চিত করলে খাতায় পাওনা-দেনা বসে */
export function completeHandoff(id: number) { patchHandoff(id, (h) => ({ ...h, status: 'done', msgs: [...h.msgs, sys('ট্রিপ শেষ, ভাগ খাতায় লেখা হয়েছে')] })) }
export function closeHandoff(id: number) { patchHandoff(id, (h) => ({ ...h, status: 'closed', msgs: [...h.msgs, sys('পোস্ট বন্ধ করা হয়েছে')] })) }

let feedStarted = false
/** ডেমো: ড্রাইভার এলাকা খোলার কিছুক্ষণ পর আরেক ড্রাইভার নতুন পোস্ট দেয়, সবার কাছে নোটিফিকেশন যায় */
export function startDriverFeed() {
  if (feedStarted) return
  feedStarted = true
  later(() => {
    const id = ++seq
    handoffs = [{ id, poster: 'মামুন ভাই', route: 'কাপাসিয়া → ঢাকা', when: 'আজ রাত ৮:০০', passengers: 2, vehicle: 'যেকোনো গাড়ি', fare: 2500, sharePct: 30, passengerOk: false, status: 'open', requests: [], notified: OTHER_DRIVERS, msgs: [sys(`মামুন ভাই পোস্ট করেছেন · ${bn(OTHER_DRIVERS)} জন ড্রাইভারকে নোটিফিকেশন গেছে`)] }, ...handoffs]
    notify('মামুন ভাই: কার গাড়ি আজ রাত ৮:০০ ঢাকা যাচ্ছে?', id)
  }, 8000)
}

export const splitOf = (fare: number, pct: number) => {
  const giver = Math.round((fare * pct) / 100 / 50) * 50
  return { giver, taker: fare - giver }
}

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
