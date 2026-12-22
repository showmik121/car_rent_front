import { Car, Check, Clock, Copy, Lock, MapPin, MessageCircle, Phone, Share2, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { advance, demoPhone, MAX_TRIES, pinFor, useDay, verifyPin } from '../lib/tripDay'
import type { DayStatus } from '../lib/tripDay'
import { bn } from '../lib/format'
import { success, tap } from '../lib/haptics'

interface Props {
  /** ট্রিপের স্থির চাবি, যেমন "driver:t1", "join:s4", "host:1" */
  tripKey: string
  /** passenger = আমি যাত্রী/জয়েনকারী; provider = আমি ড্রাইভার/হোস্ট */
  role: 'passenger' | 'provider'
  peerName: string
  peerLabel: string
  route: string
  when: string
  pickup?: string
  womenOnly?: boolean
  /** গাড়ির নাম ও নাম্বার প্লেট */
  vehicle?: string
  plate?: string
  /** চ্যাট পেজের পথ; না দিলে চ্যাট বোতাম দেখাবে না */
  chatTo?: string
}

const STAGES: { key: DayStatus; label: string }[] = [
  { key: 'scheduled', label: 'কনফার্ম' },
  { key: 'enroute', label: 'রওনা দিয়েছেন' },
  { key: 'arrived', label: 'পিকআপে পৌঁছেছেন' },
  { key: 'started', label: 'ট্রিপ চলছে' },
  { key: 'done', label: 'শেষ' },
]

/** কনফার্মের পর: নাম্বার শেয়ার, ওঠার PIN, ট্রিপের দিনের অবস্থা, পরিবারকে জানানো */
export function TripDay({ tripKey, role, peerName, peerLabel, route, when, pickup, womenOnly, vehicle, plate, chatTo }: Props) {
  const day = useDay(tripKey)
  const [pin, setPin] = useState('')
  const [msg, setMsg] = useState('')
  const [copied, setCopied] = useState(false)
  const phone = demoPhone(peerName)
  const done = day.status === 'done'
  const stage = STAGES.findIndex((s) => s.key === day.status)
  const passengerPin = pinFor(tripKey)
  const locked = day.tries >= MAX_TRIES

  const copy = async () => {
    try { await navigator.clipboard.writeText(phone); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* ক্লিপবোর্ড না থাকলে চুপ */ }
  }

  const shareText = `GariTrip ট্রিপ: ${route}, ${when}${pickup ? `, পিকআপ ${pickup}` : ''}। ${peerLabel}: ${peerName}।`
  const shareFamily = async () => {
    tap()
    try {
      if (navigator.share) await navigator.share({ text: shareText })
      else { await navigator.clipboard.writeText(shareText); setMsg('ট্রিপের তথ্য কপি হয়েছে, পরিবারকে পাঠিয়ে দিন') }
    } catch { /* শেয়ার বাতিল */ }
  }

  const submitPin = () => {
    const r = verifyPin(tripKey, pin)
    setPin('')
    if (r === 'ok') { success(); setMsg('') }
    else if (r === 'locked') setMsg('৩ বার ভুল হয়েছে। অ্যাপ সাপোর্টে জানান।')
    else setMsg(`PIN মেলেনি। আর ${bn(MAX_TRIES - day.tries - 1)} বার চেষ্টা করা যাবে`)
  }

  return (
    <section aria-label="ট্রিপের দিনের তথ্য" className="flex flex-col gap-3 rounded-3xl bg-surf p-4">
      <div className="flex items-center gap-2">
        <ShieldCheck size={18} className="text-ok" aria-hidden="true" />
        <h2 className="text-[17px] font-bold leading-tight">ট্রিপের যোগাযোগ</h2>
      </div>

      <ol className="flex flex-wrap gap-1.5" aria-label="ট্রিপের অবস্থা">
        {STAGES.map((s, i) => (
          <li key={s.key} aria-current={i === stage ? 'step' : undefined} className={`rounded-full px-3 py-1 text-xs font-semibold ${i < stage ? 'bg-okbg text-ok' : i === stage ? 'bg-lime text-ink' : 'bg-bg text-mu'}`}>
            {i < stage && <Check size={11} strokeWidth={3} className="mr-1 inline" aria-hidden="true" />}{s.label}
          </li>
        ))}
      </ol>

      <dl className="flex flex-col gap-1.5 text-sm">
        <div className="flex items-center gap-1.5"><Clock size={15} className="shrink-0 text-lime" aria-hidden="true" /><dt className="sr-only">সময়</dt><dd><b>{when}</b></dd></div>
        {pickup && <div className="flex items-center gap-1.5"><MapPin size={15} className="shrink-0 text-lime" aria-hidden="true" /><dt className="text-mu">পিকআপ:</dt><dd><b>{pickup}</b></dd></div>}
        {(vehicle || plate) && <div className="flex items-center gap-1.5"><Car size={15} className="shrink-0 text-lime" aria-hidden="true" /><dt className="text-mu">গাড়ি:</dt><dd><b>{[vehicle, plate].filter(Boolean).join(' · ')}</b></dd></div>}
      </dl>

      <div className="rounded-2xl bg-bg p-3.5">
        <p className="text-xs text-mu">{peerLabel}</p>
        <p className="font-bold leading-tight">{peerName}</p>
        {done ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-mu"><Lock size={14} aria-hidden="true" /> ট্রিপ শেষ, নাম্বার লুকানো হয়েছে</p>
        ) : (
          <>
            <p className="mt-1.5 text-xl font-bold tracking-wide" dir="ltr">{bn(phone)}</p>
            <div className="mt-2.5 flex gap-2">
              <a href={`tel:${phone}`} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[14px] bg-lime font-bold text-ink"><Phone size={16} aria-hidden="true" /> কল করুন</a>
              {chatTo && <Link to={chatTo} className="flex h-11 items-center gap-1.5 rounded-[14px] bg-surf2 px-4 text-sm font-bold"><MessageCircle size={15} aria-hidden="true" /> চ্যাট</Link>}
              <button type="button" onClick={copy} aria-label="নাম্বার কপি" className="flex h-11 items-center gap-1.5 rounded-[14px] bg-surf2 px-4 text-sm font-bold"><Copy size={15} aria-hidden="true" /> {copied ? 'কপি হয়েছে' : 'কপি'}</button>
            </div>
            <p className="mt-2 text-xs text-mu">
              এই নাম্বার শুধু এই ট্রিপের জন্য, ট্রিপ শেষের ৩ ঘণ্টা পরে লুকিয়ে যাবে।
              {womenOnly && role === 'provider' ? ' শুধু নারী পোস্টে যাত্রীরা একে অপরের নাম্বার পায় না।' : ''}
            </p>
          </>
        )}
      </div>


      {role === 'passenger' && !done && day.status !== 'started' && (
        <div className="rounded-2xl border-[1.5px] border-lime p-3.5">
          <p className="text-sm font-semibold">ওঠার PIN</p>
          <p className="text-3xl font-bold leading-tight tracking-[0.3em] text-lime" aria-label={`PIN ${bn(passengerPin)}`}>{bn(passengerPin)}</p>
          <p className="mt-1 text-xs text-mu">গাড়িতে ওঠার সময় শুধু ড্রাইভার বা হোস্টকে বলুন। আগে কাউকে দেবেন না।</p>
        </div>
      )}

      {role === 'provider' && !done && (
        <div className="flex flex-col gap-2">
          {day.status === 'scheduled' && <button type="button" onClick={() => { advance(tripKey, 'enroute'); success() }} className="h-12 rounded-[14px] bg-lime font-bold text-ink">রওনা দিয়েছি</button>}
          {day.status === 'enroute' && <button type="button" onClick={() => { advance(tripKey, 'arrived'); success() }} className="h-12 rounded-[14px] bg-lime font-bold text-ink">পিকআপে পৌঁছেছি</button>}
          {day.status === 'arrived' && <PinEntry pin={pin} setPin={setPin} onSubmit={submitPin} disabled={locked} />}
          {day.status === 'started' && <button type="button" onClick={() => { advance(tripKey, 'done'); success() }} className="h-12 rounded-[14px] bg-lime font-bold text-ink">ট্রিপ শেষ করুন</button>}
        </div>
      )}

      {msg && <p role="alert" className="text-sm text-[#FF9C8A]">{msg}</p>}

      <button type="button" onClick={shareFamily} className="flex h-11 items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-line text-sm font-bold">
        <Share2 size={15} aria-hidden="true" /> পরিবারকে ট্রিপের তথ্য পাঠান
      </button>

      <DemoPanel peerLabel={peerLabel} tripKey={tripKey} role={role} day={day.status} pin={pin} setPin={setPin} onSubmit={submitPin} locked={locked} passengerPin={passengerPin} />
    </section>
  )
}

function PinEntry({ pin, setPin, onSubmit, disabled }: { pin: string; setPin: (v: string) => void; onSubmit: () => void; disabled: boolean }) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (pin.length === 4) onSubmit() }} className="flex gap-2">
      <input aria-label="যাত্রীর ৪ সংখ্যার PIN" inputMode="numeric" autoComplete="off" maxLength={4} value={pin} disabled={disabled} onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))} placeholder="যাত্রীর PIN" className="h-12 min-w-0 flex-1 rounded-[14px] bg-bg px-4 text-center text-lg tracking-[0.3em] outline-none disabled:opacity-40" />
      <button type="submit" disabled={pin.length !== 4 || disabled} className="h-12 rounded-[14px] bg-lime px-5 font-bold text-ink disabled:opacity-40">ট্রিপ শুরু</button>
    </form>
  )
}

/** ডেমোতে অন্য পক্ষের স্ক্রিনের কাজ এখান থেকে চালানো যায়; আসল অ্যাপে থাকবে না */
function DemoPanel({ peerLabel, tripKey, role, day, pin, setPin, onSubmit, locked, passengerPin }: { peerLabel: string; tripKey: string; role: 'passenger' | 'provider'; day: DayStatus; pin: string; setPin: (v: string) => void; onSubmit: () => void; locked: boolean; passengerPin: string }) {
  if (day === 'done') return null
  return (
    <div className="rounded-2xl border border-dashed border-line p-3 text-sm">
      <p className="text-xs text-mu">ডেমো: {role === 'passenger' ? `${peerLabel.replace('আপনার ', '')}র স্ক্রিন` : 'যাত্রীর স্ক্রিন'}</p>
      {role === 'passenger' ? (
        <div className="mt-2 flex flex-col gap-2">
          {day === 'scheduled' && <button type="button" onClick={() => advance(tripKey, 'enroute')} className="h-10 rounded-xl bg-surf2 font-semibold">রওনা দিয়েছি</button>}
          {day === 'enroute' && <button type="button" onClick={() => advance(tripKey, 'arrived')} className="h-10 rounded-xl bg-surf2 font-semibold">পিকআপে পৌঁছেছি</button>}
          {day === 'arrived' && <PinEntry pin={pin} setPin={setPin} onSubmit={onSubmit} disabled={locked} />}
          {day === 'started' && <button type="button" onClick={() => advance(tripKey, 'done')} className="h-10 rounded-xl bg-surf2 font-semibold">ট্রিপ শেষ করুন</button>}
        </div>
      ) : (
        <p className="mt-1.5 text-xs text-mu">যাত্রীর PIN: <b className="text-white">{bn(passengerPin)}</b></p>
      )}
    </div>
  )
}
