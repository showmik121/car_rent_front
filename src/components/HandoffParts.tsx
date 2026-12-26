import { splitOf } from '../lib/community'
import type { Handoff } from '../lib/community'
import { isConfirmed } from '../lib/community'
import { bn, taka } from '../lib/format'
import { Pill } from './ui'

/** মোট ভাড়া / যাত্রী-দাতার ভাগ / চালকের ভাগ */
export function SplitGrid({ h, muted }: { h: Handoff; muted?: boolean }) {
  const { giver, taker } = splitOf(h.fare, h.sharePct)
  return (
    <div className={`grid grid-cols-3 gap-2 rounded-2xl p-3 text-center ${muted ? 'bg-[#1A1A1C]' : 'bg-bg'}`}>
      <div><p className="text-xs text-mu">মোট ভাড়া</p><p className="font-bold">{taka(h.fare)}</p></div>
      <div><p className="text-xs text-mu">যাত্রী-দাতা ({bn(h.sharePct)}%)</p><p className={`font-bold ${muted ? '' : 'text-lime'}`}>{taka(giver)}</p></div>
      <div><p className="text-xs text-mu">চালক পান</p><p className="font-bold">{taka(taker)}</p></div>
    </div>
  )
}

export function StatusPill({ h }: { h: Handoff }) {
  if (h.status === 'closed') return <Pill tone="plain">বন্ধ</Pill>
  if (isConfirmed(h)) return <span className="rounded-full bg-[#3A3A3E] px-2.5 py-1 text-xs font-semibold text-[#B5B5B0]">কনফার্মড</span>
  if (h.status === 'taken') return <Pill tone="plain">যাত্রীর সম্মতির অপেক্ষা</Pill>
  return <Pill tone="lime">খোলা</Pill>
}
