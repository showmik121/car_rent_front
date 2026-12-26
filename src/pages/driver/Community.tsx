import { ChevronRight, MessageCircle, Minus, Plus, Send, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DriverBell } from '../../components/DriverNotify'
import { SplitGrid, StatusPill } from '../../components/HandoffParts'
import { Avatar, Chip, PageHeader } from '../../components/ui'
import { canChat, isConfirmed, ledger, markNotifsRead, ME, postHandoff, postTitle, requestHandoff, sendMessage, splitOf, useHandoffs, useMessages } from '../../lib/community'
import type { Handoff } from '../../lib/community'
import { bn, taka } from '../../lib/format'
import { success } from '../../lib/haptics'
import { timeLabel } from '../../lib/schedule'

type Tab = 'board' | 'chat'

export default function DriverCommunity() {
  const [tab, setTab] = useState<Tab>('board')
  const list = useHandoffs()
  const { owedToMe, iOwe } = ledger(list)
  useEffect(() => { markNotifsRead() }, [])

  return (
    <>
      <div className="lg:mx-auto lg:max-w-2xl">
        <PageHeader title="ড্রাইভার কমিউনিটি" sub="নিজেদের মধ্যে ট্রিপ লেনদেন ও কথা" back={false} right={<DriverBell />} />
      </div>
      <main className="flex flex-col gap-3.5 px-5 pb-8 lg:mx-auto lg:max-w-2xl">
        <section aria-label="পাওনা-দেনার খাতা" className="rounded-3xl bg-surf2 px-[18px] py-4">
          <p className="text-[13px] text-[#BDBCB6]">হস্তান্তরের খাতা</p>
          <dl className="mt-1.5 grid grid-cols-2 gap-2">
            <div><dd className="text-2xl font-bold leading-tight text-lime">{taka(owedToMe)}</dd><dt className="text-xs text-[#BDBCB6]">আমার পাওনা</dt></div>
            <div><dd className="text-2xl font-bold leading-tight">{taka(iOwe)}</dd><dt className="text-xs text-[#BDBCB6]">আমার দেনা</dt></div>
          </dl>
          <p className="mt-2 text-xs text-[#BDBCB6]">সাপ্তাহিক বিলে মিলিয়ে নেওয়া হবে। কারও হাতে ভাগের টাকা সরাসরি দিতে হবে না।</p>
        </section>

        <div className="flex gap-2" role="group" aria-label="অংশ">
          <Chip active={tab === 'board'} onClick={() => setTab('board')}>ট্রিপ হস্তান্তর</Chip>
          <Chip active={tab === 'chat'} onClick={() => setTab('chat')}><Users size={15} aria-hidden="true" /> গ্রুপ চ্যাট</Chip>
        </div>

        {tab === 'board' ? <Board list={list} /> : <GroupChat />}
      </main>
    </>
  )
}

function Board({ list }: { list: Handoff[] }) {
  const [form, setForm] = useState(false)
  const visible = list.filter((h) => h.status !== 'closed')
  return (
    <>
      {!form ? (
        <button type="button" onClick={() => setForm(true)} className="flex h-14 items-center justify-center gap-2 rounded-[18px] bg-lime text-[17px] font-bold text-ink">
          <Plus size={20} aria-hidden="true" /> যাত্রী দিতে চাই
        </button>
      ) : (
        <PostForm onDone={() => setForm(false)} />
      )}
      {visible.length === 0 && <p className="rounded-3xl bg-surf p-6 text-center text-mu">এখন কোনো হস্তান্তর নেই।</p>}
      <ul className="flex flex-col gap-3">
        {visible.map((h) => <li key={h.id}><HandoffCard h={h} /></li>)}
      </ul>
      <p className="text-xs text-mu">ডেমো: অন্য ড্রাইভারদের সাড়া নমুনা। পোস্ট করলে সব ড্রাইভারের কাছে নোটিফিকেশন যায়। ট্রিপ কনফার্ম হলে বক্স ধূসর হয়ে বন্ধ হয়, চ্যাট শুধু দেখা যায়। যাত্রীর সম্মতি ছাড়া হস্তান্তর হয় না।</p>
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

function GroupChat() {
  const msgs = useMessages()
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [msgs.length])

  return (
    <section aria-label="গ্রুপ চ্যাট" className="flex flex-col gap-2.5">
      <p className="rounded-2xl bg-surf px-3.5 py-2.5 text-xs text-mu">এখানে শুধু যাচাই করা ড্রাইভাররা আছেন। যাত্রী দেওয়া-নেওয়া "ট্রিপ হস্তান্তর"-এ করুন, তাহলে ভাগের হিসাব খাতায় লেখা থাকবে, মেসেজে হারাবে না।</p>
      <div role="log" aria-live="polite" className="flex flex-col gap-2">
        {msgs.map((m) => {
          const mine = m.from === ME
          return (
            <div key={m.id} className={`flex max-w-[85%] flex-col ${mine ? 'self-end items-end' : 'self-start items-start'}`}>
              {!mine && <span className="px-1 text-xs font-semibold text-mu">{m.from}</span>}
              <p className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 ${mine ? 'rounded-br-md bg-lime text-ink' : 'rounded-bl-md bg-surf'}`}>{m.text}</p>
              <span className="mt-0.5 px-1 text-[11px] text-mu">{timeLabel(m.at)}</span>
            </div>
          )
        })}
        <div ref={endRef} />
      </div>
      <form className="sticky bottom-[88px] flex items-center gap-2 bg-bg py-2 lg:bottom-2" onSubmit={(e) => { e.preventDefault(); const t = text.trim(); if (t) { sendMessage(t); setText('') } }}>
        <input aria-label="গ্রুপে মেসেজ" autoComplete="off" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="গ্রুপে লিখুন" className="h-11 min-w-0 flex-1 rounded-full bg-surf px-4 outline-none placeholder:text-[#6A6A70]" />
        <button type="submit" aria-label="পাঠান" disabled={!text.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime text-ink disabled:opacity-40"><Send size={18} /></button>
      </form>
    </section>
  )
}
