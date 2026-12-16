import { Clock, MapPin, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PLACES, addRecent, getRecent } from '../lib/route'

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

export function PlacePicker({ label, current, onPick, onClose }: { label: string; current: string; onPick: (v: string) => void; onClose: () => void }) {
  const [text, setText] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const q = text.trim()

  useEffect(() => { inputRef.current?.focus() }, [])

  const rows = useMemo<Row[]>(() => {
    const lq = q.toLowerCase()
    if (!q) {
      const recent = getRecent().filter((n) => n !== current).map((name): Row => ({ name, area: 'সাম্প্রতিক', kind: 'recent' }))
      const rest = PLACES.filter((p) => p.name !== current && !recent.some((r) => r.name === p.name)).slice(0, 8)
        .map((p): Row => ({ name: p.name, area: p.area, kind: 'place' }))
      return [...recent, ...rest]
    }
    const hits = PLACES.filter((p) => p.name.toLowerCase().includes(lq) || p.keys.includes(lq) || p.area.toLowerCase().includes(lq))
      .map((p): Row => ({ name: p.name, area: p.area, kind: 'place' }))
    const exact = hits.some((h) => h.name === q)
    return exact ? hits : [...hits, { name: q, area: 'এই নামে যান', kind: 'custom' }]
  }, [q, current])

  useEffect(() => { setActive(0) }, [q])
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const pick = (name: string) => { addRecent(name); onPick(name) }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, rows.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (rows[active]) pick(rows[active].name) }
    else if (e.key === 'Escape') onClose()
  }

  return (
    <div className="mx-1 mb-2 rounded-2xl bg-bg p-2.5">
      <div className="flex items-center gap-2 rounded-xl border border-line bg-surf px-3 focus-within:border-lime">
        <Search size={18} className="shrink-0 text-mu" aria-hidden="true" />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded="true"
          aria-controls="place-list"
          aria-activedescendant={rows[active] ? `place-${active}` : undefined}
          aria-label={`${label} খুঁজুন`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKey}
          placeholder={`${label} খুঁজুন (যেমন: উত্তরা)`}
          autoComplete="off"
          className="h-12 min-w-0 flex-1 bg-transparent focus-visible:!outline-none font-bold outline-none placeholder:font-normal placeholder:text-mu"
        />
        {text ? (
          <button type="button" aria-label="মুছুন" onClick={() => { setText(''); inputRef.current?.focus() }} className="flex h-7 w-7 items-center justify-center rounded-full bg-surf2">
            <X size={15} />
          </button>
        ) : (
          <button type="button" onClick={onClose} className="text-sm text-mu">বাতিল</button>
        )}
      </div>

      <ul id="place-list" role="listbox" ref={listRef} className="no-scrollbar mt-1.5 max-h-[260px] overflow-y-auto">
        {rows.map((r, i) => (
          <li key={r.kind + r.name} id={`place-${i}`} role="option" aria-selected={i === active}>
            <button
              type="button"
              onMouseEnter={() => setActive(i)}
              onClick={() => pick(r.name)}
              className={`flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left ${i === active ? 'bg-surf' : ''}`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surf2">
                {r.kind === 'recent' ? <Clock size={17} /> : <MapPin size={17} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold leading-tight">
                  {r.kind === 'custom' ? <>“{r.name}” <span className="font-normal text-lime">ব্যবহার করুন</span></> : <Marked text={r.name} q={q} />}
                </span>
                <span className="block truncate text-xs text-mu">{r.area}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="px-2 pb-1 pt-1.5 text-xs text-mu">
        {label === 'পিকআপ' ? 'ডিফল্ট কাপাসিয়া। ড্রাইভারের সাথে আলোচনা করে যেকোনো জায়গা থেকে উঠতে পারবেন।' : 'যেকোনো গন্তব্য লিখুন, ভাড়া ড্রাইভারের সাথে ঠিক হবে।'}
      </p>
    </div>
  )
}
