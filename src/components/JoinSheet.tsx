import { Check, Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { bn, taka } from '../lib/format'
import { startJoinChat } from '../lib/negotiation'
import type { SeatSharePost } from '../types'

/** জয়েন রিকোয়েস্ট শিট: সিট ও নিজের ভাড়া বেছে পাঠালেই হোস্টের সঙ্গে চ্যাট খোলে */
export function JoinSheet({ post, onClose }: { post: SeatSharePost; onClose: () => void }) {
  const nav = useNavigate()
  const maxSeats = post.seats
  const [seats, setSeats] = useState<1 | 2>(1)
  const [offer, setOffer] = useState(String(post.askingPrice))
  const [declared, setDeclared] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const offerNum = Number(offer.replace(/[^0-9]/g, ''))
  const offerValid = offerNum >= 100 && offerNum <= 3000
  const ready = offerValid && (!post.womenOnly || declared)

  const send = () => {
    if (!ready) return
    startJoinChat(post, seats, offerNum)
    nav(`/share/chat/join/${post.id}`)
  }

  return createPortal(
    <div className="fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/60 md:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="জয়েন রিকোয়েস্ট" onClick={(e) => e.stopPropagation()} className="sheet-up max-h-[92dvh] w-full max-w-[480px] overflow-y-auto rounded-t-[28px] bg-surf px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 md:rounded-[28px]">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden" aria-hidden="true" />
        <h2 className="text-2xl font-bold">জয়েন রিকোয়েস্ট</h2>
        <p className="mt-0.5 text-sm text-mu">{post.hostName} · {post.departAt} · {post.pickup}</p>

        <div className="mt-4 flex items-center gap-2.5 rounded-[18px] bg-bg py-2 pl-3.5 pr-2">
          <div className="flex-1">
            <p className="text-xs text-mu">কয়টা সিট</p>
            <p className="font-bold" aria-live="polite">{bn(seats)}টা</p>
          </div>
          <button type="button" aria-label="সিট কমান" disabled={seats <= 1} onClick={() => setSeats(1)} className="flex h-11 w-11 items-center justify-center rounded-xl bg-surf disabled:opacity-40"><Minus size={18} /></button>
          <button type="button" aria-label="সিট বাড়ান" disabled={seats >= maxSeats} onClick={() => setSeats(2)} className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-ink disabled:opacity-40"><Plus size={18} /></button>
        </div>

        <div className="mt-3 rounded-[18px] border-[1.5px] border-lime bg-bg px-3.5 py-2.5">
          <label htmlFor="join-offer" className="block text-xs text-mu">আপনার প্রস্তাবিত ভাড়া / সিট · হোস্ট চান {taka(post.askingPrice)}</label>
          <div className="flex items-center gap-1 text-lg font-bold">
            <span aria-hidden="true">৳</span>
            <input id="join-offer" inputMode="numeric" autoComplete="off" maxLength={4} value={offer} onChange={(e) => setOffer(e.target.value)} className="w-full bg-transparent outline-none" />
          </div>
        </div>
        {offer && !offerValid && <p role="alert" className="mt-1.5 text-[13px] text-[#FF9C8A]">১০০ থেকে ৩,০০০ টাকার মধ্যে লিখুন</p>}
        <p className="mt-1.5 text-xs text-mu">হোস্টের সঙ্গে চ্যাটে দরদাম করে চূড়ান্ত ভাড়া ঠিক হবে। ভাড়া ক্যাশে, পিকআপে।</p>

        {post.womenOnly && (
          <label className="mt-3 flex cursor-pointer items-start gap-2.5 rounded-2xl bg-[#3A2540] p-3.5 text-sm">
            <input type="checkbox" checked={declared} onChange={(e) => setDeclared(e.target.checked)} className="peer sr-only" />
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-[#F2B8F5] text-ink peer-checked:bg-[#F2B8F5] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-lime">
              {declared && <Check size={14} strokeWidth={3} aria-hidden="true" />}
            </span>
            <span>এটা শুধু নারী সহযাত্রীদের পোস্ট। আমি নারী যাত্রী, আমার প্রোফাইলের তথ্য সঠিক।</span>
          </label>
        )}

        <button type="button" disabled={!ready} onClick={send} className="mt-4 h-14 w-full rounded-[18px] bg-lime text-lg font-bold text-ink disabled:opacity-40">
          রিকোয়েস্ট পাঠান
        </button>
      </div>
    </div>,
    document.body,
  )
}
