import { useSyncExternalStore } from 'react'

export type JoinRequest = { id: number; name: string; initial: string; offer: number; status: 'new' | 'accepted' | 'declined' }

export interface MyPost {
  seats: 1 | 2
  /** প্রতি সিটের শুরুর ভাড়া, দরদামযোগ্য */
  price: number
  pickup: string
  departAt: string
  requests: JoinRequest[]
}

// ডেমো: শুধু এই সেশনে থাকে। ব্যাকএন্ড হলে সার্ভার থেকে আসবে।
let post: MyPost | null = null
const listeners = new Set<() => void>()
const set = (next: MyPost | null) => { post = next; listeners.forEach((l) => l()) }

export const useMyPost = (): MyPost | null =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => post)

export const publishPost = (p: Omit<MyPost, 'requests'>) => set({ ...p, requests: [] })
export const closePost = () => set(null)

/** ডেমোর জন্য দুইজন জয়েনকারীর অনুরোধ আসে */
export function simulateRequests() {
  if (!post || post.requests.length > 0) return
  const p = post
  set({
    ...p,
    requests: [
      { id: 1, name: 'মিতা আপা', initial: 'মি', offer: Math.max(100, p.price - 50), status: 'new' },
      { id: 2, name: 'জাহিদ ভাই', initial: 'জা', offer: p.price, status: 'new' },
    ],
  })
}

export function answerRequest(id: number, status: 'accepted' | 'declined') {
  if (!post) return
  set({ ...post, requests: post.requests.map((r) => (r.id === id ? { ...r, status } : r)) })
}

export const seatsTaken = (p: MyPost) => p.requests.filter((r) => r.status === 'accepted').length
export const collected = (p: MyPost) => p.requests.filter((r) => r.status === 'accepted').reduce((s, r) => s + r.offer, 0)
