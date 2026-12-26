import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Handoff } from '../community'
import { ME, acceptRequest, canChat, getHandoff, isConfirmed, isLocked, ledger, postHandoff, postTitle, requestHandoff, sendPostMessage, splitOf } from '../community'

const base: Handoff = {
  id: 1, poster: 'রহিম মিয়া', route: 'কাপাসিয়া → ঢাকা', when: 'আজ বিকাল ৫:০০', passengers: 2, vehicle: 'Hiace',
  fare: 2700, sharePct: 30, passengerOk: false, status: 'open', requests: [], msgs: [], notified: 5,
} as unknown as Handoff

describe('ভাগের হিসাব', () => {
  it('৫০ টাকায় রাউন্ড হয়, যোগফল মোট ভাড়া', () => {
    for (const [fare, pct] of [[2700, 30], [2400, 30], [2200, 20], [3000, 50], [2250, 40]]) {
      const { giver, taker } = splitOf(fare, pct)
      expect(giver % 50).toBe(0)
      expect(giver + taker).toBe(fare)
    }
    expect(splitOf(3000, 50)).toEqual({ giver: 1500, taker: 1500 })
  })
})

describe('বক্সের অবস্থা', () => {
  it('কনফার্ম মানে নেওয়া + যাত্রী রাজি, অথবা সম্পন্ন', () => {
    expect(isConfirmed(base)).toBe(false)
    expect(isConfirmed({ ...base, status: 'taken' })).toBe(false)
    expect(isConfirmed({ ...base, status: 'taken', passengerOk: true })).toBe(true)
    expect(isConfirmed({ ...base, status: 'done' })).toBe(true)
  })
  it('কনফার্ম বা বন্ধ হলে চ্যাট লক', () => {
    expect(isLocked(base)).toBe(false)
    expect(isLocked({ ...base, status: 'closed' })).toBe(true)
    expect(isLocked({ ...base, status: 'done' })).toBe(true)
  })
  it('চ্যাটে শুধু পোস্টদাতা আর "আমি যাচ্ছি" বলা ড্রাইভার', () => {
    expect(canChat(base)).toBe(false)
    expect(canChat({ ...base, poster: ME })).toBe(true)
    expect(canChat({ ...base, requests: [{ by: ME, status: 'new' }] })).toBe(true)
    expect(canChat({ ...base, requests: [{ by: 'অন্য কেউ', status: 'new' }] })).toBe(false)
  })
  it('পোস্টের নামে গন্তব্য থাকে', () => { expect(postTitle(base)).toBe('কার গাড়ি আজ বিকাল ৫:০০ ঢাকা যাচ্ছে?') })
})

describe('খাতা', () => {
  it('শুধু সম্পন্ন ট্রিপ গোনা হয়', () => {
    const mineDone = { ...base, id: 2, poster: ME, status: 'done' as const, takenBy: 'বাবুল ভাই' }
    const iTookDone = { ...base, id: 3, status: 'done' as const, takenBy: ME }
    const open = { ...base, id: 4, poster: ME }
    const { owedToMe, iOwe } = ledger([mineDone, iTookDone, open])
    expect(owedToMe).toBe(splitOf(2700, 30).giver)
    expect(iOwe).toBe(splitOf(2700, 30).giver)
  })
})

describe('পোস্ট থেকে কনফার্ম পর্যন্ত', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers() })

  it('কনফার্ম হলে বক্স লক হয়, লক হলে নতুন মেসেজ ঢোকে না', () => {
    const id = postHandoff({ route: 'কাপাসিয়া → ঢাকা', when: 'কাল সকাল ৯:০০', passengers: 2, vehicle: 'Noah', fare: 2500, sharePct: 30 })
    vi.advanceTimersByTime(2500)               // বাবুল ভাই "আমি যাচ্ছি" বলে
    acceptRequest(id, 'বাবুল ভাই')
    vi.advanceTimersByTime(2000)               // যাত্রী রাজি
    sendPostMessage(id, 'লক হওয়ার পরের মেসেজ')
    const h = getHandoff(id)!
    expect(isConfirmed(h)).toBe(true)
    expect(isLocked(h)).toBe(true)
    expect(h.msgs.some((m) => m.text === 'লক হওয়ার পরের মেসেজ')).toBe(false)
  })

  it('অন্যের পোস্টে "আমি যাচ্ছি" বললে অনুরোধ জমা হয়', () => {
    const id = 1
    const before = getHandoff(id)!
    expect(before.requests.some((r) => r.by === ME)).toBe(false)
    requestHandoff(id)
    expect(getHandoff(id)!.requests.some((r) => r.by === ME)).toBe(true)
  })
})
