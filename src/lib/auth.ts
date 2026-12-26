import { useSyncExternalStore } from 'react'

export type Role = 'passenger' | 'driver'
export type Session = { phone: string; role: Role }

/** ভূমিকা অনুযায়ী হোম পেজ */
export const homeOf = (role: Role) => (role === 'driver' ? '/driver' : '/')

const KEY = 'garitrip-session'
// ডেমো: আসল অ্যাপে সার্ভার OTP পাঠাবে ও যাচাই করবে। এখন যেকোনো ঠিক নম্বর চলে, কোড ১২৩৪।
export const DEMO_CODE = '1234'
export const CODE_LENGTH = 4
export const RESEND_SECONDS = 30

const BN = '০১২৩৪৫৬৭৮৯'
/** বাংলা অঙ্ক ইংরেজি অঙ্কে, শুধু অঙ্ক রাখে */
export const digitsOnly = (v: string) => v.replace(/[০-৯]/g, (d) => String(BN.indexOf(d))).replace(/\D/g, '')

/** বাংলাদেশি মোবাইল: ০১ + (৩-৯) + আরও ৮ অঙ্ক = ১১ অঙ্ক। +৮৮০ বা ৮৮০ দিয়ে লিখলেও চলে */
export function normalizePhone(input: string): string | null {
  let d = digitsOnly(input)
  if (d.startsWith('880')) d = d.slice(2)
  return /^01[3-9]\d{8}$/.test(d) ? d : null
}

/** ০১৭১২৩৪৫৬৭৮ → "০১৭১২-৩৪৫৬৭৮" */
export const prettyPhone = (p: string) => `${p.slice(0, 5)}-${p.slice(5)}`.replace(/[0-9]/g, (d) => BN[Number(d)])

const read = (): Session | null => {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY)
    const s = raw ? (JSON.parse(raw) as Session) : null
    return s && normalizePhone(s.phone) && (s.role === 'passenger' || s.role === 'driver') ? s : null
  } catch { return null }
}

let session: Session | null = read()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function login(phone: string, role: Role) {
  session = { phone, role }
  try { localStorage.setItem(KEY, JSON.stringify(session)) } catch { /* প্রাইভেট মোডে সেভ নাও হতে পারে */ }
  emit()
}
export function logout() {
  session = null
  try { localStorage.removeItem(KEY) } catch { /* কিছু করার নেই */ }
  emit()
}
export const getSession = () => session
export const useSession = (): Session | null =>
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => session)
