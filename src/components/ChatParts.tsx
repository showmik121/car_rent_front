import { taka } from '../lib/format'
import type { Msg, OfferMsg } from '../lib/chat'
import { timeLabel } from '../lib/schedule'

/** ভাড়ার প্রস্তাব কার্ডের লেখা: ড্রাইভার চ্যাট আর সিট শেয়ার চ্যাটে আলাদা */
export interface OfferLabels { peer: string; mine: string; peerAgreed: string; mineAgreed: string; waiting: string; typing: string }

export const DRIVER_LABELS: OfferLabels = {
  peer: 'ড্রাইভারের ভাড়া',
  mine: 'আপনার প্রস্তাব',
  peerAgreed: 'কনফার্ম করলেই বুকিং হবে',
  mineAgreed: 'ড্রাইভার রাজি',
  waiting: 'ড্রাইভারের উত্তরের অপেক্ষা…',
  typing: 'ড্রাইভার লিখছেন',
}

export function Bubble({ m, latestOfferId, confirmed, labels = DRIVER_LABELS, unit }: { m: Msg; latestOfferId: number | undefined; confirmed: boolean; labels?: OfferLabels; unit?: string }) {
  if (m.kind === 'system') {
    return <p className="my-1 max-w-[92%] self-center rounded-2xl bg-surf px-3 py-1.5 text-center text-xs text-mu">{m.text}</p>
  }
  const mine = m.from === 'me'
  const side = mine ? 'self-end items-end' : 'self-start items-start'
  return (
    <div className={`flex max-w-[82%] flex-col ${side}`}>
      {m.kind === 'text' ? (
        <p className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 ${mine ? 'rounded-br-md bg-lime text-ink' : 'rounded-bl-md bg-surf'}`}>{m.text}</p>
      ) : (
        <OfferCard m={m} mine={mine} current={m.id === latestOfferId} confirmed={confirmed} labels={labels} unit={unit} />
      )}
      <span className="mt-0.5 px-1 text-[11px] text-mu">{timeLabel(m.at)}</span>
    </div>
  )
}

function OfferCard({ m, mine, current, confirmed, labels, unit }: { m: OfferMsg; mine: boolean; current: boolean; confirmed: boolean; labels: OfferLabels; unit?: string }) {
  const status = !current
    ? { text: 'পুরনো প্রস্তাব', cls: 'text-mu' }
    : confirmed
      ? { text: 'কনফার্মড', cls: 'text-ok' }
      : m.agreed
        ? { text: mine ? labels.mineAgreed : labels.peerAgreed, cls: 'text-ok' }
        : { text: labels.waiting, cls: 'text-mu' }
  return (
    <div className={`min-w-[190px] rounded-2xl border px-4 py-3 ${mine ? 'rounded-br-md border-lime/60 bg-[#2A3012]' : 'rounded-bl-md border-line bg-surf2'} ${current ? '' : 'opacity-60'}`}>
      <p className="text-xs text-mu">{mine ? labels.mine : labels.peer}</p>
      <p className="text-2xl font-bold leading-tight text-lime">{taka(m.amount)}{unit && <span className="text-sm font-semibold text-mu"> {unit}</span>}</p>
      <p className={`mt-0.5 text-[13px] font-semibold ${status.cls}`}>{status.text}</p>
    </div>
  )
}

export function Typing({ label = DRIVER_LABELS.typing }: { label?: string }) {
  return (
    <div className="flex w-14 items-center justify-center gap-1 self-start rounded-2xl rounded-bl-md bg-surf px-3 py-3.5" role="status" aria-label={label}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-2 w-2 animate-pulse rounded-full bg-mu" style={{ animationDelay: `${i * 0.18}s` }} />
      ))}
    </div>
  )
}
