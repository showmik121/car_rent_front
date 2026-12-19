import { useQuery } from '@tanstack/react-query'
import { ArrowDownUp, ArrowUp, Banknote, CalendarDays, ChevronDown, ChevronLeft, Fuel, Sparkles, User, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { vehicleSummary } from '../api'
import { MapSketch } from '../components/MapSketch'
import { CarImage } from '../components/ui'
import { TimeSheet } from '../components/TimeSheet'
import { VEHICLES, VEHICLE_ORDER, isVehicleType } from '../data/vehicles'
import { bn } from '../lib/format'
import { DRIVER_COST_PER_NIGHT, DRIVER_COST_SAME_DAY, driverCost, formatWhen, nightsBetween, roundFare, setReturnAt, setTripKind, setWhen, useReturnAt, useTripKind, useWhen } from '../lib/schedule'
import type { VehicleType } from '../types'

/** আনুমানিক ভাড়ার ধাপ। কোনো ড্রাইভারের আসল ভাড়া নয়, সেটা বুকিং পাঠালে দেখায় */
const RANGE: Record<VehicleType, [number, number]> = {
  hiace: [2400, 2800], noah: [2300, 2600], premio: [2200, 2500], allion: [2300, 2600], axio: [2200, 2450], fielder: [2200, 2500],
}
const rangeOne = (t: VehicleType) => rangeText(t)
const money = (n: number) => `৳${bn(n.toLocaleString('en-US'))}`
const rangeText = (t: VehicleType, round = false, go: number | null = null, back: number | null = null) => {
  const [lo, hi] = RANGE[t]
  return round ? `${money(roundFare(lo, go, back))} – ${money(roundFare(hi, go, back))}` : `${money(lo)} – ${money(hi)}`
}

export default function ChooseRide() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const initial = params.get('type')
  const [selected, setSelected] = useState<VehicleType>(isVehicleType(initial) ? initial : 'hiace')
  const [timeOpen, setTimeOpen] = useState(false)
  const [backOpen, setBackOpen] = useState(false)
  const when = useWhen()
  const kind = useTripKind()
  const back = useReturnAt()
  const round = kind === 'round'
  const cost = driverCost(when, back)
  const nights = nightsBetween(when, back)
  const rt = (t: VehicleType) => rangeText(t, round, when, back)
  const { data: counts } = useQuery({ queryKey: ['vehicle-summary'], queryFn: vehicleSummary })

  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_460px] lg:items-start lg:gap-6 lg:px-5">
      <div className="relative h-[190px] shrink-0 lg:sticky lg:top-20 lg:aspect-[330/240] lg:h-auto lg:overflow-hidden lg:rounded-[28px]">
        <MapSketch tall />
        <button type="button" aria-label="পেছনে" onClick={() => nav(-1)} className="absolute left-4 top-4 flex h-[46px] w-[46px] items-center justify-center rounded-2xl bg-surf">
          <ChevronLeft size={22} />
        </button>
      </div>

      <div className="relative -mt-7 flex flex-1 flex-col rounded-t-[26px] bg-surf shadow-[0_-6px_20px_rgba(0,0,0,.4)] lg:mt-0 lg:rounded-[28px] lg:shadow-none">
        <div className="mx-auto mt-2.5 h-[5px] w-11 rounded bg-[#3A3A40] lg:hidden" aria-hidden="true" />

        <div className="flex items-center justify-between gap-3 px-5 pb-2 pt-3.5">
          <h1 className="text-xl font-bold leading-tight">গাড়ি ভাড়ার বিবরণ</h1>
          <button type="button" onClick={() => setTimeOpen(true)} className="flex h-11 shrink-0 items-center gap-2 rounded-xl border border-line px-3 text-sm font-semibold">
            <CalendarDays size={18} className="text-lime" aria-hidden="true" />
            {formatWhen(when)}
            <ChevronDown size={16} className="text-mu" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 pb-2">
          <div role="tablist" aria-label="ট্রিপের ধরন" className="grid grid-cols-2 gap-1 rounded-2xl bg-bg p-1">
            {([['oneway', 'এক দিকে', <ArrowUp key="a" size={18} />], ['round', 'রাউন্ড ট্রিপ', <ArrowDownUp key="b" size={18} />]] as const).map(([k, label, icon]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={kind === k}
                onClick={() => setTripKind(k)}
                className={`flex h-11 items-center justify-center gap-2 rounded-xl text-[15px] font-bold ${kind === k ? 'bg-lime text-ink' : 'text-mu'}`}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>
          {round && (
            <button type="button" onClick={() => setBackOpen(true)} className="mt-2 flex min-h-12 w-full items-center gap-2.5 rounded-xl border border-line px-3 text-left">
              <CalendarDays size={18} className="text-lime" aria-hidden="true" />
              <span className="flex-1">
                <span className="block text-xs text-mu">ফেরার সময়</span>
                <span className="block text-[15px] font-semibold">{back == null ? 'ফেরার সময় বাছুন' : formatWhen(back)}</span>
              </span>
              <ChevronDown size={16} className="text-mu" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-1.5 px-3 pb-44 lg:pb-4">
          {VEHICLE_ORDER.map((t) => (
            <RideRow key={t} type={t} range={rt(t)} count={counts?.[t]} selected={selected === t} onSelect={setSelected} />
          ))}

          <div className="mx-1 mt-3 rounded-2xl bg-okbg p-4 text-ok">
            <p className="text-[17px] font-bold leading-snug">সব খরচ সহ ভাড়া! আপনি যে ভাড়া ঠিক করবেন তার মধ্যে থাকবে:</p>
            <ul className="mt-2.5 flex flex-col gap-2 text-[15px]">
              <li className="flex items-center gap-2.5"><Banknote size={18} aria-hidden="true" />টোল ও পার্কিং ফি</li>
              <li className="flex items-center gap-2.5"><Fuel size={18} aria-hidden="true" />তেল বা গ্যাসের খরচ</li>
              <li className="flex items-center gap-2.5"><UserRound size={18} aria-hidden="true" />ড্রাইভারের খরচ ও ভাতা</li>
            </ul>
            {round && (
              <div className="mt-3 rounded-xl bg-black/25 p-3 text-[15px]">
                <p className="mb-1.5 font-bold">{VEHICLES[selected].fullName}, রাউন্ড ট্রিপ</p>
                <p className="flex justify-between"><span>যাওয়া</span><span>{rangeOne(selected)}</span></p>
                <p className="flex justify-between"><span>ফেরা</span><span>{rangeOne(selected)}</span></p>
                <p className="flex justify-between font-semibold"><span>ড্রাইভার খরচ{nights > 0 ? ` (${bn(nights)} রাত)` : ' (অপেক্ষা ও ভাতা)'}</span><span>+ {money(cost)}</span></p>
                <p className="mt-1.5 text-[13px] opacity-80">একই দিনে ফিরলে {money(DRIVER_COST_SAME_DAY)}, রাত কাটালে প্রতি রাতে {money(DRIVER_COST_PER_NIGHT)}।</p>
              </div>
            )}
            <p className="mt-3 text-[13px] opacity-80">দাম আনুমানিক। ড্রাইভারের আসল ভাড়া বুকিং পাঠালে দেখাবে, কথা বলে বদলানো যাবে।</p>
          </div>

          <h2 className="px-2 pb-1 pt-4 text-xl font-bold">আরও</h2>
          <OtherRow onClick={() => nav('/share')} type="hiace" title="সিট শেয়ার" seats="১–২" price="৳৮০০+" line="আজ ৩টা পোস্ট আছে" desc="অন্যের বুক করা গাড়িতে খালি সিট" badge />
          <OtherRow onClick={() => nav('/return')} type="noah" title="ফিরতি ট্রিপ" seats="১–৩" price="কম ভাড়া" line="এখন ২টা গাড়ি ফিরছে" desc="ঢাকা থেকে কাপাসিয়া, ২ ঘণ্টার পোস্ট" />
          <OtherRow type="hiace" title="বিয়ে ও ইভেন্ট" seats="১০" price="কথা বলে" line="আগে থেকে বুক করুন" desc="কয়েকটা গাড়ি একসাথে (শিগগির আসছে)" />
        </div>

        <div className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-[480px] border-t border-line bg-surf px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 lg:sticky lg:max-w-none lg:rounded-b-[28px]">
          <button type="button" onClick={() => nav(`/drivers?type=${selected}`)} className="flex h-14 w-full flex-col items-center justify-center rounded-[18px] bg-lime leading-tight text-ink">
            <span className="text-lg font-bold">{VEHICLES[selected].fullName} বাছুন</span>
            <span className="text-[13px] font-semibold">আনুমানিক {rt(selected)}{round ? ' · রাউন্ড ট্রিপ' : ''}</span>
          </button>
        </div>
      </div>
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

function Seats({ n }: { n: string }) {
  return (
    <span className="flex items-center gap-0.5 text-[13px] font-semibold">
      <User size={13} className="fill-white" aria-hidden="true" />
      <span className="sr-only">আসন</span>
      {n}
    </span>
  )
}

function RideRow({ type, range, count, selected, onSelect }: { type: VehicleType; range: string; count?: number; selected: boolean; onSelect: (t: VehicleType) => void }) {
  const v = VEHICLES[type]
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(type)}
      className={`flex min-h-[88px] items-center gap-2.5 rounded-[18px] border-2 py-2.5 pl-1.5 pr-3 text-left ${selected ? 'border-lime bg-surf2' : 'border-transparent'}`}
    >
      <span className="flex w-24 shrink-0 justify-center">
        <CarImage type={type} width={92} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="flex items-center gap-1.5 text-lg font-bold leading-tight">
            {v.fullName}
            <Seats n={bn(v.seats)} />
          </span>
        </span>
        <span className="block text-[15px] font-bold text-lime">{range}</span>
        <span className="block text-[13px] text-mu">{v.tagline}</span>
        <span className="block text-[13px]">{count === undefined ? '…' : count > 0 ? `${bn(count)} জন ড্রাইভার আছে` : 'এখন কেউ নেই'}</span>
      </span>
    </button>
  )
}

function OtherRow({ type, title, seats, price, line, desc, badge, onClick }: { type: VehicleType; title: string; seats: string; price: string; line: string; desc: string; badge?: boolean; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={!onClick} className="flex items-center gap-2.5 rounded-[18px] border-2 border-transparent py-2.5 pl-1.5 pr-3 text-left disabled:opacity-70">
      <span className="relative flex w-24 shrink-0 justify-center">
        <CarImage type={type} width={92} />
        {badge && <Sparkles size={20} className="absolute -left-0.5 -top-2 fill-lime text-lime" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="flex items-center gap-1.5 text-lg font-bold leading-tight">
            {title}
            <Seats n={seats} />
          </span>
          <span className="whitespace-nowrap font-bold">{price}</span>
        </span>
        <span className="block text-sm">{line}</span>
        <span className="block text-[13px] text-mu">{desc}</span>
      </span>
    </button>
  )
}
