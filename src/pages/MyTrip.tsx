import { useQuery } from '@tanstack/react-query'
import { Check, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getMyTrip } from '../api'
import { TripDay } from '../components/TripDay'
import { CarImage, Loading, PageHeader, Pill } from '../components/ui'
import { taka } from '../lib/format'
import { useConfirmedThreads } from '../lib/negotiation'
import { useRoute } from '../lib/route'
import { useMyPost } from '../lib/sharePost'
import { useThread } from '../lib/chat'
import { useDay } from '../lib/tripDay'

const MY_TRIP_DRIVER = 'd1'
import type { TripStep } from '../types'

const STEPS: { key: TripStep; label: string; sub?: string }[] = [
  { key: 'requested', label: 'বুকিং পাঠানো হয়েছে' },
  { key: 'fare_agreed', label: 'ভাড়া ঠিক হয়েছে', sub: 'দুই পক্ষ কনফার্ম' },
  { key: 'departing', label: 'ড্রাইভার রওনা দেবেন' },
  { key: 'arrived', label: 'ঢাকায় পৌঁছানো' },
  { key: 'rated', label: 'রেটিং দিন' },
]

export default function MyTrip() {
  const { data: trip, isLoading } = useQuery({ queryKey: ['my-trip'], queryFn: getMyTrip })
  const [seats, setSeats] = useState<1 | 2>(1)
  const myPost = useMyPost()
  const route = useRoute()
  const confirmed = useConfirmedThreads()
  const day = useDay('driver:t1')
  const driverChat = useThread(MY_TRIP_DRIVER)
  const routeText = `${route.from} → ${route.to}`

  if (isLoading || !trip) return <Loading />
  const stepKey: TripStep = day.status === 'scheduled' ? 'fare_agreed' : day.status === 'done' ? 'arrived' : 'departing'
  const current = STEPS.findIndex((s) => s.key === stepKey)

  return (
    <>
      <PageHeader title="আমার ট্রিপ" back={false} />
      <main className="grid gap-3.5 px-5 md:grid-cols-2 md:items-start">
        <section className="rounded-3xl bg-surf p-4">
          <div className="flex items-center justify-between">
            <Pill><Check size={13} aria-hidden="true" /> কনফার্ম</Pill>
            <p className="text-[13px] text-mu">{trip.departAt}</p>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <CarImage type={trip.vehicleType} width={150} />
            <div>
              <h2 className="font-bold leading-tight">{trip.driverName}</h2>
              <p className="text-xs text-mu">{trip.model}</p>
              <p className="mt-1.5 text-xs text-mu">ঠিক হওয়া ভাড়া</p>
              <p className="text-[21px] font-bold leading-tight">{taka(trip.agreedFare)}</p>
            </div>
          </div>
        </section>

        <ol className="rounded-[22px] bg-surf px-4 py-2.5" aria-label="ট্রিপের ধাপ">
          {STEPS.map((s, i) => {
            const state = i < current ? 'done' : i === current ? 'now' : 'todo'
            return (
              <li key={s.key} className="flex items-center gap-3 py-[5px]" aria-current={state === 'now' ? 'step' : undefined}>
                {state === 'done' && <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-white text-ink"><Check size={13} strokeWidth={3} /></span>}
                {state === 'now' && <span className="h-[22px] w-[22px] rounded-full border-2 border-ink bg-lime" />}
                {state === 'todo' && <span className="h-[22px] w-[22px] rounded-full border-2 border-[#4A4A50]" />}
                <span className={`text-[15px] ${state === 'now' ? 'font-bold' : 'font-medium'} ${state === 'todo' ? 'text-mu' : ''}`}>
                  {s.label}
                  {s.sub && <span className="text-xs text-mu"> · {s.sub}</span>}
                </span>
              </li>
            )
          })}
        </ol>

        <div className="flex flex-col gap-3.5 md:col-span-2 lg:col-span-1">
          <TripDay tripKey="driver:t1" role="passenger" peerName={trip.driverName} peerLabel="আপনার ড্রাইভার" route={routeText} when={trip.departAt} pickup={route.from} vehicle={trip.model} plate={trip.plate} chatTo={driverChat.started ? `/chat/${trip.driverId}` : undefined} />
          {confirmed.map(({ key, t }) => {
            const host = key.startsWith('host:')
            return (
              <div key={key} className="flex flex-col gap-1.5">
                <p className="px-1 text-sm font-semibold text-mu">{host ? 'আপনার সিট শেয়ার · জয়েনকারী' : 'সিট শেয়ার ট্রিপ'}</p>
                <TripDay tripKey={key} role={host ? 'provider' : 'passenger'} peerName={t.peer.name} peerLabel={host ? 'জয়েনকারী' : 'হোস্ট'} route={routeText} when={t.info.departAt} pickup={t.info.pickup} womenOnly={host ? myPost?.womenOnly : undefined} chatTo={`/share/chat/${host ? 'host' : 'join'}/${key.slice(key.indexOf(':') + 1)}`} />
              </div>
            )
          })}
        </div>

        <section className="rounded-3xl bg-surf2 p-4 md:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[40%_60%_55%_45%] bg-lime text-ink">
              <Users size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-[17px] font-bold leading-tight">সিট শেয়ার করে ভাড়া কমান</h2>
              <p className="text-xs text-[#CFCEC8]">খালি সিট পোস্ট করুন, জয়েনকারী ক্যাশ দেবে</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2" role="group" aria-label="কয়টা সিট">
            {([1, 2] as const).map((n) => (
              <button key={n} type="button" aria-pressed={seats === n} onClick={() => setSeats(n)} className={`h-11 rounded-full px-4 text-sm font-bold ${seats === n ? 'bg-lime text-ink' : 'bg-white/10'}`}>
                {n === 1 ? '১টা সিট' : '২টা সিট'}
              </button>
            ))}
          </div>
          <Link to={`/share/new?seats=${seats}`} className="mt-3 flex h-12 w-full items-center justify-center rounded-[15px] bg-lime font-bold text-ink">
            {myPost ? 'আপনার পোস্ট দেখুন' : 'সিট পোস্ট করুন'}
          </Link>
        </section>
      </main>
    </>
  )
}
