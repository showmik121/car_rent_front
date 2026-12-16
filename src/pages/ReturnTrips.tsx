import { useQuery } from '@tanstack/react-query'
import { Clock, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { listReturnPosts } from '../api'
import { Avatar, CarImage, Loading, PageHeader } from '../components/ui'
import { VEHICLES } from '../data/vehicles'
import { RETURN_POST_LIFETIME_MS, bn, remaining } from '../lib/format'

/** প্রতি ৩০ সেকেন্ডে সময় নতুন করে, যাতে বাকি সময় আর মুছে যাওয়া পোস্ট ঠিক থাকে */
function useNow(interval = 30_000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(id)
  }, [interval])
  return now
}

export default function ReturnTrips() {
  const now = useNow()
  const { data, isLoading } = useQuery({ queryKey: ['return-posts'], queryFn: listReturnPosts })
  const live = data?.filter((p) => p.expiresAt > now)

  return (
    <>
      <PageHeader title="ফিরতি ট্রিপ" sub="ঢাকা থেকে কাপাসিয়া ফিরছে" back={false} />
      <main className="flex flex-col gap-3.5 px-5">
        <p className="flex items-center gap-2.5 rounded-[18px] bg-surf px-3.5 py-2.5 text-[13px]">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[40%_60%_55%_45%] bg-lime text-ink">
            <Clock size={18} aria-hidden="true" />
          </span>
          কম ভাড়ায় ফেরা গাড়ি। পোস্ট ২ ঘণ্টা থাকে, তারপর নিজে মুছে যায়।
        </p>

        {isLoading && <Loading />}
        {live?.length === 0 && <p className="rounded-3xl bg-surf p-6 text-center text-mu">এখন কোনো গাড়ি ফিরছে না।</p>}
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {live?.map((p) => {
          const left = p.expiresAt - now
          const pct = Math.max(0, Math.min(100, (left / RETURN_POST_LIFETIME_MS) * 100))
          return (
            <article key={p.id} className="rounded-3xl bg-surf p-3.5">
              <div className="flex items-center gap-2.5">
                <Avatar initial={p.driverInitial} />
                <div className="flex-1">
                  <h2 className="font-bold leading-tight">{p.driverName}</h2>
                  <p className="text-xs text-mu">{VEHICLES[p.vehicleType].fullName} · {bn(p.seatsFree)}টা সিট খালি · ★ {bn(p.rating.toFixed(1))}</p>
                </div>
                <CarImage type={p.vehicleType} width={92} />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-bold text-ok">
                  <span className="h-2 w-2 rounded-full bg-ok" aria-hidden="true" /> পোস্ট লাইভ
                </span>
                <span className="text-mu">বাকি <b className="text-white">{remaining(left)}</b></span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded bg-bg" role="progressbar" aria-label="পোস্টের বাকি সময়" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-2 rounded bg-lime" style={{ width: `${pct}%` }} />
              </div>
              <div className="mt-3 flex gap-2">
                <button type="button" className="h-11 flex-1 rounded-[14px] bg-white font-bold text-ink">রিকোয়েস্ট পাঠান</button>
                <a href="tel:" aria-label={`${p.driverName}-কে কল করুন`} className="flex h-11 w-12 items-center justify-center rounded-[14px] bg-bg">
                  <Phone size={19} />
                </a>
              </div>
            </article>
          )
        })}
        </div>
      </main>
    </>
  )
}
