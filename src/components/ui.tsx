import { ArrowRight, ChevronLeft, Lock, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { VEHICLES } from '../data/vehicles'
import { bn } from '../lib/format'
import type { VehicleType } from '../types'

export function Avatar({ initial, size = 44, accent = false }: { initial: string; size?: number; accent?: boolean }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${accent ? 'bg-lime text-ink' : 'bg-surf2 text-white'}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {initial}
    </div>
  )
}

export function CarImage({ type, width, className = '' }: { type: VehicleType; width: number; className?: string }) {
  const v = VEHICLES[type]
  return <img src={v.image} alt={v.fullName} width={width} className={`block h-auto object-contain ${className}`} style={{ width }} loading="lazy" />
}

export function Rating({ value, trips }: { value: number; trips?: number }) {
  return (
    <span className="flex items-center gap-1 text-xs text-mu">
      <Star size={12} className="fill-lime text-lime" aria-hidden="true" />
      <b className="text-white">{bn(value.toFixed(1))}</b>
      {trips !== undefined && <> · {bn(trips)} ট্রিপ</>}
    </span>
  )
}

export function Pill({ children, tone = 'ok' }: { children: ReactNode; tone?: 'ok' | 'plain' | 'lime' | 'women' }) {
  const cls = tone === 'ok' ? 'bg-okbg text-ok' : tone === 'lime' ? 'bg-[#33391c] text-lime' : tone === 'women' ? 'bg-[#3A2540] text-[#F2B8F5]' : 'bg-surf2 text-white'
  return <span className={`inline-flex h-[26px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-bold ${cls}`}>{children}</span>
}

export function Chip({ children, active, onClick, onCard }: { children: ReactNode; active?: boolean; onClick?: () => void; onCard?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-semibold ${active ? 'bg-white text-ink' : onCard ? 'bg-bg text-white' : 'bg-surf text-white'}`}
    >
      {children}
    </button>
  )
}

/** লাইম রঙের বড় বাটন, ডানে তীর */
export function PrimaryButton({ children, to, onClick, disabled, type = 'button' }: { children: ReactNode; to?: string; onClick?: () => void; disabled?: boolean; type?: 'button' | 'submit' }) {
  const inner = (
    <>
      <span>{children}</span>
      <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-ink text-lime">
        <ArrowRight size={20} aria-hidden="true" />
      </span>
    </>
  )
  const cls = 'flex h-14 w-full items-center justify-between rounded-[18px] bg-lime pl-[22px] pr-2 text-[17px] font-bold text-ink disabled:opacity-50'
  if (to) return <Link to={to} className={cls}>{inner}</Link>
  return <button type={type} onClick={onClick} disabled={disabled} className={cls}>{inner}</button>
}

export function IconButton({ label, children, onClick }: { label: string; children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-2xl bg-surf text-white">
      {children}
    </button>
  )
}

export function PageHeader({ title, sub, back = true, right, onBack }: { title: string; sub?: string; back?: boolean; right?: ReactNode; onBack?: () => void }) {
  const nav = useNavigate()
  return (
    <header className="flex items-center gap-3 px-5 pb-2.5 pt-4">
      {back && (
        <IconButton label="পেছনে" onClick={() => (onBack ? onBack() : nav(-1))}>
          <ChevronLeft size={22} />
        </IconButton>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-[21px] font-bold leading-tight">{title}</h1>
        {sub && <p className="text-[13px] text-mu">{sub}</p>}
      </div>
      {right}
    </header>
  )
}

export function PrivateNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 text-[13px] text-mu">
      <Lock size={14} aria-hidden="true" />
      {children}
    </p>
  )
}

export function Loading() {
  return (
    <div role="status" aria-busy="true" aria-label="লোড হচ্ছে" className="flex flex-col gap-3.5 px-5 py-4">
      <div className="skeleton h-12 w-2/3 rounded-2xl" />
      <div className="skeleton h-40 rounded-3xl" />
      <div className="skeleton h-40 rounded-3xl" />
    </div>
  )
}
