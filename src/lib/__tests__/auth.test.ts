import { describe, expect, it } from 'vitest'
import { digitsOnly, getSession, homeOf, login, logout, normalizePhone, prettyPhone } from '../auth'

describe('মোবাইল নম্বর', () => {
  it('ঠিক নম্বর মানে ০১ + ৩-৯ + ৮ অঙ্ক', () => {
    expect(normalizePhone('01712345678')).toBe('01712345678')
    expect(normalizePhone('01312345678')).toBe('01312345678')
  })
  it('বাংলা অঙ্ক ও +৮৮০ চলে', () => {
    expect(normalizePhone('০১৭১২৩৪৫৬৭৮')).toBe('01712345678')
    expect(normalizePhone('+8801712345678')).toBe('01712345678')
    expect(normalizePhone('880 1712-345678')).toBe('01712345678')
  })
  it('ভুল নম্বর বাদ', () => {
    for (const bad of ['', '0171234567', '017123456789', '02712345678', '01212345678', 'abcdefghijk']) {
      expect(normalizePhone(bad)).toBeNull()
    }
  })
  it('দেখানোর ফরম্যাট', () => {
    expect(prettyPhone('01712345678')).toBe('০১৭১২-৩৪৫৬৭৮')
    expect(digitsOnly('০১৭-1২')).toBe('01712')
  })
})

describe('সেশন', () => {
  it('ভূমিকা অনুযায়ী হোম', () => { expect(homeOf('driver')).toBe('/driver'); expect(homeOf('passenger')).toBe('/') })
  it('লগইন ও লগআউট', () => {
    expect(getSession()).toBeNull()
    login('01712345678', 'driver')
    expect(getSession()).toEqual({ phone: '01712345678', role: 'driver' })
    logout()
    expect(getSession()).toBeNull()
  })
})
