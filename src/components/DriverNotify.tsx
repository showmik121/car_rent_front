import { Bell, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { markNotifsRead, startDriverFeed, useNotifs } from '../lib/community'

/** নতুন পোস্টের নোটিফিকেশন: ওপরে কয়েক সেকেন্ডের ব্যানার */
export function NotifToast() {
  const notifs = useNotifs()
  const nav = useNavigate()
  const latest = notifs.find((n) => !n.read)
  const [shownId, setShownId] = useState<number | null>(null)

  useEffect(() => { startDriverFeed() }, [])
  useEffect(() => {
    if (!latest) return
    const show = setTimeout(() => setShownId(latest.id), 0)
    const hide = setTimeout(() => setShownId((id) => (id === latest.id ? null : id)), 6000)
    return () => { clearTimeout(show); clearTimeout(hide) }
  }, [latest])

  if (!latest || shownId !== latest.id) return null
  return (
    <div role="status" className="fade-in fixed inset-x-0 top-3 z-40 mx-auto flex w-[calc(100%-32px)] max-w-[448px] items-center gap-2.5 rounded-2xl border border-lime bg-surf p-3 shadow-lg">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-lime text-ink"><Bell size={17} aria-hidden="true" /></span>
      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => { markNotifsRead(); setShownId(null); nav(`/driver/community/${latest.handoffId}`) }}>
        <span className="block text-xs text-mu">নতুন পোস্ট</span>
        <span className="block text-sm font-bold leading-snug">{latest.text}</span>
      </button>
      <button type="button" aria-label="বন্ধ করুন" onClick={() => setShownId(null)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surf2"><X size={16} /></button>
    </div>
  )
}

/** ঘণ্টার আইকন, না-পড়া সংখ্যাসহ */
export function DriverBell() {
  const unread = useNotifs().filter((n) => !n.read).length
  return (
    <Link to="/driver/community" aria-label={unread ? `${unread}টা নতুন নোটিফিকেশন` : 'নোটিফিকেশন'} className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-surf">
      <Bell size={20} aria-hidden="true" />
      {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1 text-[11px] font-bold text-ink">{unread}</span>}
    </Link>
  )
}
