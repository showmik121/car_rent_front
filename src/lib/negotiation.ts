import { useSyncExternalStore } from 'react'
import type { Msg } from './chat'
import { bn, taka } from './format'
import type { JoinRequest, MyPost } from './sharePost'
import type { SeatSharePost } from '../types'

type Draft<T> = T extends unknown ? Omit<T, 'id' | 'at'> : never

/** seller: দাম বেশি চায় (হোস্ট)। buyer: দাম কম চায় (জয়েনকারী)। anchor: তার মনের দাম */
export interface Peer { role: 'seller' | 'buyer'; anchor: number; name: string; initial: string }

export interface NThread {
  msgs: Msg[]
  typing: boolean
  status: 'open' | 'confirmed'
  fare?: number
  peer: Peer
  seats: number
  /** ট্রিপের সময় ও পিকআপ, কনফার্মড কার্ডে দেখানোর জন্য */
  info: { pickup: string; departAt: string }
}

// এখন নকল সহযাত্রী জবাব দেয়; ব্যাকএন্ড হলে এখানে সকেট/পোলিং বসবে।
const threads = new Map<string, NThread>()
const listeners = new Set<() => void>()
let seq = 0

let version = 0
let cache: { v: number; list: { key: string; t: NThread }[] } = { v: -1, list: [] }
const emit = () => { version++; listeners.forEach((l) => l()) }
const patch = (key: string, fn: (t: NThread) => NThread) => {
  const t = threads.get(key)
  if (!t) return
  threads.set(key, fn(t))
  emit()
}
const stamp = (d: Draft<Msg>): Msg => ({ ...d, id: ++seq, at: Date.now() }) as Msg
const append = (t: NThread, drafts: Draft<Msg>[]): NThread => ({ ...t, msgs: [...t.msgs, ...drafts.map(stamp)] })
const r50 = (n: number) => Math.round(n / 50) * 50

export const joinKey = (postId: string) => `join:${postId}`
export const hostKey = (requestId: number) => `host:${requestId}`

export function useNThread(key: string): NThread | undefined {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => threads.get(key),
  )
}

const SAFETY = 'ভাড়া চ্যাটেই ঠিক করুন। কাউকে অগ্রিম টাকা পাঠাবেন না; ভাড়া ক্যাশে, পিকআপের সময়।'

function peerSays(key: string, delay: number, build: (t: NThread) => NThread) {
  patch(key, (t) => ({ ...t, typing: true }))
  setTimeout(() => patch(key, (t) => ({ ...build(t), typing: false })), delay)
}

/** সহযাত্রী আমার প্রস্তাবে সাড়া দেয়: রাজি হয়, নয়তো মাঝামাঝি দামে পাল্টা প্রস্তাব */
function respond(key: string, mineId: number, amount: number) {
  const t0 = threads.get(key)
  if (!t0) return
  const { role, anchor } = t0.peer
  peerSays(key, 1600, (t) => {
    const ok = role === 'seller' ? amount >= r50(anchor * 0.92) : amount <= r50(anchor * 1.08)
    if (ok) {
      const agreed = { ...t, msgs: t.msgs.map((m) => (m.id === mineId && m.kind === 'offer' ? { ...m, agreed: true } : m)) }
      return append(agreed, [{ kind: 'text', from: 'peer', text: `ঠিক আছে, ${taka(amount)}-এ রাজি। কনফার্ম করে দিন।` }])
    }
    const mid = r50((amount + anchor) / 2)
    const counter = role === 'seller' ? Math.min(anchor, Math.max(amount + 50, mid)) : Math.max(anchor, Math.min(amount - 50, mid))
    const text = role === 'seller'
      ? `${taka(amount)}-এ হবে না। ${taka(counter)}-এ হলে রাজি।`
      : `${taka(amount)} একটু বেশি হয়ে যাচ্ছে। ${taka(counter)}-এ হলে নিতে পারি।`
    return append(t, [{ kind: 'text', from: 'peer', text }, { kind: 'offer', from: 'peer', amount: counter, agreed: true }])
  })
}

/** জয়েনকারী রিকোয়েস্ট পাঠালে হোস্টের সঙ্গে চ্যাট খোলে */
export function startJoinChat(post: SeatSharePost, seats: 1 | 2, offer: number) {
  const key = joinKey(post.id)
  if (threads.has(key)) return
  const base: NThread = { msgs: [], typing: false, status: 'open', peer: { role: 'seller', anchor: post.askingPrice, name: post.hostName, initial: post.hostInitial }, seats, info: { pickup: post.pickup, departAt: post.departAt } }
  threads.set(key, append(base, [
    { kind: 'system', text: 'জয়েন রিকোয়েস্ট পাঠানো হয়েছে' },
    { kind: 'system', text: SAFETY },
    { kind: 'text', from: 'me', text: `আসসালামু আলাইকুম, ${bn(seats)}টা সিট নিতে চাই।` },
    { kind: 'offer', from: 'me', amount: offer, agreed: false },
  ]))
  emit()
  const mineId = seq
  respond(key, mineId, offer)
}

/** হোস্ট "চ্যাটে কথা বলুন" চাপলে জয়েনকারীর রিকোয়েস্টসহ চ্যাট খোলে */
export function startHostChat(r: JoinRequest, post: MyPost) {
  const key = hostKey(r.id)
  if (threads.has(key)) return
  const base: NThread = { msgs: [], typing: false, status: 'open', peer: { role: 'buyer', anchor: r.offer, name: r.name, initial: r.initial }, seats: r.seats, info: { pickup: post.pickup, departAt: post.departAt } }
  threads.set(key, append(base, [
    { kind: 'system', text: `জয়েন রিকোয়েস্ট · ${bn(r.seats)}টা সিট${post.womenOnly ? ' · শুধু নারী পোস্ট' : ''}` },
    { kind: 'system', text: SAFETY },
    { kind: 'text', from: 'peer', text: `আসসালামু আলাইকুম, ${bn(r.seats)}টা সিট নিতে চাই।` },
    { kind: 'offer', from: 'peer', amount: r.offer, agreed: true },
  ]))
  emit()
}

export function nSendText(key: string, text: string) {
  patch(key, (t) => append(t, [{ kind: 'text', from: 'me', text }]))
  const replies = ['জি, বলুন।', 'ঠিক আছে।', 'আচ্ছা, বুঝেছি।']
  peerSays(key, 1200, (t) => append(t, [{ kind: 'text', from: 'peer', text: replies[seq % replies.length] }]))
}

export function nSendOffer(key: string, amount: number) {
  patch(key, (t) => append(t, [{ kind: 'offer', from: 'me', amount, agreed: false }]))
  respond(key, seq, amount)
}

export function nConfirm(key: string, fare: number, notes: string[]) {
  patch(key, (t) => append({ ...t, status: 'confirmed', fare }, notes.map((text) => ({ kind: 'system' as const, text }))))
}

/** কনফার্ম হওয়া সব সিট-শেয়ার চ্যাট (জয়েনকারী ও হোস্ট দুই দিকের) */
export function useConfirmedThreads(): { key: string; t: NThread }[] {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb) } },
    () => {
      if (cache.v !== version) {
        cache = { v: version, list: [...threads].filter(([, t]) => t.status === 'confirmed').map(([key, t]) => ({ key, t })) }
      }
      return cache.list
    },
  )
}
