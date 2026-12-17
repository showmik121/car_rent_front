import { useQuery } from '@tanstack/react-query'
import { SlidersHorizontal } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { listDrivers } from '../api'
import { Avatar, CarImage, Chip, IconButton, Loading, PageHeader, Pill, PrivateNote, Rating } from '../components/ui'
import { VEHICLES, VEHICLE_ORDER, isVehicleType } from '../data/vehicles'
import { useRoute } from '../lib/route'
import type { DriverPublic } from '../types'

export default function Drivers() {
  const route = useRoute()
  const [params, setParams] = useSearchParams()
  const raw = params.get('type')
  const type = isVehicleType(raw) ? raw : undefined
  const { data, isLoading } = useQuery({ queryKey: ['drivers', type], queryFn: () => listDrivers(type) })

  const setType = (t?: string) => setParams(t ? { type: t } : {}, { replace: true })

  return (
    <>
      <PageHeader title="ড্রাইভার বাছুন" sub={`${route.from} → ${route.to}`} right={<IconButton label="ফিল্টার"><SlidersHorizontal size={20} /></IconButton>} />
      <main className="flex flex-col gap-3.5 px-5">
        <div className="no-scrollbar -mr-5 flex gap-2 overflow-x-auto pr-5" role="group" aria-label="গাড়ির ধরন">
          <Chip active={!type} onClick={() => setType()}>সব</Chip>
          {VEHICLE_ORDER.map((t) => (
            <Chip key={t} active={type === t} onClick={() => setType(t)}>{VEHICLES[t].name}</Chip>
          ))}
        </div>
        <PrivateNote>ভাড়া বুকিং পাঠালে আপনি দেখতে পাবেন</PrivateNote>

        {isLoading && <Loading />}
        {data?.length === 0 && <p className="rounded-3xl bg-surf p-6 text-center text-mu">এই ধরনের কোনো ড্রাইভার এখন নেই। অন্য গাড়ি দেখুন।</p>}
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">{data?.map((d) => <DriverCard key={d.id} d={d} />)}</div>
      </main>
    </>
  )
}

function DriverCard({ d }: { d: DriverPublic }) {
  return (
    <article className="rounded-3xl bg-surf p-3.5">
      <div className="flex items-center gap-2.5">
        <Avatar initial={d.initial} />
        <div className="flex-1">
          <h2 className="font-bold leading-tight">{d.name}</h2>
          <Rating value={d.rating} trips={d.trips} />
        </div>
        {d.availability.kind === 'now' ? <Pill>Available now</Pill> : <Pill tone="plain">{d.availability.time}</Pill>}
      </div>
      <div className="flex justify-center pb-1 pt-2">
        <CarImage type={d.vehicleType} width={250} />
      </div>
      <div className="flex items-center gap-2.5 rounded-2xl bg-bg py-2.5 pl-3.5 pr-2.5">
        <div className="flex-1">
          <p className="font-bold leading-tight">{d.model}</p>
          <p className="text-xs text-mu">{[...d.features, `${d.condition} condition`].join(' · ')}</p>
        </div>
        <Link to={`/drivers/${d.id}`} className="flex h-[42px] items-center rounded-[13px] bg-lime px-[18px] text-sm font-bold text-ink">
          Book
        </Link>
      </div>
    </article>
  )
}
