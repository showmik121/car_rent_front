import { useQuery } from '@tanstack/react-query'
import { Check, MessageCircle, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { getMyTrip } from '../api'
import { DemoGender } from '../components/DemoGender'
import { Avatar, Loading, PageHeader, Pill, PrimaryButton } from '../components/ui'
import { bn, taka } from '../lib/format'
import { success } from '../lib/haptics'
import { startHostChat } from '../lib/negotiation'
import { useGender } from '../lib/profile'
import { useRoute } from '../lib/route'
import { answerRequest, closePost, collected, publishPost, seatsTaken, simulateRequests, useMyPost } from '../lib/sharePost'

const PRICE_CHIPS = [700, 800, 900]

export default function ShareNew() {
  const [params] = useSearchParams()
  const route = useRoute()
  const nav = useNavigate()
  const gender = useGender()
  const { data: trip } = useQuery({ queryKey: ['my-trip'], queryFn: getMyTrip })
  const post = useMyPost()
  const [seats, setSeats] = useState<1 | 2>(params.get('seats') === '2' ? 2 : 1)
  const [price, setPrice] = useState('800')
  const [womenOnly, setWomenOnly] = useState(false)
  const canWomenOnly = gender === 'female'

  useEffect(() => {
    if (!post) return
    const t = setTimeout(simulateRequests, 1800)
    return () => clearTimeout(t)
  }, [post])

  if (!trip) return <Loading />
  const priceNum = Number(price.replace(/[^0-9]/g, ''))
  const priceValid = priceNum >= 100 && priceNum <= 3000

  if (post) {
    const taken = seatsTaken(post)
    const got = collected(post)
    const left = post.seats - taken
    return (
      <>
        <PageHeader title="আপনার সিট পোস্ট" sub={`${route.from} → ${route.to}`} />
        <main className="flex flex-col gap-3.5 px-5 pb-8 lg:mx-auto lg:max-w-2xl">
          <div className="flex items-center gap-2.5 rounded-2xl bg-okbg px-4 py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ok text-ink"><Check size={18} /></span>
            <p className="flex-1 text-sm font-semibold text-ok">{left > 0 ? 'পোস্ট লাইভ, সবাই দেখতে পাচ্ছে' : 'সব সিট ভর্তি'}</p>
          </div>

          <article className="rounded-3xl bg-surf p-3.5">
            <div className="flex items-center gap-2.5">
              <Avatar initial="আ" accent />
              <div className="min-w-0 flex-1">
                <h2 className="font-bold leading-tight">আপনি</h2>
                <p className="text-xs text-mu">{post.departAt} · {post.pickup}</p>
              </div>
              <Pill tone="lime">{bn(left)}টা সিট খালি</Pill>
            </div>
            {post.womenOnly && <p className="mt-2"><Pill tone="women">শুধু নারী সহযাত্রী</Pill></p>}
            <div className="mt-2.5">
              <p className="text-xs text-mu">শুরুর ভাড়া / সিট</p>
              <p className="text-[21px] font-bold leading-tight">{taka(post.price)}</p>
            </div>
          </article>

          <section aria-label="ভাড়ার হিসাব" className="rounded-3xl bg-surf2 p-4">
            <div className="flex justify-between text-sm text-mu"><span>ঠিক হওয়া ভাড়া</span><span>{taka(trip.agreedFare)}</span></div>
            <div className="mt-1 flex justify-between text-sm text-mu"><span>জয়েনকারীদের থেকে ({bn(taken)}জন)</span><span className="text-ok">− {taka(got)}</span></div>
            <div className="mt-2 flex items-end justify-between border-t border-line pt-2">
              <span className="text-sm font-semibold">আপনার ভাড়া এখন</span>
              <span className="text-3xl font-bold leading-none text-lime">{taka(Math.max(0, trip.agreedFare - got))}</span>
            </div>
          </section>

          <section aria-label="জয়েনের অনুরোধ">
            <h2 className="mb-2 text-[17px] font-bold">জয়েনের অনুরোধ</h2>
            {post.requests.length === 0 && (
              <p role="status" className="rounded-2xl bg-surf p-5 text-center text-sm text-mu">অনুরোধের অপেক্ষায়…</p>
            )}
            <ul className="flex flex-col gap-2.5">
              {post.requests.map((r) => (
                <li key={r.id} className="rounded-3xl bg-surf p-3.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar initial={r.initial} />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold leading-tight">{r.name}</h3>
                      <p className="text-xs text-mu">{bn(r.seats)}টা সিট · প্রস্তাব <b className="text-white">{taka(r.offer)}</b>{r.status === 'accepted' && r.agreed ? <> · ঠিক হয়েছে <b className="text-ok">{taka(r.agreed)}</b></> : null}</p>
                    </div>
                    {r.status === 'accepted' && <Pill>রাজি</Pill>}
                    {r.status === 'declined' && <Pill tone="plain">বাতিল</Pill>}
                  </div>
                  {r.status === 'new' && (
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => answerRequest(r.id, 'declined')} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-line font-bold">
                        <X size={16} aria-hidden="true" /> না
                      </button>
                      <button type="button" disabled={left < r.seats} onClick={() => { startHostChat(r, post); nav(`/share/chat/host/${r.id}`) }} className="flex h-11 flex-[2] items-center justify-center gap-1.5 rounded-[14px] bg-lime font-bold text-ink disabled:opacity-40">
                        <MessageCircle size={16} aria-hidden="true" /> {left < r.seats ? 'সিট নেই' : 'চ্যাটে কথা বলুন'}
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-mu">ডেমো: অনুরোধ নমুনা। চ্যাটে দরদাম করে কনফার্ম করলে সিট পাকা হবে। ভাড়া ক্যাশে।</p>
          </section>

          <button type="button" onClick={closePost} className="h-12 rounded-[15px] border-[1.5px] border-line font-bold text-mu">পোস্ট বন্ধ করুন</button>
        </main>
      </>
    )
  }

  const ifFull = Math.min(trip.agreedFare, seats * priceNum)

  return (
    <>
      <PageHeader title="সিট শেয়ার পোস্ট" sub="খালি সিট দেখালে জয়েনকারী ক্যাশ দেবে" />
      <main className="flex flex-col gap-3.5 px-5 pb-8 lg:mx-auto lg:max-w-2xl">
        <section className="flex gap-3 rounded-3xl bg-surf p-4" aria-label="আপনার ট্রিপ">
          <div className="flex flex-col items-center pt-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white" />
            <span className="my-1 h-[30px] border-l-2 border-dashed border-[#55555C]" />
            <span className="h-[11px] w-[11px] rounded-[2px] border-2 border-ink bg-lime" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <p className="truncate font-bold leading-tight">{route.from}</p>
            <p className="truncate font-bold leading-tight">{route.to}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-mu">{trip.departAt}</p>
            <p className="mt-1.5 text-xs text-mu">আপনার ভাড়া</p>
            <p className="text-lg font-bold leading-tight">{taka(trip.agreedFare)}</p>
          </div>
        </section>

        <fieldset className="rounded-3xl bg-surf p-4">
          <legend className="sr-only">কয়টা সিট</legend>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><Users size={16} aria-hidden="true" /> কয়টা সিট খালি</p>
          <div className="flex gap-2">
            {([1, 2] as const).map((n) => (
              <button key={n} type="button" aria-pressed={seats === n} onClick={() => setSeats(n)} className={`h-11 rounded-full px-5 text-sm font-bold ${seats === n ? 'bg-lime text-ink' : 'bg-bg'}`}>
                {bn(n)}টা সিট
              </button>
            ))}
          </div>
        </fieldset>

        <section className="rounded-3xl bg-surf p-4" aria-label="নারী সহযাত্রী">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p id="wo-label" className="text-sm font-semibold">শুধু নারী সহযাত্রী</p>
              <p className="text-xs text-mu">{canWomenOnly ? 'শুধু নারী যাত্রীরা রিকোয়েস্ট পাঠাতে পারবে' : 'শুধু নারী হোস্ট এটা চালু করতে পারেন'}</p>
            </div>
            <button type="button" role="switch" aria-checked={womenOnly && canWomenOnly} aria-labelledby="wo-label" disabled={!canWomenOnly} onClick={() => setWomenOnly((v) => !v)} className={`relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:opacity-40 ${womenOnly && canWomenOnly ? 'bg-[#F2B8F5]' : 'bg-bg'}`}>
              <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all ${womenOnly && canWomenOnly ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </section>

        <section className="rounded-3xl bg-surf p-4" aria-label="সিটের ভাড়া">
          <label htmlFor="seat-price" className="text-sm font-semibold">প্রতি সিটের শুরুর ভাড়া</label>
          <div className="mt-2 flex items-center gap-1 rounded-[18px] border-[1.5px] border-lime bg-bg px-3.5 py-2 text-xl font-bold">
            <span aria-hidden="true">৳</span>
            <input id="seat-price" inputMode="numeric" autoComplete="off" maxLength={4} value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-transparent outline-none" />
          </div>
          <div className="mt-2.5 flex gap-2" role="group" aria-label="দ্রুত বাছুন">
            {PRICE_CHIPS.map((c) => (
              <button key={c} type="button" aria-pressed={priceNum === c} onClick={() => setPrice(String(c))} className={`h-10 rounded-full px-4 text-sm font-semibold ${priceNum === c ? 'bg-white text-ink' : 'bg-bg'}`}>
                {taka(c)}
              </button>
            ))}
          </div>
          {price && !priceValid && <p role="alert" className="mt-2 text-[13px] text-[#FF9C8A]">১০০ থেকে ৩,০০০ টাকার মধ্যে লিখুন</p>}
          <p className="mt-2 text-xs text-mu">জয়েনকারীর সঙ্গে দরদাম করা যাবে। চূড়ান্ত ভাড়া আপনারা ঠিক করবেন।</p>
        </section>

        {priceValid && (
          <section aria-label="সম্ভাব্য সাশ্রয়" className="rounded-3xl bg-surf2 p-4" aria-live="polite">
            <p className="text-sm text-mu">{bn(seats)}টা সিট × {taka(priceNum)} = {taka(seats * priceNum)}</p>
            <p className="mt-1 text-sm font-semibold">সব সিট গেলে আপনার ভাড়া নামবে</p>
            <p className="text-3xl font-bold leading-tight text-lime">{taka(Math.max(0, trip.agreedFare - ifFull))}</p>
          </section>
        )}

        <DemoGender />

        <div className="sticky bottom-0 -mx-5 bg-gradient-to-t from-bg via-bg to-transparent px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4">
          <PrimaryButton
            disabled={!priceValid}
            onClick={() => { publishPost({ seats, price: priceNum, pickup: route.from, departAt: trip.departAt, womenOnly: womenOnly && canWomenOnly }); success() }}
          >
            সিট পোস্ট করুন
          </PrimaryButton>
        </div>
      </main>
    </>
  )
}
