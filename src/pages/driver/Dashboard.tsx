import { useQuery } from '@tanstack/react-query'
import { ArrowLeftRight, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { getDriverStats, listDriverBookings } from '../../api'
import { LogoutButton } from '../../components/LogoutButton'
import { DriverBell } from '../../components/DriverNotify'
import { Avatar } from '../../components/ui'
import { bn, taka } from '../../lib/format'
import type { DriverBooking } from '../../types'

export default function DriverDashboard() {
  const [online, setOnline] = useState(true)
  const [returnPosted, setReturnPosted] = useState(false)
  const { data: stats } = useQuery({ queryKey: ['driver-stats'], queryFn: getDriverStats })
  const { data: bookings } = useQuery({ queryKey: ['driver-bookings'], queryFn: listDriverBookings })

  const pending = bookings?.filter((b) => b.status !== 'confirmed') ?? []
  const today = bookings?.filter((b) => b.status === 'confirmed') ?? []

  return (
    <>
      <header className="flex items-center gap-3 px-5 pb-2.5 pt-4">
        <Avatar initial="ক" size={48} accent />
        <div className="flex-1">
          <h1 className="text-xl font-bold leading-tight">করিম ভাই</h1>
          <p className="text-[13px] text-mu">Toyota HiAce · ড্রাইভার</p>
        </div>
        <DriverBell />
        <LogoutButton className="h-11 w-11 rounded-2xl bg-surf lg:hidden" />
        <span className={`hidden text-[13px] font-bold sm:inline ${online ? 'text-ok' : 'text-mu'}`}>{online ? 'অনলাইন' : 'অফলাইন'}</span>
        <button
          type="button"
          role="switch"
          aria-checked={online}
          aria-label="অনলাইন থাকুন"
          onClick={() => setOnline((x) => !x)}
          className={`relative h-[30px] w-[50px] rounded-full ${online ? 'bg-lime' : 'bg-surf2'}`}
        >
          <span className={`absolute top-1 h-[22px] w-[22px] rounded-full transition-all ${online ? 'right-1 bg-ink' : 'left-1 bg-mu'}`} />
        </button>
      </header>

      <main className="grid gap-3.5 px-5 lg:grid-cols-2 lg:items-start lg:gap-x-6">
        <div className="flex flex-col gap-3.5">
        <section className="rounded-3xl bg-surf2 px-[18px] py-4">
          <p className="text-[13px] text-[#BDBCB6]">এই সপ্তাহ</p>
          <dl className="mt-1.5 grid grid-cols-3 gap-2">
            <Stat value={stats ? bn(stats.weekTrips) : '…'} label="ট্রিপ" />
            <Stat value={stats ? bn(stats.rating.toFixed(1)) : '…'} label="রেটিং" />
            <Stat value={stats ? taka(stats.dues) : '…'} label="বকেয়া ফি" lime />
          </dl>
        </section>

        <button
          type="button"
          onClick={() => setReturnPosted(true)}
          disabled={returnPosted}
          className="flex items-center gap-3 rounded-[22px] bg-lime px-4 py-3.5 text-left text-ink disabled:opacity-80"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-ink text-lime">
            <ArrowLeftRight size={22} aria-hidden="true" />
          </span>
          <span className="flex-1">
            <span className="block text-[17px] font-bold leading-tight">{returnPosted ? 'পোস্ট লাইভ, ২ ঘণ্টা থাকবে' : 'কাপাসিয়া ফিরছি, সিট খালি'}</span>
            <span className="block text-xs">পোস্ট ২ ঘণ্টা থাকে, তারপর মুছে যায়</span>
          </span>
          {!returnPosted && <ArrowRight size={20} aria-hidden="true" />}
        </button>
        </div>

        <div className="flex flex-col gap-3.5">
        <h2 className="mt-1 text-lg font-bold lg:mt-0">নতুন বুকিং</h2>
        {pending.length === 0 && <p className="text-mu">নতুন কোনো বুকিং নেই।</p>}
        {pending.map((b) => (
          <BookingRow key={b.id} b={b} action={b.status === 'new' ? <ActionButton dark>ভাড়া ঠিক করুন</ActionButton> : <ActionButton>দেখুন</ActionButton>} />
        ))}

        <h2 className="mt-1 text-lg font-bold">আজকের ট্রিপ</h2>
        {today.map((b) => (
          <BookingRow key={b.id} b={b} action={<button type="button" className="h-11 rounded-xl bg-okbg px-3.5 text-[13px] font-bold text-ok">রওনা হয়েছি</button>} />
        ))}
        </div>
      </main>
    </>
  )
}

function Stat({ value, label, lime }: { value: string; label: string; lime?: boolean }) {
  return (
    <div>
      <dd className={`text-2xl font-bold leading-tight ${lime ? 'text-lime' : ''}`}>{value}</dd>
      <dt className="text-xs text-[#BDBCB6]">{label}</dt>
    </div>
  )
}

function BookingRow({ b, action }: { b: DriverBooking; action: React.ReactNode }) {
  const meta = b.agreedFare ? `কনফার্ম · ${taka(b.agreedFare)}` : `${b.when} · ${bn(b.passengers)} জন`
  return (
    <div className="flex items-center gap-2.5 rounded-[20px] bg-surf py-2.5 pl-3 pr-2.5">
      <Avatar initial={b.passengerInitial} size={42} />
      <div className="flex-1">
        <p className="font-bold leading-tight">{b.passengerName}{b.agreedFare ? `, ${bn(b.passengers)} জন` : ''}</p>
        <p className="text-xs text-mu">{meta}</p>
      </div>
      {action}
    </div>
  )
}

function ActionButton({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return <button type="button" className={`h-[38px] rounded-xl px-3.5 text-[13px] font-bold ${dark ? 'bg-white text-ink' : 'bg-bg'}`}>{children}</button>
}
