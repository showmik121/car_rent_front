import { ChevronRight, MessageCircle, Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { DriverBell } from '../../components/DriverNotify'
import { SplitGrid, StatusPill } from '../../components/HandoffParts'
import { Avatar, Chip, PageHeader } from '../../components/ui'
import { canChat, isConfirmed, markNotifsRead, ME, postHandoff, postTitle, requestHandoff, splitOf, useHandoffs } from '../../lib/community'
import type { Handoff } from '../../lib/community'
import { bn, taka } from '../../lib/format'
import { success } from '../../lib/haptics'

export default function DriverCommunity() {
  const list = useHandoffs()
  useEffect(() => { markNotifsRead() }, [])

  return (
    <>
      <div className="lg:mx-auto lg:max-w-2xl">
        <PageHeader title="ড্রাইভার কমিউনিটি" sub="প্রতিটা পোস্ট একটা বক্স। সবাই দেখতে পারেন" back={false} right={<DriverBell />} />
      </div>
      <main className="flex flex-col gap-3.5 px-5 pb-8 lg:mx-auto lg:max-w-2xl">
        <Board list={list} />
      </main>
    </>
  )
}

function Board({ list }: { list: Handoff[] }) {
  const [form, setForm] = useState(false)
  return (
    <>
      {!form ? (
        <button type="button" onClick={() => setForm(true)} className="flex h-14 items-center justify-center gap-2 rounded-[18px] bg-lime text-[17px] font-bold text-ink">
          <Plus size={20} aria-hidden="true" /> যাত্রী দিতে চাই
        </button>
      ) : (
        <PostForm onDone={() => setForm(false)} />
      )}
      {list.length === 0 && <p className="rounded-3xl bg-surf p-6 text-center text-mu">এখন কোনো হস্তান্তর নেই।</p>}
      <ul className="flex flex-col gap-3">
        {list.map((h) => <li key={h.id}><HandoffCard h={h} /></li>)}
      </ul>
    </>
  )
}

const VEHICLES = ['যেকোনো গাড়ি', 'সেডান', 'বড় গাড়ি']
const SHARES = [20, 30, 40, 50]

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
      className="flex flex-col gap-3 rounded-3xl bg-surf p-4"
      onSubmit={(e) => { e.preventDefault(); if (!valid) return; postHandoff({ route: 'কাপাসিয়া → ঢাকা', when: when.trim(), passengers, vehicle, fare: fareNum, sharePct: pct }); success(); onDone() }}
    >
      <h2 className="text-[17px] font-bold">যাত্রী হস্তান্তরের পোস্ট</h2>
      <label className="text-sm">
        <span className="text-mu">কখন</span>
        <input value={when} onChange={(e) => setWhen(e.target.value)} className="mt-1 h-11 w-full rounded-[14px] bg-bg px-3.5 outline-none" />
      </label>
      <div className="flex items-center gap-2.5 rounded-[14px] bg-bg py-1.5 pl-3.5 pr-1.5">
        <span className="flex-1 text-sm"><span className="text-mu">যাত্রী</span> <b>{bn(passengers)} জন</b></span>
        <button type="button" aria-label="যাত্রী কমান" disabled={passengers <= 1} onClick={() => setPassengers((n) => n - 1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-surf disabled:opacity-40"><Minus size={16} /></button>
        <button type="button" aria-label="যাত্রী বাড়ান" disabled={passengers >= 8} onClick={() => setPassengers((n) => n + 1)} className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ink disabled:opacity-40"><Plus size={16} /></button>
      </div>
      <div role="group" aria-label="কেমন গাড়ি লাগবে" className="flex flex-wrap gap-2">
        {VEHICLES.map((v) => <Chip key={v} onCard active={vehicle === v} onClick={() => setVehicle(v)}>{v}</Chip>)}
      </div>
      <label className="text-sm">
        <span className="text-mu">যাত্রীর সঙ্গে ঠিক হওয়া মোট ভাড়া</span>
        <div className="mt-1 flex items-center gap-1 rounded-[14px] border-[1.5px] border-lime bg-bg px-3.5 py-2 text-lg font-bold">
          <span aria-hidden="true">৳</span>
          <input inputMode="numeric" autoComplete="off" maxLength={5} value={fare} onChange={(e) => setFare(e.target.value)} className="w-full bg-transparent outline-none" />
        </div>
      </label>
      <fieldset>
        <legend className="text-sm text-mu">যাত্রী দেওয়ার জন্য আপনার ভাগ</legend>
        <div className="mt-1.5 flex gap-2">
          {SHARES.map((s) => <Chip key={s} onCard active={pct === s} onClick={() => setPct(s)}>{bn(s)}%</Chip>)}
        </div>
      </fieldset>
      {valid && (
        <p aria-live="polite" className="rounded-2xl bg-bg p-3 text-sm">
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

/** তালিকার বক্স: সারাংশ, "আমি যাচ্ছি" বোতাম আর পোস্টের নিজস্ব চ্যাটে যাওয়ার লিংক */
function HandoffCard({ h }: { h: Handoff }) {
  const mine = h.poster === ME
  const confirmed = isConfirmed(h)
  const requested = h.requests.some((r) => r.by === ME)
  const { taker } = splitOf(h.fare, h.sharePct)
  const newReqs = h.requests.filter((r) => r.status === 'new').length
  const msgCount = h.msgs.filter((m) => !m.system).length

  return (
    <article className={`rounded-3xl p-3.5 ${confirmed ? 'bg-[#232325] text-[#B5B5B0]' : 'bg-surf'} ${mine && !confirmed ? 'border-[1.5px] border-lime' : ''}`}>
      <Link to={`/driver/community/${h.id}`} className="block" aria-label={`${postTitle(h)} খুলুন`}>
        <div className="flex items-center gap-2.5">
          <Avatar initial={mine ? 'ক' : h.poster.slice(0, 1)} accent={mine && !confirmed} />
          <div className="min-w-0 flex-1">
            <h3 className={`font-bold leading-tight ${confirmed ? '' : 'text-white'}`}>{postTitle(h)}</h3>
            <p className="text-xs text-mu">{mine ? 'আপনার পোস্ট' : h.poster} · {bn(h.passengers)} জন · {h.vehicle}</p>
          </div>
          <StatusPill h={h} />
        </div>
        <div className="mt-2.5"><SplitGrid h={h} muted={confirmed} /></div>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-mu">
          <MessageCircle size={14} aria-hidden="true" />
          {confirmed ? `কনফার্মড · ${h.takenBy ?? ''} যাচ্ছেন, চ্যাট বন্ধ` : `${bn(msgCount)}টা মেসেজ · ${bn(h.requests.length)} জন যাচ্ছি বলেছেন`}
          {mine && newReqs > 0 && !confirmed && <span className="rounded-full bg-lime px-2 py-0.5 font-bold text-ink">{bn(newReqs)} নতুন</span>}
          <ChevronRight size={16} className="ml-auto" aria-hidden="true" />
        </p>
      </Link>

      {h.status === 'open' && !mine && (
        requested
          ? <p role="status" className="mt-3 text-center text-sm font-semibold text-ok">আপনি যাচ্ছি বলেছেন, উত্তরের অপেক্ষা…</p>
          : <button type="button" onClick={() => requestHandoff(h.id)} className="mt-3 h-12 w-full rounded-[14px] bg-white font-bold text-ink">আমি যাচ্ছি · আমি পাব {taka(taker)}</button>
      )}
      {h.status === 'open' && !mine && !canChat(h) && <p className="mt-1.5 text-center text-xs text-mu">"আমি যাচ্ছি" বললে এই পোস্টের চ্যাটে যোগ দিতে পারবেন।</p>}
    </article>
  )
}
