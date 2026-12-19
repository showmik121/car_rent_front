import { useEffect, useMemo, useRef, useState } from 'react'
import { bn } from '../lib/format'
import { tick } from '../lib/haptics'
import { dayLabel, defaultSlot, formatWhen } from '../lib/schedule'

const H = 44 // প্রতিটি সারির উচ্চতা (px)
const VISIBLE = 5

function Wheel({ label, items, index, onChange, className = '' }: { label: string; items: string[]; index: number; onChange: (i: number) => void; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const [live, setLive] = useState(index)

  useEffect(() => { ref.current?.scrollTo({ top: index * H }) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const settle = (i: number) => {
    const c = Math.max(0, Math.min(items.length - 1, i))
    if (c !== live) tick()
    setLive(c)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => onChange(c), 90)
  }

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      onScroll={(e) => settle(Math.round(e.currentTarget.scrollTop / H))}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); ref.current?.scrollBy({ top: H, behavior: 'smooth' }) }
        if (e.key === 'ArrowUp') { e.preventDefault(); ref.current?.scrollBy({ top: -H, behavior: 'smooth' }) }
      }}
      className={`no-scrollbar relative z-10 snap-y snap-mandatory overflow-y-auto overscroll-contain ${className}`}
      style={{ height: H * VISIBLE, paddingBlock: H * 2 }}
    >
      {items.map((t, i) => {
        const d = Math.abs(i - live)
        return (
          <div
            key={i}
            role="option"
            aria-selected={i === live}
            onClick={() => ref.current?.scrollTo({ top: i * H, behavior: 'smooth' })}
            className={`flex snap-center items-center justify-center whitespace-nowrap text-lg ${d === 0 ? 'font-bold text-white' : 'text-mu'}`}
            style={{ height: H, opacity: d === 0 ? 1 : d === 1 ? 0.55 : 0.25 }}
          >
            {t}
          </div>
        )
      })}
    </div>
  )
}

export function TimeSheet({ value, onDone, onClose, title = 'সময় বাছুন', min }: { value: number | null; onDone: (ts: number) => void; onClose: () => void; title?: string; min?: number }) {
  const [now] = useState(() => Date.now())
  const start = value ?? defaultSlot(now)
  const sd = new Date(start)

  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => now + i * 86_400_000), [now])
  const dayIdx0 = Math.max(0, days.findIndex((d) => dayLabel(d, now) === dayLabel(start, now)))

  const [dayI, setDayI] = useState(dayIdx0)
  const [hour, setHour] = useState((sd.getHours() % 12 || 12) - 1) // 0..11 => ১..১২
  const [minute, setMinute] = useState(sd.getMinutes())
  const [pm, setPm] = useState(sd.getHours() >= 12 ? 1 : 0)

  const ts = useMemo(() => {
    const base = new Date(days[dayI])
    const h24 = ((hour + 1) % 12) + (pm ? 12 : 0)
    return new Date(base.getFullYear(), base.getMonth(), base.getDate(), h24, minute).getTime()
  }, [days, dayI, hour, minute, pm])
  const past = ts < (min ?? now)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/60 md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="sheet-up w-full max-w-[480px] rounded-t-[28px] bg-surf px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 md:rounded-[28px]"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-line md:hidden" aria-hidden="true" />
        <h2 className="text-2xl font-bold">{title}</h2>

        <div className="relative mt-3">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-11 -translate-y-1/2 rounded-xl bg-surf2" aria-hidden="true" />
          <div className="relative grid grid-cols-[1.7fr_1fr_1fr_1fr]">
            <Wheel label="দিন" items={days.map((d) => dayLabel(d, now))} index={dayI} onChange={setDayI} />
            <Wheel label="ঘণ্টা" items={Array.from({ length: 12 }, (_, i) => bn(i + 1))} index={hour} onChange={setHour} />
            <Wheel label="মিনিট" items={Array.from({ length: 60 }, (_, i) => bn(String(i).padStart(2, '0')))} index={minute} onChange={setMinute} />
            <Wheel label="AM/PM" items={['AM', 'PM']} index={pm} onChange={setPm} />
          </div>
        </div>

        <p className={`mt-3 text-center text-[15px] ${past ? 'text-[#FF9C8A]' : 'text-mu'}`} aria-live="polite">
          {past ? (min ? 'যাওয়ার সময়ের আগে ফেরা যাবে না' : 'এখনকার আগের সময় বাছা যাবে না') : formatWhen(ts)}
        </p>

        <button
          type="button"
          disabled={past}
          onClick={() => onDone(ts)}
          className="mt-3 h-14 w-full rounded-[18px] bg-lime text-lg font-bold text-ink disabled:opacity-40"
        >
          ঠিক আছে
        </button>
      </div>
    </div>
  )
}
