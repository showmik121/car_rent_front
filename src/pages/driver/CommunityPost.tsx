import { Check, Lock, Send, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { SplitGrid, StatusPill } from '../../components/HandoffParts'
import { Avatar, PageHeader } from '../../components/ui'
import { acceptRequest, canChat, closeHandoff, completeHandoff, declineRequest, isConfirmed, isLocked, ME, postTitle, requestHandoff, sendPostMessage, splitOf, useHandoff } from '../../lib/community'
import { bn, taka } from '../../lib/format'
import { success } from '../../lib/haptics'
import { timeLabel } from '../../lib/schedule'

/** একটা পোস্টের নিজস্ব বক্স: শুধু এই পোস্টের তথ্য ও চ্যাট। কনফার্ম হলে ধূসর হয়ে বন্ধ হয়, চ্যাট শুধু দেখা যায় */
export default function DriverCommunityPost() {
  const { id } = useParams()
  const h = useHandoff(Number(id))
  const [text, setText] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const count = h?.msgs.length ?? 0
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [count])

  if (!h) return <Navigate to="/driver/community" replace />

  const mine = h.poster === ME
  const confirmed = isConfirmed(h)
  const locked = isLocked(h)
  const member = canChat(h)
  const { giver } = splitOf(h.fare, h.sharePct)
  const newReqs = h.requests.filter((r) => r.status === 'new')

  return (
    <>
      <div className="lg:mx-auto lg:max-w-2xl">
        <PageHeader title={postTitle(h)} sub={mine ? 'আপনার পোস্ট' : `${h.poster} পোস্ট করেছেন`} />
      </div>
      <main className="flex flex-col gap-3.5 px-5 pb-8 lg:mx-auto lg:max-w-2xl">
        <section aria-label="পোস্টের তথ্য" className={`rounded-3xl p-3.5 ${confirmed ? 'bg-[#232325] text-[#B5B5B0]' : 'bg-surf'}`}>
          <div className="flex items-center gap-2.5">
            <Avatar initial={mine ? 'ক' : h.poster.slice(0, 1)} accent={mine && !confirmed} />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-mu">{h.route} · {h.when}</p>
              <p className="text-sm text-mu">{bn(h.passengers)} জন যাত্রী · {h.vehicle}</p>
            </div>
            <StatusPill h={h} />
          </div>
          <div className="mt-2.5"><SplitGrid h={h} muted={confirmed} /></div>

          {confirmed && (
            <p role="status" className="mt-3 flex items-start gap-2 rounded-2xl bg-[#1A1A1C] p-3 text-sm">
              <Lock size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>ট্রিপ কনফার্ম হয়েছে{h.takenBy ? `, ${h.takenBy} যাচ্ছেন` : ''}। বক্স বন্ধ, তথ্য ও আগের চ্যাট দেখা যাবে, নতুন মেসেজ লেখা যাবে না।</span>
            </p>
          )}
          {h.status === 'taken' && !h.passengerOk && <p role="status" className="mt-3 rounded-2xl bg-bg p-3 text-sm text-mu">যাত্রীর সম্মতির অপেক্ষা: {h.takenBy}-এর নাম ও গাড়ি যাত্রীকে দেখানো হয়েছে।</p>}
          {h.status === 'closed' && <p role="status" className="mt-3 rounded-2xl bg-[#1A1A1C] p-3 text-sm text-mu">পোস্ট বন্ধ করা হয়েছে।</p>}

          {h.status === 'taken' && h.passengerOk && h.takenBy === ME && (
            <button type="button" onClick={() => { completeHandoff(h.id); success() }} className="mt-3 h-12 w-full rounded-[14px] bg-lime font-bold text-ink">ট্রিপ শেষ, ক্যাশ পেয়েছি</button>
          )}
          {h.status === 'taken' && h.passengerOk && mine && <p className="mt-2 text-xs">ট্রিপ শেষে {h.takenBy} নিশ্চিত করলে আপনার {taka(giver)} খাতায় লেখা হবে।</p>}
          {h.status === 'done' && (
            <p className="mt-3 rounded-2xl bg-[#1A1A1C] p-3 text-sm">
              {mine ? `আপনার পাওনা ${taka(giver)} খাতায় লেখা হয়েছে` : h.takenBy === ME ? `আপনার দেনা ${taka(giver)} খাতায় লেখা হয়েছে, সাপ্তাহিক বিলে কাটা যাবে` : 'সম্পন্ন'}
            </p>
          )}
        </section>

        {mine && h.status === 'open' && (
          <section aria-label="যাচ্ছি বলা ড্রাইভার" className="flex flex-col gap-2">
            <h2 className="text-[15px] font-bold">যারা যাচ্ছি বলেছেন ({bn(h.requests.length)})</h2>
            {h.requests.length === 0 && <p role="status" className="rounded-2xl bg-surf p-4 text-center text-sm text-mu">কেউ যাচ্ছি বললে এখানে দেখাবে…</p>}
            {newReqs.map((r) => (
              <div key={r.by} className="flex items-center gap-2 rounded-2xl bg-surf p-2.5">
                <Avatar initial={r.by.slice(0, 1)} size={36} />
                <p className="flex-1 text-sm font-bold">{r.by} যাচ্ছেন</p>
                <button type="button" onClick={() => declineRequest(h.id, r.by)} className="h-10 rounded-xl border-[1.5px] border-line px-3 text-sm font-bold">না</button>
                <button type="button" onClick={() => { acceptRequest(h.id, r.by); success() }} className="flex h-10 items-center gap-1 rounded-xl bg-lime px-3.5 text-sm font-bold text-ink"><Check size={15} aria-hidden="true" /> নিন</button>
              </div>
            ))}
            <button type="button" onClick={() => closeHandoff(h.id)} className="text-sm font-semibold text-mu">পোস্ট বন্ধ করুন</button>
          </section>
        )}

        <section aria-label="এই পোস্টের চ্যাট" className="flex flex-col gap-2.5">
          <h2 className="flex items-center gap-1.5 text-[15px] font-bold"><Users size={16} aria-hidden="true" /> এই পোস্টের চ্যাট</h2>
          {member ? (
            <>
              <div role="log" aria-live="polite" className={`flex flex-col gap-2 rounded-3xl p-3 ${confirmed ? 'bg-[#1A1A1C]' : 'bg-surf'}`}>
                {h.msgs.map((m) => {
                  if (m.system) return <p key={m.id} className="my-0.5 max-w-[92%] self-center rounded-2xl bg-bg px-3 py-1.5 text-center text-xs text-mu">{m.text}</p>
                  const me = m.from === ME
                  return (
                    <div key={m.id} className={`flex max-w-[85%] flex-col ${me ? 'self-end items-end' : 'self-start items-start'}`}>
                      {!me && <span className="px-1 text-xs font-semibold text-mu">{m.from}</span>}
                      <p className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 ${confirmed ? (me ? 'rounded-br-md bg-[#3A3A3E] text-[#D5D5D0]' : 'rounded-bl-md bg-[#2A2A2D] text-[#B5B5B0]') : me ? 'rounded-br-md bg-lime text-ink' : 'rounded-bl-md bg-surf2'}`}>{m.text}</p>
                      <span className="mt-0.5 px-1 text-[11px] text-mu">{timeLabel(m.at)}</span>
                    </div>
                  )
                })}
                <div ref={endRef} />
              </div>

              {locked ? (
                <p className="flex items-center gap-2 rounded-2xl bg-[#232325] px-4 py-3 text-sm text-[#B5B5B0]"><Lock size={15} aria-hidden="true" /> চ্যাট বন্ধ, শুধু দেখা যাবে</p>
              ) : (
                <form className="sticky bottom-[88px] flex items-center gap-2 bg-bg py-2 lg:bottom-2" onSubmit={(e) => { e.preventDefault(); const t = text.trim(); if (t) { sendPostMessage(h.id, t); setText('') } }}>
                  <input aria-label="এই পোস্টে মেসেজ" autoComplete="off" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="মেসেজ লিখুন" className="h-11 min-w-0 flex-1 rounded-full bg-surf px-4 outline-none placeholder:text-[#6A6A70]" />
                  <button type="submit" aria-label="পাঠান" disabled={!text.trim()} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime text-ink disabled:opacity-40"><Send size={18} /></button>
                </form>
              )}
            </>
          ) : (
            <div className="rounded-3xl bg-surf p-4 text-center">
              <p className="text-sm text-mu">এই চ্যাটে শুধু পোস্টদাতা আর "আমি যাচ্ছি" বলা ড্রাইভাররা আছেন।</p>
              {h.status === 'open' && <button type="button" onClick={() => requestHandoff(h.id)} className="mt-3 h-12 w-full rounded-[14px] bg-white font-bold text-ink">আমি যাচ্ছি</button>}
            </div>
          )}
        </section>
      </main>
    </>
  )
}
