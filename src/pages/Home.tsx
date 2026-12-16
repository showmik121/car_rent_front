import { ArrowLeftRight, Bell, CalendarDays, Users } from 'lucide-react'
import { useState } from 'react'
import { PLACE_SUGGESTIONS, setRoute, useRoute } from '../lib/route'
import { Link, useNavigate } from 'react-router-dom'
import { MapSketch } from '../components/MapSketch'
import { Avatar, CarImage, Chip, PrimaryButton } from '../components/ui'
import { VEHICLES, VEHICLE_ORDER } from '../data/vehicles'
import { bn } from '../lib/format'
import type { VehicleType } from '../types'

type Day = 'today' | 'tomorrow'

export default function Home() {
  const nav = useNavigate()
  const [type, setType] = useState<VehicleType>('hiace')
  const [day, setDay] = useState<Day>('today')
  const { from, to } = useRoute()
  const [editing, setEditing] = useState<'from' | 'to' | null>(null)

  return (
    <>
      <img src="/logo.png" alt="GariTrip" className="ml-4 mt-3 h-9 w-auto lg:hidden" />
      <header className="flex items-center gap-3 px-5 pb-1.5 pt-2 lg:pb-5 lg:pt-4">
        <Avatar initial="র" size={48} accent />
        <div className="flex-1">
          <h1 className="text-xl font-bold leading-tight lg:text-3xl">স্বাগতম, রহিম</h1>
          <p className="text-[13px] text-mu lg:text-base">আজ কোথায় যাবেন?</p>
        </div>
        <button type="button" aria-label="নোটিফিকেশন" className="relative flex h-[46px] w-[46px] items-center justify-center rounded-2xl bg-surf">
          <Bell size={21} />
          <span className="absolute right-3 top-[11px] h-2 w-2 rounded-full border-[1.5px] border-ink bg-lime" />
        </button>
      </header>

      <main className="px-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-6">
        <div className="flex flex-col gap-3.5 lg:gap-5">
        <section aria-label="গাড়ির ধরন" className="no-scrollbar -mr-5 flex gap-2 overflow-x-auto pr-5 md:mr-0 md:grid md:grid-cols-6 md:overflow-visible md:pr-0">
          {VEHICLE_ORDER.map((t) => {
            const v = VEHICLES[t]
            const on = t === type
            return (
              <button
                key={t}
                type="button"
                aria-pressed={on}
                onClick={() => setType(t)}
                className={`flex w-[86px] shrink-0 flex-col md:w-auto items-center gap-0.5 rounded-[18px] border-2 px-1 pb-2 pt-2.5 ${on ? 'border-lime bg-surf2' : 'border-transparent bg-surf'}`}
              >
                <CarImage type={t} width={68} />
                <span className="text-[11px] leading-tight text-mu">{v.brand}</span>
                <span className="text-sm font-bold leading-tight">{v.name}</span>
                <span className={`text-[11px] ${on ? 'text-lime' : 'text-mu'}`}>{bn(v.seats)} আসন</span>
              </button>
            )
          })}
        </section>

        <section className="rounded-[26px] bg-surf p-2.5">
          <div className="h-[140px] overflow-hidden rounded-[18px] md:aspect-[330/140] md:h-auto lg:hidden">
            <MapSketch />
          </div>
          <div className="flex items-center gap-3 px-1.5 py-2">
            <div className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-bg">
              <span className="h-2.5 w-2.5 rounded-full bg-white" />
            </div>
            <PlaceButton label="পিকআপ" value={from} open={editing === 'from'} onClick={() => setEditing(editing === 'from' ? null : 'from')} />
            <button type="button" aria-label="পিকআপ ও গন্তব্য অদলবদল" onClick={() => setRoute({ from: to, to: from })} className="flex h-[38px] w-[38px] items-center justify-center rounded-full bg-bg">
              <ArrowLeftRight size={17} />
            </button>
          </div>
          <div className="ml-14 mr-1.5 h-px bg-line" />
          <div className="flex items-center gap-3 px-1.5 py-2">
            <div className="flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-bg">
              <span className="h-[11px] w-[11px] rounded-[2px] border-2 border-ink bg-lime" />
            </div>
            <PlaceButton label="গন্তব্য" value={to} open={editing === 'to'} onClick={() => setEditing(editing === 'to' ? null : 'to')} />
          </div>
          {editing && (
            <PlacePicker
              key={editing}
              label={editing === 'from' ? 'পিকআপ' : 'গন্তব্য'}
              value={editing === 'from' ? from : to}
              onPick={(v) => {
                setRoute(editing === 'from' ? { from: v, to } : { from, to: v })
                setEditing(null)
              }}
            />
          )}
          <div className="flex gap-2 px-1 pb-3 pt-1.5">
            <Chip onCard active={day === 'today'} onClick={() => setDay('today')}>আজ</Chip>
            <Chip onCard active={day === 'tomorrow'} onClick={() => setDay('tomorrow')}>কাল</Chip>
            <Chip onCard>
              <CalendarDays size={16} aria-hidden="true" />
              তারিখ বাছুন
            </Chip>
          </div>
          <PrimaryButton onClick={() => nav(`/choose?type=${type}&day=${day}`)}>গাড়ি খুঁজুন</PrimaryButton>
        </section>

        <section className="grid grid-cols-2 gap-2.5">
          <Shortcut to="/share" title="সিট শেয়ার" sub="ভাড়া ভাগ করুন" icon={<Users size={22} />} />
          <Shortcut to="/return" title="ফিরতি ট্রিপ" sub="কম ভাড়ায় ফেরা" icon={<ArrowLeftRight size={22} />} />
        </section>
        </div>

        <aside className="sticky top-20 hidden aspect-[330/240] overflow-hidden rounded-[28px] bg-surf lg:block" aria-label="রুটের ম্যাপ">
          <MapSketch tall />
        </aside>
      </main>
    </>
  )
}

function PlaceButton({ label, value, open, onClick }: { label: string; value: string; open: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={open} aria-label={`${label} বদলান: ${value}`} className="flex-1 rounded-xl text-left">
      <p className="text-xs text-mu">{label}</p>
      <p className="font-bold leading-tight">
        {value} <span className="text-xs font-normal text-lime">বদলান</span>
      </p>
    </button>
  )
}

function PlacePicker({ label, value, onPick }: { label: string; value: string; onPick: (v: string) => void }) {
  const [text, setText] = useState(value)
  const q = text.trim()
  const list = PLACE_SUGGESTIONS.filter((p) => p !== value && (!q || q === value || p.includes(q)))
  return (
    <div className="mx-1 mb-2 rounded-2xl bg-bg p-3">
      <form
        onSubmit={(e) => { e.preventDefault(); if (q) onPick(q) }}
        className="flex gap-2"
      >
        <input
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={(e) => e.target.select()}
          aria-label={`${label} লিখুন`}
          placeholder={`${label} লিখুন`}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surf px-3 font-bold outline-none focus:border-lime"
        />
        <button type="submit" disabled={!q} className="h-11 rounded-xl bg-lime px-4 font-bold text-ink disabled:opacity-40">ঠিক আছে</button>
      </form>
      <p className="mt-2 text-xs text-mu">
        {label === 'পিকআপ'
          ? 'ডিফল্ট কাপাসিয়া। ড্রাইভারের সাথে আলোচনা করে যেকোনো জায়গা থেকে উঠতে পারবেন।'
          : 'যেকোনো গন্তব্য লিখতে পারেন, ভাড়া ড্রাইভারের সাথে ঠিক হবে।'}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {list.map((p) => (
          <button key={p} type="button" onClick={() => onPick(p)} className="rounded-full bg-surf px-3 py-1.5 text-sm">
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

function Shortcut({ to, title, sub, icon }: { to: string; title: string; sub: string; icon: React.ReactNode }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 rounded-[20px] bg-surf p-3">
      <span className="flex h-11 w-11 items-center justify-center rounded-[40%_60%_55%_45%] bg-lime text-ink">{icon}</span>
      <span>
        <span className="block font-bold leading-tight">{title}</span>
        <span className="block text-xs text-mu">{sub}</span>
      </span>
    </Link>
  )
}
