import { CalendarClock, Clock, MapPin, X, Zap } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { TimeSheet } from '../components/TimeSheet'
import { PLACES, addRecent, getRecent, setRoute, useRoute } from '../lib/route'
import { formatWhen, setWhen, useWhen } from '../lib/schedule'

type Field = 'from' | 'to'
type Row = { name: string; area: string; kind: 'recent' | 'place' | 'custom' }

/** ম্যাচ করা অংশ লাইমে হাইলাইট */
function Marked({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1
  if (i < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, i)}
      <span className="text-lime">{text.slice(i, i + q.length)}</span>
      {text.slice(i + q.length)}
    </>
  )
}

export default function PlaceSearch() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const route = useRoute()
  const when = useWhen()
  const [step, setStep] = useState<'place' | 'time'>('place')
  const [timeOpen, setTimeOpen] = useState(false)
  const [active, setActive] = useState<Field>(params.get('f') === 'from' ? 'from' : 'to')
  const [text, setText] = useState<Record<Field, string>>({ from: route.from, to: route.to })
  const [hi, setHi] = useState(0)
  const refs = { from: useRef<HTMLInputElement>(null), to: useRef<HTMLInputElement>(null) }

  const current = route[active]
  const raw = text[active]
  const untouched = raw === current // এখনো কিছু লেখা হয়নি: সব সাজেশন দেখাই
  const q = untouched ? '' : raw.trim()

  const goBack = () => (window.history.state?.idx > 0 ? nav(-1) : nav('/', { replace: true }))

  useEffect(() => { if (step === 'place') refs[active].current?.focus() }, [active, step]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setHi(0) }, [q, active])

  const rows = useMemo<Row[]>(() => {
    const lq = q.toLowerCase()
    if (!q) {
      const recent = getRecent().filter((n) => n !== current).map((name): Row => ({ name, area: 'সাম্প্রতিক', kind: 'recent' }))
      const rest = PLACES.filter((p) => p.name !== current && !recent.some((r) => r.name === p.name))
        .map((p): Row => ({ name: p.name, area: p.area, kind: 'place' }))
      return [...recent, ...rest]
    }
    const hits = PLACES.filter((p) => p.name.toLowerCase().includes(lq) || p.keys.includes(lq) || p.area.toLowerCase().includes(lq))
      .map((p): Row => ({ name: p.name, area: p.area, kind: 'place' }))
    return hits.some((h) => h.name === q) ? hits : [...hits, { name: q, area: 'এই নামে যান', kind: 'custom' }]
  }, [q, current])

  const pick = (name: string) => {
    addRecent(name)
    setRoute({ ...route, [active]: name })
    setText((t) => ({ ...t, [active]: name }))
    if (active === 'from') {
      setActive('to') // হোমে না ফিরে সরাসরি গন্তব্য বাছাই
    } else {
      refs.to.current?.blur()
      setStep('time') // গন্তব্য বাছা হলে সময় বাছাই
    }
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi((i) => Math.min(i + 1, rows.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (rows[hi]) pick(rows[hi].name) }
  }

  const input = (f: Field, label: string) => (
    <label className={`flex h-14 min-w-0 items-center gap-2 rounded-2xl border-[1.5px] px-3.5 ${active === f ? 'border-lime bg-bg' : 'border-transparent bg-bg/60'}`}>
      <span className="sr-only">{label}</span>
      <input
        ref={refs[f]}
        role="combobox"
        aria-expanded="true"
        aria-controls="place-results"
        value={text[f]}
        onFocus={(e) => { setActive(f); setStep('place'); e.currentTarget.select() }}
        onChange={(e) => setText((t) => ({ ...t, [f]: e.target.value }))}
        onKeyDown={onKey}
        placeholder={`${label} খুঁজুন`}
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent text-[17px] font-bold outline-none placeholder:font-normal placeholder:text-mu focus-visible:!outline-none"
      />
      {active === f && text[f] && (
        <button type="button" aria-label="মুছুন" onClick={() => { setText((t) => ({ ...t, [f]: '' })); refs[f].current?.focus() }} className="flex h-8 w-8 items-center justify-center rounded-full bg-surf2">
          <X size={16} />
        </button>
      )}
    </label>
  )

  return (
    <div className="mx-auto flex min-h-dvh w-full flex-col lg:max-w-2xl">
      <PageHeader title="আপনার রুট" />

      <div className="sticky top-0 z-10 bg-bg px-5 pb-3 pt-1">
        <div className="flex gap-3 rounded-3xl bg-surf p-3">
          <div className="flex flex-col items-center py-[22px]" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-white" />
            <span className="my-1 flex-1 border-l-2 border-dashed border-[#55555C]" />
            <span className="h-[11px] w-[11px] rounded-[2px] bg-lime" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {input('from', 'পিকআপ')}
            {input('to', 'গন্তব্য')}
          </div>
        </div>
        {step === 'place' && (
          <p className="mt-2.5 px-1 text-sm text-mu">
            {active === 'from' ? 'ড্রাইভারের সাথে কথা বলে যেকোনো জায়গা থেকে উঠতে পারবেন' : 'যেকোনো গন্তব্য লিখতে পারেন'}
          </p>
        )}
      </div>

      {step === 'time' ? (
        <div className="fade-in flex-1 px-5 pb-[max(24px,env(safe-area-inset-bottom))]">
          <h2 className="mb-2 mt-3 text-2xl font-bold">কখন উঠবেন?</h2>
          {[
            { key: 'now', icon: <Zap size={20} />, title: 'এখনই', sub: 'এখনই যেতে চাই', on: when == null, go: () => { setWhen(null); goBack() } },
            { key: 'later', icon: <CalendarClock size={20} />, title: 'সময় ঠিক করুন', sub: when == null ? 'আজ বা পরের কোনো দিন' : formatWhen(when), on: when != null, go: () => setTimeOpen(true) },
          ].map((o) => (
            <button
              key={o.key}
              type="button"
              onClick={o.go}
              className={`mb-2 flex min-h-16 w-full items-center gap-3.5 rounded-2xl border-[1.5px] px-3 py-2 text-left ${o.on ? 'border-lime bg-surf' : 'border-transparent bg-surf/60'}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surf2">{o.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[17px] font-bold leading-tight">{o.title}</span>
                <span className="block text-sm text-mu">{o.sub}</span>
              </span>
            </button>
          ))}
        </div>
      ) : (

      <ul id="place-results" role="listbox" aria-label={active === 'from' ? 'পিকআপের সাজেশন' : 'গন্তব্যের সাজেশন'} className="flex-1 px-3 pb-[max(24px,env(safe-area-inset-bottom))]">
        {rows.map((r, i) => (
          <li key={r.kind + r.name} role="option" aria-selected={i === hi}>
            <button
              type="button"
              onMouseEnter={() => setHi(i)}
              onClick={() => pick(r.name)}
              className={`flex min-h-16 w-full items-center gap-3.5 rounded-2xl px-3 py-2 text-left ${i === hi ? 'bg-surf' : ''}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surf2">
                {r.kind === 'recent' ? <Clock size={20} /> : <MapPin size={20} />}
              </span>
              <span className="min-w-0 flex-1 border-b border-line pb-2.5 pt-1">
                <span className="block text-[17px] font-bold leading-tight">
                  {r.kind === 'custom' ? <>“{r.name}” <span className="font-normal text-lime">ব্যবহার করুন</span></> : <Marked text={r.name} q={q} />}
                </span>
                <span className="block text-sm text-mu">{r.area}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      )}

      {timeOpen && <TimeSheet value={when} onDone={(ts) => { setWhen(ts); setTimeOpen(false); goBack() }} onClose={() => setTimeOpen(false)} />}
    </div>
  )
}
