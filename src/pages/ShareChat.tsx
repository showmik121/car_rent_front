import { useQuery } from '@tanstack/react-query'
import { Check, ChevronLeft, MapPin, Phone, Send, Users, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { getSharePost } from '../api'
import { Bubble, Typing } from '../components/ChatParts'
import type { OfferLabels } from '../components/ChatParts'
import { Avatar, Pill } from '../components/ui'
import { offersOf } from '../lib/chat'
import { bn, taka } from '../lib/format'
import { success } from '../lib/haptics'
import { hostKey, joinKey, nConfirm, nSendOffer, nSendText, useNThread } from '../lib/negotiation'
import { answerRequest, seatsTaken, useMyPost } from '../lib/sharePost'

const JOIN_LABELS: OfferLabels = { peer: 'হোস্টের ভাড়া', mine: 'আপনার প্রস্তাব', peerAgreed: 'কনফার্ম করলেই সিট পাকা হবে', mineAgreed: 'হোস্ট রাজি', waiting: 'হোস্টের উত্তরের অপেক্ষা…', typing: 'হোস্ট লিখছেন' }
const HOST_LABELS: OfferLabels = { peer: 'জয়েনকারীর প্রস্তাব', mine: 'আপনার প্রস্তাব', peerAgreed: 'কনফার্ম করলেই সিট পাকা হবে', mineAgreed: 'জয়েনকারী রাজি', waiting: 'জয়েনকারীর উত্তরের অপেক্ষা…', typing: 'জয়েনকারী লিখছেন' }

/** সিট শেয়ারের চ্যাট: kind=join (জয়েনকারী হোস্টের সঙ্গে) বা kind=host (হোস্ট জয়েনকারীর সঙ্গে) */
export default function ShareChat() {
  const { kind, id = '' } = useParams()
  const isHost = kind === 'host'
  const key = isHost ? hostKey(Number(id)) : joinKey(id)
  const nav = useNavigate()
  const t = useNThread(key)
  const myPost = useMyPost()
  const { data: sp } = useQuery({ queryKey: ['share-post', id], queryFn: () => getSharePost(id), enabled: !isHost })

  const [text, setText] = useState('')
  const [offerMode, setOfferMode] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const msgCount = t?.msgs.length ?? 0
  const typing = t?.typing ?? false

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [msgCount, typing])

  if (!t) return <Navigate to={isHost ? '/share/new' : '/share'} replace />

  const labels = isHost ? HOST_LABELS : JOIN_LABELS
  const offers = offersOf(t)
  const latest = offers[offers.length - 1]
  const confirmed = t.status === 'confirmed'
  const left = myPost ? myPost.seats - seatsTaken(myPost) : 0
  const noSeat = isHost && left < t.seats
  const canConfirm = !confirmed && !!latest?.agreed && !noSeat
  const womenOnly = isHost ? !!myPost?.womenOnly : !!sp?.womenOnly

  const amount = Number(text.replace(/[^0-9]/g, ''))
  const offerValid = amount >= 100 && amount <= 3000
  const canSend = offerMode ? offerValid && !t.typing : text.trim().length > 0

  const submit = () => {
    if (!canSend) return
    if (offerMode) { nSendOffer(key, amount); setOfferMode(false) } else nSendText(key, text.trim())
    setText('')
  }

  const doConfirm = (fare: number) => {
    success()
    if (isHost) {
      nConfirm(key, fare, [`${t.peer.name}-এর সিট কনফার্ম · ${taka(fare)} / সিট`])
      answerRequest(Number(id), 'accepted', fare)
    } else {
      nConfirm(key, fare, [`সিট কনফার্ম হয়েছে · ${taka(fare)} / সিট`, 'ভাড়া ক্যাশে, পিকআপ পয়েন্টে হোস্টকে দিন। নাম্বার ও PIN "আমার ট্রিপ" পেজে আছে'])
    }
  }

  return (
    <div className="mx-auto flex h-dvh w-full flex-col md:max-w-2xl lg:h-[calc(100dvh-6rem)] lg:overflow-hidden lg:rounded-[28px] lg:border lg:border-line">
      <header className="flex items-center gap-3 border-b border-line px-4 pb-3 pt-4">
        <button type="button" aria-label="পেছনে" onClick={() => nav(-1)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surf">
          <ChevronLeft size={22} />
        </button>
        <Avatar initial={t.peer.initial} size={42} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[17px] font-bold leading-tight">{t.peer.name}</h1>
          <p className="truncate text-xs text-mu">{isHost ? 'জয়েন রিকোয়েস্ট' : 'সিট শেয়ার হোস্ট'}</p>
        </div>
        {womenOnly && <Pill tone="women">শুধু নারী</Pill>}
        {confirmed && (
          <Link to="/trip" aria-label="নাম্বার ও ট্রিপের তথ্য" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surf">
            <Phone size={19} />
          </Link>
        )}
      </header>

      <div role="log" aria-live="polite" aria-label="চ্যাট" className="flex-1 overflow-y-auto overscroll-contain px-4 py-3">
        <section aria-label="সিট শেয়ারের তথ্য" className="rounded-3xl bg-surf p-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1.5">
              <p className="flex items-center gap-1.5 text-sm"><MapPin size={15} className="shrink-0 text-lime" aria-hidden="true" /> <span className="truncate font-semibold">{isHost ? myPost?.pickup : sp?.pickup}</span></p>
              <p className="text-xs text-mu">{isHost ? myPost?.departAt : sp?.departAt}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-mu">শুরুর ভাড়া / সিট</p>
              <p className="text-lg font-bold leading-tight">{taka(isHost ? (myPost?.price ?? t.peer.anchor) : (sp?.askingPrice ?? t.peer.anchor))}</p>
            </div>
          </div>
          <p className="mt-2 flex items-center gap-1.5 rounded-xl bg-bg px-3 py-2 text-sm font-semibold">
            <Users size={15} aria-hidden="true" /> {bn(t.seats)}টা সিট{isHost ? ' চাইছেন' : ' চাইছেন আপনি'}
          </p>
        </section>

        <div className="mt-3 flex flex-col gap-2">
          {t.msgs.map((m) => (
            <Bubble key={m.id} m={m} latestOfferId={latest?.id} confirmed={confirmed} labels={labels} unit="/ সিট" />
          ))}
          {typing && <Typing label={labels.typing} />}
        </div>
        <div ref={endRef} />
      </div>

      {confirmed ? (
        <div className="mx-4 mb-2 flex items-center gap-3 rounded-2xl bg-okbg px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ok text-ink"><Check size={18} /></span>
          <p className="flex-1 text-sm font-semibold text-ok">সিট কনফার্ম · {taka(t.fare ?? 0)} / সিট</p>
          <Link to="/trip" className="rounded-xl bg-ok px-3.5 py-2 text-sm font-bold text-ink">নাম্বার ও PIN</Link>
        </div>
      ) : (
        <>
          {noSeat && <p role="alert" className="mx-4 mb-2 rounded-2xl bg-surf px-4 py-2.5 text-sm text-[#FF9C8A]">আপনার পোস্টে এই অনুরোধের মতো সিট আর খালি নেই।</p>}
          {canConfirm && latest && (
            <div className="mx-4 mb-2 flex items-center gap-3 rounded-2xl border-[1.5px] border-lime bg-surf px-4 py-2.5">
              <div className="flex-1">
                <p className="text-xs text-mu">সর্বশেষ ভাড়া · {isHost ? 'জয়েনকারী রাজি' : 'হোস্ট রাজি'}</p>
                <p className="text-xl font-bold leading-tight text-lime">{taka(latest.amount)} <span className="text-xs font-semibold text-mu">/ সিট</span></p>
                {t.seats > 1 && <p className="text-xs text-mu">{bn(t.seats)}টা সিট = {taka(latest.amount * t.seats)}</p>}
              </div>
              <button type="button" onClick={() => doConfirm(latest.amount)} className="flex h-12 items-center gap-2 rounded-[14px] bg-lime px-5 text-[16px] font-bold text-ink">
                কনফার্ম করুন <Check size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}

      {offerMode && (
        <p className="mx-4 mb-1 flex items-center gap-1.5 text-[13px] text-mu">
          প্রতি সিটের ভাড়া লিখুন (১০০ – ৩,০০০ টাকা)
          <button type="button" aria-label="প্রস্তাব বাতিল" onClick={() => { setOfferMode(false); setText('') }} className="ml-auto flex h-7 w-7 items-center justify-center rounded-full bg-surf">
            <X size={14} />
          </button>
        </p>
      )}
      <form
        className="flex items-center gap-2 border-t border-line bg-bg px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2.5"
        onSubmit={(e) => { e.preventDefault(); submit() }}
      >
        {!confirmed && (
          <button
            type="button"
            aria-label="ভাড়ার প্রস্তাব দিন"
            aria-pressed={offerMode}
            onClick={() => { setOfferMode((v) => !v); setText('') }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold ${offerMode ? 'bg-lime text-ink' : 'bg-surf text-lime'}`}
          >
            ৳
          </button>
        )}
        <input
          aria-label={offerMode ? 'আপনার ভাড়া' : 'মেসেজ'}
          inputMode={offerMode ? 'numeric' : 'text'}
          autoComplete="off"
          maxLength={offerMode ? 4 : 500}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={offerMode ? 'যেমন ৭৫০' : 'মেসেজ লিখুন'}
          className="h-11 min-w-0 flex-1 rounded-full bg-surf px-4 outline-none placeholder:text-[#6A6A70]"
        />
        <button type="submit" aria-label="পাঠান" disabled={!canSend} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lime text-ink disabled:opacity-40">
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}
