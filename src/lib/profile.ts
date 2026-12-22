import { useSyncExternalStore } from 'react'

export type Gender = 'female' | 'male'

// ডেমো: আসল অ্যাপে লিঙ্গ সাইন-আপের ভেরিফিকেশন থেকে আসবে। শুধু এই সেশনে থাকে।
let gender: Gender | null = null
const listeners = new Set<() => void>()

export const setGender = (g: Gender) => { gender = g; listeners.forEach((l) => l()) }
export const useGender = (): Gender | null =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => gender)
