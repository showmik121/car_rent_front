import { Check, Minus, Plus, Send, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Avatar, Chip, PageHeader, Pill } from '../../components/ui'
import { acceptRequest, closeHandoff, completeHandoff, declineRequest, ledger, ME, postHandoff, requestHandoff, sendMessage, splitOf, useHandoffs, useMessages } from '../../lib/community'
import type { Handoff } from '../../lib/community'
import { bn, taka } from '../../lib/format'
import { success } from '../../lib/haptics'
import { timeLabel } from '../../lib/schedule'

type Tab = 'board' | 'chat'

export default function DriverCommunity() {
  const [tab, setTab] = useState<Tab>('board')
  const list = useHandoffs()
  const { owedToMe, iOwe } = ledger(list)

  return (
    <>
      <PageHeader title="ড্রাইভার কমিউনিটি" sub="নিজেদের মধ্যে ট্রিপ লেনদেন ও কথা" back={false} />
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
      <p className="text-xs text-mu">ডেমো: অন্য ড্রাইভারদের সাড়া নমুনা। হস্তান্তরের আগে আসল যাত্রীর সম্মতি লাগে, যাত্রী না চাইলে ফ্রি ক্যান্সেল।</p>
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

function HandoffCard({ h }: { h: Handoff }) {
  const mine = h.poster === ME
  const { giver, taker } = splitOf(h.fare, h.sharePct)
  const requested = h.requests.some((r) => r.by === ME)
  const myTrip = h.takenBy === ME

  return (
    <article className={`rounded-3xl bg-surf p-3.5 ${mine ? 'border-[1.5px] border-lime' : ''}`}>
      <div className="flex items-center gap-2.5">
        <Avatar initial={mine ? 'ক' : h.poster.slice(0, 1)} accent={mine} />
        <div className="min-w-0 flex-1">
          <h3 className="font-bold leading-tight">{mine ? 'আপনার পোস্ট' : h.poster}</h3>
          <p className="text-xs text-mu">{h.route} · {h.when}</p>
        </div>
        {h.status === 'open' && <Pill tone="lime">খোলা</Pill>}
        {h.status === 'taken' && <Pill tone="plain">ঠিক হয়েছে</Pill>}
        {h.status === 'done' && <Pill>সম্পন্ন</Pill>}
      </div>

      <p className="mt-2 text-sm text-mu">{bn(h.passengers)} জন যাত্রী · {h.vehicle}</p>
      <div className="mt-2 grid grid-cols-3 gap-2 rounded-2xl bg-bg p-3 text-center">
        <div><p className="text-xs text-mu">মোট ভাড়া</p><p className="font-bold">{taka(h.fare)}</p></div>
        <div><p className="text-xs text-mu">যাত্রী-দাতা ({bn(h.sharePct)}%)</p><p className="font-bold text-lime">{taka(giver)}</p></div>
        <div><p className="text-xs text-mu">চালক পান</p><p className="font-bold">{taka(taker)}</p></div>
      </div>

      {h.status === 'open' && !mine && (
        requested
          ? <p role="status" className="mt-3 text-center text-sm font-semibold text-ok">অনুরোধ পাঠানো হয়েছে, উত্তরের অপেক্ষা…</p>
          : <button type="button" onClick={() => requestHandoff(h.id)} className="mt-3 h-12 w-full rounded-[14px] bg-white font-bold text-ink">নিতে চাই · আমি পাব {taka(taker)}</button>
      )}

      {h.status === 'open' && mine && (
        <div className="mt-3 flex flex-col gap-2">
          {h.requests.length === 0 && <p role="status" className="text-center text-sm text-mu">কেউ নিতে চাইলে এখানে দেখাবে…</p>}
          {h.requests.filter((r) => r.status === 'new').map((r) => (
            <div key={r.by} className="flex items-center gap-2 rounded-2xl bg-bg p-2.5">
              <Avatar initial={r.by.slice(0, 1)} size={36} />
              <p className="flex-1 text-sm font-bold">{r.by} নিতে চান</p>
              <button type="button" onClick={() => declineRequest(h.id, r.by)} className="h-10 rounded-xl border-[1.5px] border-line px-3 text-sm font-bold">না</button>
              <button type="button" onClick={() => { acceptRequest(h.id, r.by); success() }} className="h-10 rounded-xl bg-lime px-3.5 text-sm font-bold text-ink">নিন</button>
            </div>
          ))}
          <button type="button" onClick={() => closeHandoff(h.id)} className="text-sm font-semibold text-mu">পোস্ট বন্ধ করুন</button>
        </div>
      )}

      {h.status === 'taken' && (
        <div className="mt-3 flex flex-col gap-2">
          <p role="status" className={`rounded-2xl p-3 text-sm ${h.passengerOk ? 'bg-okbg text-ok' : 'bg-bg text-mu'}`}>
            {h.passengerOk
              ? <><Check size={14} className="mr-1 inline" aria-hidden="true" />যাত্রী {h.takenBy}-কে মেনে নিয়েছেন। ড্রাইভার ও গাড়ির তথ্য যাত্রীর কাছে গেছে।</>
              : `যাত্রীর সম্মতির অপেক্ষা: ${h.takenBy ?? ''}-এর নাম ও গাড়ি যাত্রীকে দেখানো হয়েছে।`}
          </p>
          {myTrip && h.passengerOk && (
            <button type="button" onClick={() => { completeHandoff(h.id); success() }} className="h-12 rounded-[14px] bg-lime font-bold text-ink">ট্রিপ শেষ, ক্যাশ পেয়েছি</button>
          )}
          {mine && h.passengerOk && <p className="text-xs text-mu">ট্রিপ শেষ হলে {h.takenBy} নিশ্চিত করলে আপনার {taka(giver)} খাতায় লেখা হবে।</p>}
        </div>
      )}

      {h.status === 'done' && (
        <p className="mt-3 rounded-2xl bg-okbg p-3 text-sm text-ok">
          {mine ? `আপনার পাওনা ${taka(giver)} খাতায় লেখা হয়েছে` : myTrip ? `আপনার দেনা ${taka(giver)} খাতায় লেখা হয়েছে, সাপ্তাহিক বিলে কাটা যাবে` : 'সম্পন্ন'}
        </p>
      )}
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
