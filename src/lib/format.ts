const BN_DIGITS = '০১২৩৪৫৬৭৮৯'

/** ইংরেজি অঙ্ককে বাংলা অঙ্কে বদলায় */
export function bn(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)])
}

/** ২৪০০ → "৳ ২,৪০০" */
export function taka(amount: number): string {
  return `৳ ${bn(amount.toLocaleString('en-US'))}`
}

/** মিলিসেকেন্ড বাকি → "১ ঘণ্টা ২০ মিনিট" */
export function remaining(ms: number): string {
  if (ms <= 0) return 'শেষ'
  const totalMin = Math.ceil(ms / 60_000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (h === 0) return `${bn(m)} মিনিট`
  if (m === 0) return `${bn(h)} ঘণ্টা`
  return `${bn(h)} ঘণ্টা ${bn(m)} মিনিট`
}

export const RETURN_POST_LIFETIME_MS = 2 * 60 * 60 * 1000
