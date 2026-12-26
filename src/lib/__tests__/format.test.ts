import { describe, expect, it } from 'vitest'
import { bn, remaining, taka } from '../format'

describe('format', () => {
  it('অঙ্ক বাংলায় বদলায়', () => { expect(bn(2026)).toBe('২০২৬') })
  it('টাকা কমা ও চিহ্নসহ', () => {
    expect(taka(2400)).toBe('৳ ২,৪০০')
    expect(taka(3000)).toBe('৳ ৩,০০০')
  })
  it('বাকি সময়', () => {
    expect(remaining(0)).toBe('শেষ')
    expect(remaining(20 * 60_000)).toBe('২০ মিনিট')
    expect(remaining(2 * 3_600_000)).toBe('২ ঘণ্টা')
    expect(remaining(80 * 60_000)).toBe('১ ঘণ্টা ২০ মিনিট')
  })
})
