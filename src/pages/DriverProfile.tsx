import { useQuery } from '@tanstack/react-query'
import { ChevronLeft, Heart, MapPin, MessageSquare, Phone, ShieldCheck } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { getDriver } from '../api'
import { Avatar, CarImage, Loading, Pill, PrimaryButton, PrivateNote, Rating } from '../components/ui'
import { VEHICLES } from '../data/vehicles'
import { startThread } from '../lib/chat'

export default function DriverProfile() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { data: d, isLoading } = useQuery({ queryKey: ['driver', id], queryFn: () => getDriver(id) })

  if (isLoading) return <Loading />
  if (!d) return <p className="p-10 text-center text-mu">ড্রাইভার পাওয়া যায়নি।</p>

  const v = VEHICLES[d.vehicleType]

  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:min-h-0 lg:grid-cols-2 lg:items-start lg:gap-6 lg:px-5">
      <div className="relative h-[290px] shrink-0 overflow-hidden lg:sticky lg:top-20 lg:h-[520px] lg:rounded-[28px] lg:bg-surf">
        <div className="absolute -right-12 -top-2 h-[236px] w-[236px] rounded-full bg-lime lg:right-6 lg:top-16 lg:h-[340px] lg:w-[340px]" aria-hidden="true" />
        <div className="absolute inset-x-0 top-[238px] h-0.5 bg-[#3A3A40] lg:top-[400px]" aria-hidden="true" />
        <div className="absolute inset-x-5 top-4 flex justify-between">
          <button type="button" aria-label="পেছনে" onClick={() => nav(-1)} className="flex h-[46px] w-[46px] items-center justify-center rounded-2xl bg-surf">
            <ChevronLeft size={22} />
          </button>
          <button type="button" aria-label="পছন্দে রাখুন" className="flex h-[46px] w-[46px] items-center justify-center rounded-2xl bg-surf">
            <Heart size={20} />
          </button>
        </div>
        <div className="absolute inset-x-0 top-[76px] flex justify-center lg:top-[150px]">
          <CarImage type={d.vehicleType} width={330} className="lg:!w-[440px]" />
        </div>
      </div>

      <div className="relative -mt-[26px] flex flex-1 flex-col gap-3.5 rounded-t-[30px] bg-surf px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-[22px] lg:mt-0 lg:min-h-[520px] lg:rounded-[28px] lg:p-7">
        <div className="flex items-center gap-3">
          <Avatar initial={d.initial} size={54} accent />
          <div className="flex-1">
            <h1 className="text-[22px] font-bold leading-tight">{d.name}</h1>
            <Rating value={d.rating} trips={d.trips} />
            <p className="text-[13px] text-mu">{d.model} {d.year}</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          {d.verified && (
            <Pill>
              <ShieldCheck size={14} aria-hidden="true" /> Admin verified
            </Pill>
          )}
          <Pill tone="plain">{d.availability.kind === 'now' ? 'Available now' : d.availability.time}</Pill>
        </div>
        <dl className="grid grid-cols-3 gap-2">
          <Spec value={String(v.seats)} label="Seats" />
          <Spec value={d.features.includes('AC') ? 'AC' : 'Non-AC'} label="Comfort" />
          <Spec value={d.condition} label="Condition" />
        </dl>
        <p className="flex items-center gap-2.5">
          <MapPin size={20} aria-hidden="true" />
          {d.stand}
        </p>
        <div className="flex gap-2.5">
          <a href="tel:" className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[15px] border-[1.5px] border-line font-bold">
            <Phone size={18} aria-hidden="true" /> Call
          </a>
          <a href="https://wa.me/" target="_blank" rel="noreferrer" className="flex h-12 flex-1 items-center justify-center gap-2 rounded-[15px] border-[1.5px] border-line font-bold">
            <MessageSquare size={18} aria-hidden="true" /> WhatsApp
          </a>
        </div>
        <PrivateNote>Chat with the driver after you send a booking. Fare is shown there and is negotiable.</PrivateNote>
        <div className="flex-1" />
        <PrimaryButton onClick={() => { startThread(d.id); nav(`/chat/${d.id}`) }}>Send booking</PrimaryButton>
      </div>
    </div>
  )
}

function Spec({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-bg px-3 py-2.5">
      <dd className="text-lg font-bold leading-tight">{value}</dd>
      <dt className="text-xs text-mu">{label}</dt>
    </div>
  )
}
