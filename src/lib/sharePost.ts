import { useSyncExternalStore } from 'react'

export type JoinRequest = {
  id: number
  name: string
  initial: string
  seats: 1 | 2
  /** জয়েনকারীর প্রথম প্রস্তাব (প্রতি সিট) */
  offer: number
  /** চ্যাটে দুই পক্ষ যে ভাড়ায় একমত হয়েছে (প্রতি সিট) */
  agreed?: number
  status: 'new' | 'accepted' | 'declined'
}

export interface MyPost {
  seats: 1 | 2
  /** প্রতি সিটের শুরুর ভাড়া, দরদামযোগ্য */
  price: number
  pickup: string
  departAt: string
  womenOnly: boolean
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

/** ডেমোর জন্য দুইজন জয়েনকারীর অনুরোধ আসে (শুধু নারী পোস্টে দুজনই নারী) */
export function simulateRequests() {
  if (!post || post.requests.length > 0) return
  const p = post
  set({
    ...p,
    requests: [
      { id: 1, name: 'মিতা আপা', initial: 'মি', seats: 1, offer: Math.max(100, p.price - 50), status: 'new' },
      p.womenOnly
        ? { id: 2, name: 'রুবিনা আপা', initial: 'রু', seats: 1, offer: Math.max(100, p.price - 100), status: 'new' }
        : { id: 2, name: 'জাহিদ ভাই', initial: 'জা', seats: 1, offer: p.price, status: 'new' },
    ],
  })
}

export function answerRequest(id: number, status: 'accepted' | 'declined', agreed?: number) {
  if (!post) return
  set({ ...post, requests: post.requests.map((r) => (r.id === id ? { ...r, status, agreed: agreed ?? r.agreed } : r)) })
}

const accepted = (p: MyPost) => p.requests.filter((r) => r.status === 'accepted')
export const seatsTaken = (p: MyPost) => accepted(p).reduce((s, r) => s + r.seats, 0)
export const collected = (p: MyPost) => accepted(p).reduce((s, r) => s + (r.agreed ?? r.offer) * r.seats, 0)
export const requestById = (id: number) => post?.requests.find((r) => r.id === id)
export const currentPost = () => post
