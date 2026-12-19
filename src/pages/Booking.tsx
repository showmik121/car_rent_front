import { useMutation, useQuery } from '@tanstack/react-query'
import { Clock, Lock, MessageSquare, Minus, Phone, Plus, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { confirmBooking, getDriver, requestBookingQuote } from '../api'
import { TimeSheet } from '../components/TimeSheet'
import { Loading, PageHeader, PrimaryButton } from '../components/ui'
import { VEHICLES } from '../data/vehicles'
import { bn, taka } from '../lib/format'
import { success } from '../lib/haptics'
import { useRoute } from '../lib/route'
import { DRIVER_COST_PER_NIGHT, DRIVER_COST_SAME_DAY, dayLabel, driverCost, formatWhen, nightsBetween, roundFare, setReturnAt, setWhen, timeLabel, useReturnAt, useTripKind, useWhen } from '../lib/schedule'

export default function Booking() {
  const route = useRoute()
  const { driverId = '' } = useParams()
  const nav = useNavigate()
  const { data: d } = useQuery({ queryKey: ['driver', driverId], queryFn: () => getDriver(driverId) })
  // বুকিং পেজ খুললেই অনুরোধ যায়; ভাড়া শুধু এখানে আসে
  const { data: quote, isLoading: quoteLoading } = useQuery({ queryKey: ['quote', driverId], queryFn: () => requestBookingQuote(driverId) })

  const [passengers, setPassengers] = useState(3)
  const [finalFare, setFinalFare] = useState('')
  const when = useWhen()
  const [timeOpen, setTimeOpen] = useState(false)
  const [backOpen, setBackOpen] = useState(false)
  const round = useTripKind() === 'round'
  const back = useReturnAt()
  const cost = driverCost(when, back)
  const nights = nightsBetween(when, back)
  const maxSeats = d ? VEHICLES[d.vehicleType].seats : 10

  const confirm = useMutation({
    mutationFn: confirmBooking,
    onSuccess: () => {
      success()
      nav('/trip')
    },
  })

  // ড্রাইভারের ভাড়া এলে চূড়ান্ত ভাড়ার ঘরে বসে যায়, দরকারে বদলানো যায়
  useEffect(() => {
    if (quote) setFinalFare(String(round ? roundFare(quote.listedFare, when, back) : quote.listedFare))
  }, [quote, round, when, back])

  const fareNumber = Number(finalFare.replace(/[^0-9]/g, ''))
  const fareValid = fareNumber >= 500 && fareNumber <= 10000

  if (!d) return <Loading />

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader title="বুকিং" sub={`${d.name} · ${d.model}`} />
      <form
        className="flex flex-1 flex-col gap-3.5 px-5 pb-0 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (!fareValid) return
          confirm.mutate({ driverId, date: when == null ? 'আজ' : dayLabel(when), time: when == null ? 'এখনই' : timeLabel(when), pickup: route.from, passengers, agreedFare: fareNumber })
        }}
      >
        <div className="contents lg:flex lg:flex-col lg:gap-3.5">
        <div className="flex gap-3 rounded-3xl bg-surf p-4">
          <div className="flex flex-col items-center pt-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white" />
            <span className="my-1 h-[30px] border-l-2 border-dashed border-[#55555C]" />
            <span className="h-[11px] w-[11px] rounded-[2px] border-2 border-ink bg-lime" />
          </div>
          <div className="flex flex-1 flex-col gap-3.5">
            <div>
              <p className="text-xs text-mu">পিকআপ</p>
              <p className="font-bold leading-tight">{route.from}</p>
            </div>
            <div>
              <p className="text-xs text-mu">গন্তব্য</p>
              <p className="font-bold leading-tight">{route.to}</p>
            </div>
          </div>
        </div>

        <button type="button" onClick={() => setTimeOpen(true)} className="flex items-center gap-2.5 rounded-[18px] bg-surf px-3.5 py-2.5 text-left">
          <Clock size={20} aria-hidden="true" />
          <span className="flex-1">
            <span className="block text-xs text-mu">কখন</span>
            <span className="block font-bold">{formatWhen(when)}</span>
          </span>
          <span className="text-sm font-semibold text-lime">বদলান</span>
        </button>

        {round && (
          <button type="button" onClick={() => setBackOpen(true)} className="flex items-center gap-2.5 rounded-[18px] bg-surf px-3.5 py-2.5 text-left">
            <Clock size={20} aria-hidden="true" />
            <span className="flex-1">
              <span className="block text-xs text-mu">ফেরার সময় · রাউন্ড ট্রিপ</span>
              <span className="block font-bold">{back == null ? 'বাছুন' : formatWhen(back)}</span>
            </span>
            <span className="text-sm font-semibold text-lime">বদলান</span>
          </button>
        )}

        <div className="flex items-center gap-2.5 rounded-[18px] bg-surf py-2 pl-3.5 pr-2">
          <User size={20} aria-hidden="true" />
          <div className="flex-1">
            <p className="text-xs text-mu">যাত্রী</p>
            <p className="font-bold" aria-live="polite">{bn(passengers)} জন</p>
          </div>
          <button type="button" aria-label="যাত্রী কমান" disabled={passengers <= 1} onClick={() => setPassengers((p) => p - 1)} className="flex h-11 w-11 items-center justify-center rounded-xl bg-bg disabled:opacity-40">
            <Minus size={18} />
          </button>
          <button type="button" aria-label="যাত্রী বাড়ান" disabled={passengers >= maxSeats} onClick={() => setPassengers((p) => p + 1)} className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-ink disabled:opacity-40">
            <Plus size={18} />
          </button>
        </div>
        </div>

        <div className="contents lg:flex lg:flex-col lg:gap-3.5">
        <section aria-label="ড্রাইভারের ভাড়া" className="rounded-3xl bg-surf2 px-[18px] py-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            <Lock size={16} className="text-lime" aria-hidden="true" /> ড্রাইভারের ভাড়া
          </p>
          <p className="mt-1 text-4xl font-bold leading-tight text-lime">{quoteLoading || !quote ? '…' : taka(round ? roundFare(quote.listedFare, when, back) : quote.listedFare)}</p>
          {round && quote && (
            <div className="mt-2 text-sm text-mu">
              <p className="flex justify-between"><span>যাওয়া</span><span>{taka(quote.listedFare)}</span></p>
              <p className="flex justify-between"><span>ফেরা</span><span>{taka(quote.listedFare)}</span></p>
              <p className="flex justify-between text-white"><span>ড্রাইভার খরচ{nights > 0 ? ` (${bn(nights)} রাত × ${taka(DRIVER_COST_PER_NIGHT)})` : ` (অপেক্ষা ও ভাতা)`}</span><span>+ {taka(cost)}</span></p>
              {nights === 0 && <p className="mt-1 text-[12px]">রাত কাটালে প্রতি রাতে {taka(DRIVER_COST_PER_NIGHT)}। একই দিনে {taka(DRIVER_COST_SAME_DAY)}।</p>}
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <a href="tel:" className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 text-sm font-semibold">
              <Phone size={16} aria-hidden="true" /> কল
            </a>
            <a href="https://wa.me/" target="_blank" rel="noreferrer" className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 text-sm font-semibold">
              <MessageSquare size={16} aria-hidden="true" /> WhatsApp
            </a>
          </div>
        </section>

        <div className="rounded-[18px] border-[1.5px] border-lime bg-surf px-3.5 py-2.5">
          <label htmlFor="final-fare" className="block text-xs text-mu">চূড়ান্ত ভাড়া</label>
          <div className="flex items-center gap-1 text-lg font-bold">
            <span aria-hidden="true">৳</span>
            <input
              id="final-fare"
              inputMode="numeric"
              autoComplete="off"
              value={finalFare}
              onChange={(e) => setFinalFare(e.target.value)}
              className="w-full bg-transparent outline-none placeholder:text-[#5A5A60]"
            />
          </div>
        </div>
        {finalFare && !fareValid && <p role="alert" className="-mt-2 text-[13px] text-[#FF9C8A]">৫০০ থেকে ১০,০০০ টাকার মধ্যে লিখুন</p>}

        <div className="flex-1 lg:hidden" />
        <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-bg via-bg to-transparent px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 lg:static lg:mx-0 lg:bg-none lg:p-0">
          <PrimaryButton type="submit" disabled={!fareValid || confirm.isPending}>
            {confirm.isPending ? 'পাঠানো হচ্ছে…' : 'কনফার্ম করুন'}
          </PrimaryButton>
        </div>
        </div>
      </form>
      {backOpen && (
        <TimeSheet
          title="ফেরার সময়"
          min={when ?? Date.now()}
          value={back ?? Math.max(when ?? Date.now(), Date.now()) + 5 * 3_600_000}
          onDone={(ts) => { setReturnAt(ts); setBackOpen(false) }}
          onClose={() => setBackOpen(false)}
        />
      )}
      {timeOpen && <TimeSheet value={when} onDone={(ts) => { setWhen(ts); setTimeOpen(false) }} onClose={() => setTimeOpen(false)} />}
    </div>
  )
}
