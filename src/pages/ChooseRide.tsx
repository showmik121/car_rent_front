import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, Sparkles, User } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { vehicleSummary } from '../api'
import { MapSketch } from '../components/MapSketch'
import { CarImage, PrivateNote } from '../components/ui'
import { VEHICLES, isVehicleType } from '../data/vehicles'
import { bn } from '../lib/format'
import type { VehicleType } from '../types'

const POPULAR: VehicleType[] = ['noah', 'premio', 'axio', 'fielder', 'allion']

export default function ChooseRide() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const initial = params.get('type')
  const [selected, setSelected] = useState<VehicleType>(isVehicleType(initial) ? initial : 'hiace')
  const { data: counts } = useQuery({ queryKey: ['vehicle-summary'], queryFn: vehicleSummary })

  const recommended: VehicleType = 'hiace'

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
        <h1 className="border-b border-line pb-3 pt-2 text-center text-lg font-bold">গাড়ি বাছুন</h1>

        <div className="flex flex-col gap-0.5 px-3 pb-44 lg:pb-4">
          <SectionTitle>প্রস্তাবিত</SectionTitle>
          <RideRow type={recommended} count={counts?.[recommended]} minutes={10} selected={selected === recommended} onSelect={setSelected} />

          <SectionTitle>জনপ্রিয়</SectionTitle>
          {POPULAR.map((t, i) => (
            <RideRow key={t} type={t} count={counts?.[t]} minutes={[15, 5, 10, 25, 20][i]} selected={selected === t} onSelect={setSelected} />
          ))}

          <SectionTitle>আরও</SectionTitle>
          <OtherRow onClick={() => nav('/share')} type="hiace" title="সিট শেয়ার" seats="১–২" price="৳৮০০+" line="আজ ৩টা পোস্ট আছে" desc="অন্যের বুক করা গাড়িতে খালি সিট" badge />
          <OtherRow onClick={() => nav('/return')} type="noah" title="ফিরতি ট্রিপ" seats="১–৩" price="কম ভাড়া" line="এখন ২টা গাড়ি ফিরছে" desc="ঢাকা থেকে কাপাসিয়া, ২ ঘণ্টার পোস্ট" />
          <OtherRow type="hiace" title="বিয়ে ও ইভেন্ট" seats="১০" price="কথা বলে" line="আগে থেকে বুক করুন" desc="কয়েকটা গাড়ি একসাথে (শিগগির আসছে)" />
        </div>

        <div className="fixed inset-x-0 bottom-0 z-10 mx-auto w-full max-w-[480px] border-t border-line bg-surf px-5 pb-5 pt-3 lg:sticky lg:max-w-none lg:rounded-b-[28px]">
          <div className="mb-2.5">
            <PrivateNote>দাম আনুমানিক। ড্রাইভারের আসল ভাড়া বুকিং পাঠালে দেখাবে।</PrivateNote>
          </div>
          <button type="button" onClick={() => nav(`/drivers?type=${selected}`)} className="h-14 w-full rounded-[18px] bg-lime text-lg font-bold text-ink">
            {VEHICLES[selected].fullName} বাছুন
          </button>
        </div>
      </div>
    </div>
  )
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="px-2 pb-1 pt-3.5 text-xl font-bold">{children}</h2>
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

function RideRow({ type, count, minutes, selected, onSelect }: { type: VehicleType; count?: number; minutes: number; selected: boolean; onSelect: (t: VehicleType) => void }) {
  const v = VEHICLES[type]
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(type)}
      className={`flex items-center gap-2.5 rounded-[18px] border-2 py-2.5 pl-1.5 pr-3 text-left ${selected ? 'border-lime bg-surf2' : 'border-transparent'}`}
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
          <span className="whitespace-nowrap font-bold">৳২,২০০+</span>
        </span>
        <span className="block text-sm">
          {count === undefined ? '…' : count > 0 ? `${bn(count)} জন ড্রাইভার আছে · ${bn(minutes)} মিনিটে` : 'এখন কেউ নেই'}
        </span>
        <span className="block text-[13px] text-mu">{v.tagline}</span>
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
