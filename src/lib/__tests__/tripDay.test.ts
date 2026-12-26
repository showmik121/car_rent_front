import { describe, expect, it } from 'vitest'
import { MAX_TRIES, demoPhone, pinFor, verifyPin } from '../tripDay'

describe('ট্রিপের দিনের PIN', () => {
  it('PIN ৪ সংখ্যার ও স্থির', () => {
    expect(pinFor('t1')).toMatch(/^[1-9]\d{3}$/)
    expect(pinFor('t1')).toBe(pinFor('t1'))
  })
  it('সঠিক PIN-এ ট্রিপ শুরু', () => { expect(verifyPin('a', pinFor('a'))).toBe('ok') })
  it('তিনবার ভুলে লক, তখন সঠিক PIN-ও চলে না', () => {
    const k = 'lock-test'
    const wrong = pinFor(k) === '1111' ? '2222' : '1111'
    const results = Array.from({ length: MAX_TRIES }, () => verifyPin(k, wrong))
    expect(results.slice(0, -1).every((r) => r === 'wrong')).toBe(true)
    expect(results.at(-1)).toBe('locked')
    expect(verifyPin(k, pinFor(k))).toBe('locked')
  })
  it('ডেমো নাম্বার আসল অপারেটর কোডে নয়', () => { expect(demoPhone('x')).toMatch(/^010/) })
})
