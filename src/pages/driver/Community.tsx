import { Lock, MessageCircle, Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DriverBell } from '../../components/DriverNotify'
import { StatusPill } from '../../components/HandoffParts'
import { Avatar, Chip, PageHeader } from '../../components/ui'
import { isConfirmed, markNotifsRead, ME, postHandoff, postTitle, requestHandoff, splitOf, useHandoffs } from '../../lib/community'
import type { Handoff } from '../../lib/community'
import { bn, taka } from '../../lib/format'
import { success } from '../../lib/haptics'

type Filter = 'all' | 'open' | 'mine'

export default function DriverCommunity() {
  const list = useHandoffs()
  const [form, setForm] = useState(false)
  useEffect(() => { markNotifsRead() }, [])

  // পোস্ট বানানোর সময় আলাদা পরিষ্কার পেজ: ফিড, ফিল্টার কিছুই থাকে না
  if (form) {
    return (
      <>
        <div className="lg:mx-auto lg:max-w-2xl">
          <PageHeader title="নতুন পোস্ট" sub="যাত্রী সহযোগিতা" onBack={() => setForm(false)} />
        </div>
        <main className="px-5 pb-8 lg:mx-auto lg:max-w-2xl">
          <PostForm onDone={() => setForm(false)} />
        </main>
      </>
    )
  }

  return (
    <>
      <div className="lg:mx-auto lg:max-w-2xl">
        <PageHeader title="কমিউনিটি" sub="যাত্রী সহযোগিতার বোর্ড" back={false} right={<DriverBell />} />
      </div>
      <main className="flex flex-col gap-4 px-5 pb-8 lg:mx-auto lg:max-w-2xl">
        <Board list={list} onNew={() => setForm(true)} />
      </main>
    </>
  )
}

function Board({ list, onNew }: { list: Handoff[]; onNew: () => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const counts = { all: list.length, open: list.filter((h) => h.status === 'open').length, mine: list.filter((h) => h.poster === ME).length }
  const shown = list.filter((h) => filter === 'all' || (filter === 'open' ? h.status === 'open' : h.poster === ME))
  const FILTERS: [Filter, string][] = [['all', 'সব'], ['open', 'খোলা'], ['mine', 'আমার পোস্ট']]

  return (
    <>
      <button type="button" onClick={onNew} className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-lime text-base font-bold text-ink">
        <Plus size={19} aria-hidden="true" /> যাত্রী শেয়ার করুন
      </button>

      <div role="group" aria-label="পোস্ট ফিল্টার" className="-mx-5 flex gap-2 overflow-x-auto px-5">
        {FILTERS.map(([key, label]) => (
          <Chip key={key} active={filter === key} onClick={() => setFilter(key)}>{label} <span className="text-mu">{bn(counts[key])}</span></Chip>
        ))}
      </div>

      {shown.length === 0 && (
        <p role="status" className="rounded-3xl bg-surf p-6 text-center text-mu">
          {filter === 'mine' ? 'আপনি এখনো কোনো পোস্ট করেননি।' : 'এখন কোনো পোস্ট নেই।'}
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {shown.map((h) => <li key={h.id}><HandoffCard h={h} /></li>)}
      </ul>
    </>
  )
}

const VEHICLES = ['যেকোনো গাড়ি', 'সেডান', 'বড় গাড়ি']
const SHARES = [20, 30, 40, 50]
const WHENS = ['আজ বিকাল ৫:০০', 'আজ রাত ৮:০০', 'কাল সকাল ৮:০০']

function PostForm({ onDone }: { onDone: () => void }) {
  const [when, setWhen] = useState('আজ বিকাল ৫:০০')
  const [passengers, setPassengers] = useState(2)
  const [vehicle, setVehicle] = useState(VEHICLES[0])
  const [fare, setFare] = useState('2700')
  const [pct, setPct] = useState(30)
  const fareNum = Number(fare.replace(/[^0-9]/g, ''))
  const valid = fareNum >= 1000 && fareNum <= 10000 && when.trim().length > 0
  const { giver, taker } = splitOf(fareNum, pct)

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => { e.preventDefault(); if (!valid) return; postHandoff({ route: 'কাপাসিয়া → ঢাকা', when: when.trim(), passengers, vehicle, fare: fareNum, sharePct: pct }); success(); onDone() }}
    >
      <p className="text-[13px] text-mu">আপনার যাত্রী অন্য ড্রাইভারের সঙ্গে ভাগ করুন। দুজনেরই লাভ।</p>
      <div className="text-sm">
        <label htmlFor="when" className="text-mu">কখন যাচ্ছে</label>
        <div role="group" aria-label="দ্রুত সময় বাছুন" className="mt-1.5 flex gap-2 overflow-x-auto pb-1">
          {WHENS.map((w) => <Chip key={w} active={when === w} onClick={() => setWhen(w)}>{w}</Chip>)}
        </div>
        <input id="when" value={when} onChange={(e) => setWhen(e.target.value)} className="mt-1.5 h-11 w-full rounded-[14px] bg-surf px-3.5 outline-none" />
      </div>
      <div className="flex items-center gap-2.5 rounded-[14px] bg-surf py-1.5 pl-3.5 pr-1.5">
        <span className="flex-1 text-sm"><span className="text-mu">যাত্রী</span> <b>{bn(passengers)} জন</b></span>
        <button type="button" aria-label="যাত্রী কমান" disabled={passengers <= 1} onClick={() => setPassengers((n) => n - 1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-surf disabled:opacity-40"><Minus size={16} /></button>
        <button type="button" aria-label="যাত্রী বাড়ান" disabled={passengers >= 8} onClick={() => setPassengers((n) => n + 1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ink disabled:opacity-40"><Plus size={16} /></button>
      </div>
      <div role="group" aria-label="কেমন গাড়ি লাগবে" className="flex flex-wrap gap-2">
        {VEHICLES.map((v) => <Chip key={v} active={vehicle === v} onClick={() => setVehicle(v)}>{v}</Chip>)}
      </div>
      <label className="text-sm">
        <span className="text-mu">যাত্রীর সঙ্গে ঠিক হওয়া মোট ভাড়া</span>
        <div className="mt-1 flex items-center gap-1 rounded-[14px] border-[1.5px] border-lime bg-surf px-3.5 py-2 text-lg font-bold">
          <span aria-hidden="true">৳</span>
          <input inputMode="numeric" autoComplete="off" maxLength={5} value={fare} onChange={(e) => setFare(e.target.value)} className="w-full bg-transparent outline-none" />
        </div>
      </label>
      <fieldset>
        <legend className="text-sm text-mu">সহযোগিতার জন্য আপনার ভাগ</legend>
        <div className="mt-1.5 flex gap-2">
          {SHARES.map((s) => <Chip key={s} active={pct === s} onClick={() => setPct(s)}>{bn(s)}%</Chip>)}
        </div>
      </fieldset>
      {valid && (
        <p aria-live="polite" className="rounded-2xl bg-surf p-3 text-sm">
          আপনি পাবেন <b className="text-lime">{taka(giver)}</b>, যিনি ট্রিপ চালাবেন পাবেন <b>{taka(taker)}</b>।
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={onDone} className="h-12 flex-1 rounded-[14px] border-[1.5px] border-line font-bold">বাতিল</button>
        <button type="submit" disabled={!valid} className="h-12 flex-[2] rounded-[14px] bg-lime font-bold text-ink disabled:opacity-40">পোস্ট করুন</button>
      </div>
    </form>
  )
}

/** তালিকার বক্স: কী পাবেন, কে কে যাচ্ছি বলেছেন, আর একটাই মূল বোতাম */
function HandoffCard({ h }: { h: Handoff }) {
  const mine = h.poster === ME
  const confirmed = isConfirmed(h)
  const requested = h.requests.some((r) => r.by === ME)
  const { giver, taker } = splitOf(h.fare, h.sharePct)
  const newReqs = h.requests.filter((r) => r.status === 'new').length
  const msgCount = h.msgs.filter((m) => !m.system).length
  const muted = confirmed || h.status === 'closed'
  const href = `/driver/community/${h.id}`

  return (
    <article className={`rounded-3xl p-4 ${muted ? 'bg-[#232325] text-[#B5B5B0]' : 'bg-surf'} ${mine && !muted ? 'border-[1.5px] border-lime' : ''}`}>
      <Link to={href} className="block" aria-label={`${postTitle(h)} খুলুন`}>
        <div className="flex items-start gap-3">
          <Avatar initial={mine ? 'ক' : h.poster.slice(0, 1)} accent={mine && !muted} />
          <div className="min-w-0 flex-1">
            <h3 className={`text-[17px] font-bold leading-snug ${muted ? '' : 'text-white'}`}>{postTitle(h)}</h3>
            <p className="mt-0.5 text-[13px] text-mu">{mine ? 'আপনার পোস্ট' : h.poster} · {bn(h.passengers)} জন · {h.vehicle}</p>
          </div>
          <StatusPill h={h} />
        </div>
        <div className={`mt-3 flex items-end justify-between rounded-2xl px-4 py-3 ${muted ? 'bg-[#1A1A1C]' : 'bg-bg'}`}>
          <div>
            <p className="text-xs text-mu">আপনি পাবেন</p>
            <p className={`text-2xl font-bold leading-tight ${muted ? '' : 'text-lime'}`}>{taka(mine ? giver : taker)}</p>
          </div>
          <p className="text-right text-xs leading-relaxed text-mu">মোট ভাড়া {taka(h.fare)}<br />যাত্রী-দাতার ভাগ {bn(h.sharePct)}%</p>
        </div>
      </Link>

      <div className="mt-3 flex items-center gap-3">
        <div className="min-w-0 flex-1 text-[13px] text-mu">
          {confirmed ? (
            <p className="flex items-center gap-1.5"><Lock size={14} aria-hidden="true" /> কনফার্মড{h.takenBy ? ` · ${h.takenBy}` : ''}</p>
          ) : h.requests.length > 0 ? (
            <p className="flex items-center gap-2">
              <span className="flex -space-x-1.5" aria-hidden="true">
                {h.requests.slice(0, 3).map((r) => <span key={r.by} className="flex h-6 w-6 items-center justify-center rounded-full bg-surf2 text-[11px] font-bold text-white ring-2 ring-surf">{r.by.slice(0, 1)}</span>)}
              </span>
              {bn(h.requests.length)} জন যাচ্ছি বলেছেন
            </p>
          ) : (
            <p>এখনো কেউ যাচ্ছি বলেননি</p>
          )}
          {msgCount > 0 && <p className="mt-0.5 flex items-center gap-1.5"><MessageCircle size={13} aria-hidden="true" /> {bn(msgCount)}টা মেসেজ</p>}
        </div>

        {h.status === 'open' && !mine && !requested && (
          <button type="button" onClick={() => requestHandoff(h.id)} className="h-11 shrink-0 rounded-xl bg-white px-5 font-bold text-ink">আমি যাচ্ছি</button>
        )}
        {h.status === 'open' && !mine && requested && <Link to={href} className="flex h-11 shrink-0 items-center rounded-xl bg-okbg px-4 text-sm font-bold text-ok">বলেছেন, চ্যাট খুলুন</Link>}
        {h.status === 'open' && mine && (
          <Link to={href} className="flex h-11 shrink-0 items-center rounded-xl bg-lime px-4 text-sm font-bold text-ink">{newReqs > 0 ? `${bn(newReqs)} নতুন রিকোয়েস্ট` : 'খুলুন'}</Link>
        )}
        {h.status !== 'open' && <Link to={href} className="flex h-11 shrink-0 items-center rounded-xl bg-[#2E2E32] px-4 text-sm font-semibold text-[#D5D5D0]">দেখুন</Link>}
      </div>
    </article>
  )
}
