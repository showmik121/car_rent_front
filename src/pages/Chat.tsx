import { useMutation, useQuery } from '@tanstack/react-query'
import { Check, ChevronLeft, Clock, Minus, Phone, Plus, Send, User, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { confirmBooking, getDriver, requestBookingQuote } from '../api'
import { TimeSheet } from '../components/TimeSheet'
import { Bubble, Typing } from '../components/ChatParts'
import { Avatar, Loading } from '../components/ui'
import { VEHICLES } from '../data/vehicles'
import { beginChat, confirmThread, noteChange, offersOf, sendOffer, sendText, useThread } from '../lib/chat'
import { bn, taka } from '../lib/format'
import { success } from '../lib/haptics'
import { useRoute } from '../lib/route'
import { dayLabel, formatWhen, roundFare, setReturnAt, setWhen, timeLabel, useReturnAt, useTripKind, useWhen } from '../lib/schedule'

export default function Chat() {
  const { driverId = '' } = useParams()
  const nav = useNavigate()
  const route = useRoute()
  const when = useWhen()
  const round = useTripKind() === 'round'
  const back = useReturnAt()
  const { data: d } = useQuery({ queryKey: ['driver', driverId], queryFn: () => getDriver(driverId) })
  // রিকোয়েস্ট যাওয়ার পরই ভাড়া আসে; ভাড়া শুধু এই চ্যাটে বুককারী দেখেন
  const { data: quote } = useQuery({ queryKey: ['quote', driverId], queryFn: () => requestBookingQuote(driverId) })
  const t = useThread(driverId)

  const [passengers, setPassengers] = useState(3)
  const [timeOpen, setTimeOpen] = useState(false)
  const [backOpen, setBackOpen] = useState(false)
  const [text, setText] = useState('')
  const [offerMode, setOfferMode] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (quote) beginChat(driverId, round ? roundFare(quote.listedFare, when, back) : quote.listedFare, round)
    // শুধু প্রথমবার; পরে সময় বদলালে চলমান দরদাম বদলায় না
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote, driverId])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [t.msgs.length, t.typing])

  const confirm = useMutation({
    mutationFn: confirmBooking,
    onSuccess: (_r, vars) => {
      success()
      confirmThread(driverId, vars.agreedFare)
    },
  })

  if (!d) return <Loading />

  const offers = offersOf(t)
  const latest = offers[offers.length - 1]
  const confirmed = t.status === 'confirmed'
  const canConfirm = !confirmed && !!latest?.agreed
  const maxSeats = VEHICLES[d.vehicleType].seats

  const amount = Number(text.replace(/[^0-9]/g, ''))
  const offerValid = amount >= 500 && amount <= 10000
  const canSend = offerMode ? offerValid && !t.typing : text.trim().length > 0

  const submit = () => {
    if (!canSend) return
    if (offerMode) {
      sendOffer(driverId, amount)
      setOfferMode(false)
    } else {
      sendText(driverId, text.trim())
    }
    setText('')
  }

  return (
    <div className="mx-auto flex h-dvh w-full flex-col md:max-w-2xl lg:h-[calc(100dvh-6rem)] lg:overflow-hidden lg:rounded-[28px] lg:border lg:border-line">
      <header className="flex items-center gap-3 border-b border-line px-4 pb-3 pt-4">
        <button type="button" aria-label="পেছনে" onClick={() => nav(-1)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surf">
          <ChevronLeft size={22} />
        </button>
        <Avatar initial={d.initial} size={42} accent />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[17px] font-bold leading-tight">{d.name}</h1>
          <p className="truncate text-xs text-mu">{d.model} {d.year} · {d.stand}</p>
        </div>
        {confirmed && (
          <Link to="/trip" aria-label="ড্রাইভারের নাম্বার ও ট্রিপের তথ্য" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surf">
            <Phone size={19} />
          </Link>
        )}
      </header>

      <div role="log" aria-live="polite" aria-label="চ্যাট" className="flex-1 overflow-y-auto overscroll-contain px-4 py-3">
        <TripCard
          from={route.from}
          to={route.to}
          when={when}
          back={round ? back : undefined}
          passengers={passengers}
          maxSeats={maxSeats}
          locked={confirmed}
          onPassengers={setPassengers}
          onTime={() => setTimeOpen(true)}
          onBack={() => setBackOpen(true)}
        />
        <div className="mt-3 flex flex-col gap-2">
          {t.msgs.map((m) => (
            <Bubble key={m.id} m={m} latestOfferId={latest?.id} confirmed={confirmed} />
          ))}
          {t.typing && <Typing />}
          {!t.started && <Typing />}
        </div>
        <div ref={endRef} />
      </div>

      {confirmed ? (
        <div className="mx-4 mb-2 flex items-center gap-3 rounded-2xl bg-okbg px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ok text-ink"><Check size={18} /></span>
          <p className="flex-1 text-sm font-semibold text-ok">বুকিং কনফার্ম · {taka(t.fare ?? 0)}</p>
          <Link to="/trip" className="rounded-xl bg-ok px-3.5 py-2 text-sm font-bold text-ink">নাম্বার ও PIN</Link>
        </div>
      ) : (
        canConfirm && latest && (
          <div className="mx-4 mb-2 flex items-center gap-3 rounded-2xl border-[1.5px] border-lime bg-surf px-4 py-2.5">
            <div className="flex-1">
              <p className="text-xs text-mu">সর্বশেষ ভাড়া · ড্রাইভার রাজি</p>
              <p className="text-xl font-bold leading-tight text-lime">{taka(latest.amount)}</p>
            </div>
            <button
              type="button"
              disabled={confirm.isPending}
              onClick={() => confirm.mutate({ driverId, date: when == null ? 'আজ' : dayLabel(when), time: when == null ? 'এখনই' : timeLabel(when), pickup: route.from, passengers, agreedFare: latest.amount })}
              className="flex h-12 items-center gap-2 rounded-[14px] bg-lime px-5 text-[16px] font-bold text-ink disabled:opacity-50"
            >
              {confirm.isPending ? 'হচ্ছে…' : 'কনফার্ম করুন'}
              <Check size={18} aria-hidden="true" />
            </button>
          </div>
        )
      )}

      {offerMode && (
        <p className="mx-4 mb-1 flex items-center gap-1.5 text-[13px] text-mu">
          আপনার ভাড়া লিখুন (৫০০ – ১০,০০০ টাকা)
          <button type="button" aria-label="প্রস্তাব বাতিল" onClick={() => { setOfferMode(false); setText('') }} className="ml-auto flex h-7 w-7 items-center justify-center rounded-full bg-surf">
            <X size={14} />
          </button>
        </p>
      )}
      <form
        className="flex items-center gap-2 border-t border-line bg-bg px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2.5"
        onSubmit={(e) => { e.preventDefault(); submit() }}
      >
        {!confirmed && (
          <button
            type="button"
            aria-label="ভাড়ার প্রস্তাব দিন"
            aria-pressed={offerMode}
            onClick={() => { setOfferMode((v) => !v); setText('') }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold ${offerMode ? 'bg-lime text-ink' : 'bg-surf text-lime'}`}
          >
            ৳
          </button>
        )}
        <input
          aria-label={offerMode ? 'আপনার ভাড়া' : 'মেসেজ'}
          inputMode={offerMode ? 'numeric' : 'text'}
          autoComplete="off"
          maxLength={offerMode ? 5 : 500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={offerMode ? 'যেমন ২২০০' : 'ড্রাইভারকে মেসেজ লিখুন'}
          className="h-11 min-w-0 flex-1 rounded-full bg-surf px-4 outline-none placeholder:text-[#6A6A70]"
        />
        <button type="submit" aria-label="পাঠান" disabled={!canSend} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime text-ink disabled:opacity-40">
          <Send size={18} />
        </button>
      </form>

      {backOpen && (
        <TimeSheet
          title="ফেরার সময়"
          min={when ?? Date.now()}
          value={back ?? Math.max(when ?? Date.now(), Date.now()) + 5 * 3_600_000}
          onDone={(ts) => { setReturnAt(ts); setBackOpen(false); noteChange(driverId, `ফেরার সময় বদলানো হয়েছে: ${formatWhen(ts)}`) }}
          onClose={() => setBackOpen(false)}
        />
      )}
      {timeOpen && (
        <TimeSheet
          value={when}
          onDone={(ts) => { setWhen(ts); setTimeOpen(false); noteChange(driverId, `যাত্রার সময় বদলানো হয়েছে: ${formatWhen(ts)}`) }}
          onClose={() => setTimeOpen(false)}
        />
      )}
    </div>
  )
}

function TripCard({ from, to, when, back, passengers, maxSeats, locked, onPassengers, onTime, onBack }: {
  from: string
  to: string
  when: number | null
  back: number | null | undefined
  passengers: number
  maxSeats: number
  locked: boolean
  onPassengers: (n: number) => void
  onTime: () => void
  onBack: () => void
}) {
  return (
    <section aria-label="বুকিং রিকোয়েস্ট" className="rounded-3xl bg-surf p-3.5">
      <div className="flex gap-3">
        <div className="flex flex-col items-center pt-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white" />
          <span className="my-1 h-[22px] border-l-2 border-dashed border-[#55555C]" />
          <span className="h-[11px] w-[11px] rounded-[2px] border-2 border-ink bg-lime" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <p className="truncate font-bold leading-tight"><span className="sr-only">পিকআপ: </span>{from}</p>
          <p className="truncate font-bold leading-tight"><span className="sr-only">গন্তব্য: </span>{to}</p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={locked} onClick={onTime} className="flex h-10 items-center gap-1.5 rounded-full bg-bg px-3.5 text-sm font-semibold disabled:opacity-70">
          <Clock size={16} aria-hidden="true" /> {formatWhen(when)}
        </button>
        {back !== undefined && (
          <button type="button" disabled={locked} onClick={onBack} className="flex h-10 items-center gap-1.5 rounded-full bg-bg px-3.5 text-sm font-semibold disabled:opacity-70">
            <Clock size={16} aria-hidden="true" /> ফেরা: {back == null ? 'বাছুন' : formatWhen(back)}
          </button>
        )}
        <div className="flex h-10 items-center gap-1 rounded-full bg-bg pl-3.5 pr-1">
          <User size={16} aria-hidden="true" />
          <span className="min-w-[3.5ch] text-sm font-semibold" aria-live="polite">{bn(passengers)} জন</span>
          <button type="button" aria-label="যাত্রী কমান" disabled={locked || passengers <= 1} onClick={() => onPassengers(passengers - 1)} className="flex h-8 w-8 items-center justify-center rounded-full bg-surf2 disabled:opacity-40">
            <Minus size={15} />
          </button>
          <button type="button" aria-label="যাত্রী বাড়ান" disabled={locked || passengers >= maxSeats} onClick={() => onPassengers(passengers + 1)} className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink disabled:opacity-40">
            <Plus size={15} />
          </button>
        </div>
      </div>
    </section>
  )
}
