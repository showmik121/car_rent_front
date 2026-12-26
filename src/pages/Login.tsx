import { ArrowLeft, MessageCircle, MessageSquareText, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { CODE_LENGTH, DEMO_CODE, RESEND_SECONDS, digitsOnly, login, normalizePhone, prettyPhone, useSession } from '../lib/auth'
import type { Role } from '../lib/auth'
import { bn } from '../lib/format'

type Via = 'sms' | 'whatsapp'
const ROLES: { key: Role; label: string; hint: string }[] = [
  { key: 'passenger', label: 'যাত্রী', hint: 'গাড়ি বুক ও সিট শেয়ার' },
  { key: 'driver', label: 'ড্রাইভার', hint: 'বুকিং ও কমিউনিটি' },
]
const VIA: { key: Via; label: string; icon: typeof MessageSquareText }[] = [
  { key: 'sms', label: 'SMS', icon: MessageSquareText },
  { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
]

export default function Login() {
  const session = useSession()
  const nav = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const [role, setRole] = useState<Role>('passenger')
  const [via, setVia] = useState<Via>('sms')
  const [phone, setPhone] = useState('')
  const [verifiedPhone, setVerifiedPhone] = useState('')

  if (session && step === 'phone') return <Navigate to={from ?? (session.role === 'driver' ? '/driver' : '/')} replace />

  const home = (r: Role) => from ?? (r === 'driver' ? '/driver' : '/')

  return (
    <div className="min-h-dvh bg-bg">
      <div className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-5 pb-8 pt-6">
        <img src="/logo.png" alt="GariTrip" className="h-9 w-auto self-start" />
        {step === 'phone' ? (
          <PhoneStep
            role={role} setRole={setRole} via={via} setVia={setVia} phone={phone} setPhone={setPhone}
            onNext={(p) => { setVerifiedPhone(p); setStep('code') }}
          />
        ) : (
          <CodeStep
            phone={verifiedPhone} via={via}
            onBack={() => setStep('phone')}
            onDone={() => { login(verifiedPhone, role); nav(home(role), { replace: true }) }}
          />
        )}
      </div>
    </div>
  )
}

function PhoneStep({ role, setRole, via, setVia, phone, setPhone, onNext }: {
  role: Role; setRole: (r: Role) => void; via: Via; setVia: (v: Via) => void; phone: string; setPhone: (p: string) => void; onNext: (normalized: string) => void
}) {
  const [touched, setTouched] = useState(false)
  const valid = normalizePhone(phone)
  const showError = touched && !valid

  return (
    <form
      className="flex flex-1 flex-col"
      noValidate
      onSubmit={(e) => { e.preventDefault(); setTouched(true); if (valid) onNext(valid) }}
    >
      <div className="mt-10">
        <h1 className="text-[28px] font-bold leading-tight">স্বাগতম</h1>
        <p className="mt-1.5 text-mu">মোবাইল নম্বর দিয়ে লগইন বা নতুন অ্যাকাউন্ট খুলুন।</p>
      </div>

      <fieldset className="mt-8">
        <legend className="mb-2 text-sm font-semibold text-[#C9C8C2]">আপনি কে?</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {ROLES.map((r) => (
            <label key={r.key} className={`cursor-pointer rounded-2xl border-2 p-3.5 ${role === r.key ? 'border-lime bg-surf2' : 'border-transparent bg-surf'}`}>
              <input type="radio" name="role" value={r.key} checked={role === r.key} onChange={() => setRole(r.key)} className="sr-only" />
              <span className="block text-base font-bold">{r.label}</span>
              <span className="mt-0.5 block text-xs text-mu">{r.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-6">
        <label htmlFor="phone" className="mb-2 block text-sm font-semibold text-[#C9C8C2]">মোবাইল নম্বর</label>
        <div className={`flex h-14 items-center rounded-2xl bg-surf px-4 ${showError ? 'border-[1.5px] border-[#FF8A80]' : 'border-[1.5px] border-transparent focus-within:border-lime'}`}>
          <span className="border-r border-line pr-3 font-semibold text-[#C9C8C2]" aria-hidden="true">+৮৮০</span>
          <input
            id="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            autoFocus
            placeholder="01XXXXXXXXX"
            maxLength={14}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={() => phone && setTouched(true)}
            aria-invalid={showError}
            aria-describedby={showError ? 'phone-error' : undefined}
            className="h-full min-w-0 flex-1 bg-transparent pl-3 text-lg font-semibold tracking-wide outline-none placeholder:font-normal placeholder:text-[#6A6A70]"
          />
        </div>
        {showError && <p id="phone-error" role="alert" className="mt-2 text-sm text-[#FF8A80]">সঠিক ১১ অঙ্কের মোবাইল নম্বর দিন, যেমন ০১৭১২৩৪৫৬৭৮।</p>}
      </div>

      <fieldset className="mt-6">
        <legend className="mb-2 text-sm font-semibold text-[#C9C8C2]">কোড কোথায় পাবেন?</legend>
        <div className="flex gap-2.5">
          {VIA.map(({ key, label, icon: Icon }) => (
            <label key={key} className={`flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold ${via === key ? 'bg-white text-ink' : 'bg-surf text-white'}`}>
              <input type="radio" name="via" value={key} checked={via === key} onChange={() => setVia(key)} className="sr-only" />
              <Icon size={17} aria-hidden="true" /> {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-auto pt-10">
        <button type="submit" className="h-14 w-full rounded-2xl bg-lime text-[17px] font-bold text-ink">কোড পাঠান</button>
        <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-mu">
          <ShieldCheck size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          আপনার নম্বর শুধু যাচাইয়ের জন্য। ট্রিপ কনফার্ম না হলে অন্য কাউকে দেখানো হয় না।
        </p>
        <p className="mt-2 rounded-xl border border-dashed border-line px-3 py-2 text-[11px] text-mu">ডেমো: এখনো আসল SMS বা WhatsApp যায় না। যেকোনো ঠিক নম্বর চলবে, কোড {bn(DEMO_CODE)}।</p>
      </div>
    </form>
  )
}

function CodeStep({ phone, via, onBack, onDone }: { phone: string; via: Via; onBack: () => void; onDone: () => void }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [left, setLeft] = useState(RESEND_SECONDS)
  const ref = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(t)
  }, [left])

  const submit = (value: string) => {
    setBusy(true)
    // ডেমো: আসল অ্যাপে এখানে সার্ভারে কোড যাচাই হবে
    setTimeout(() => {
      if (value === DEMO_CODE) { onDone(); return }
      setBusy(false); setCode(''); setError('কোড মেলেনি। আবার দিন বা নতুন কোড নিন।'); ref.current?.focus()
    }, 600)
  }

  return (
    <div className="flex flex-1 flex-col">
      <button type="button" onClick={onBack} className="mt-8 flex h-11 w-fit items-center gap-1.5 rounded-full bg-surf pl-3 pr-4 text-sm font-semibold">
        <ArrowLeft size={17} aria-hidden="true" /> নম্বর বদলান
      </button>
      <h1 className="mt-6 text-[28px] font-bold leading-tight">কোড দিন</h1>
      <p className="mt-1.5 text-mu">
        <b className="text-white">{prettyPhone(phone)}</b> নম্বরে {via === 'sms' ? 'SMS' : 'WhatsApp'}-এ {bn(CODE_LENGTH)} সংখ্যার কোড পাঠানো হয়েছে।
      </p>

      <div className="relative mt-8">
        <div className="grid grid-cols-4 gap-3" aria-hidden="true">
          {Array.from({ length: CODE_LENGTH }, (_, i) => (
            <div key={i} className={`flex h-16 items-center justify-center rounded-2xl bg-surf text-3xl font-bold ${error ? 'border-[1.5px] border-[#FF8A80]' : i === code.length ? 'border-[1.5px] border-lime' : 'border-[1.5px] border-transparent'}`}>
              {code[i] ? bn(code[i]) : ''}
            </div>
          ))}
        </div>
        <input
          ref={ref}
          autoFocus
          aria-label={`${bn(CODE_LENGTH)} সংখ্যার কোড`}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={CODE_LENGTH}
          disabled={busy}
          value={code}
          onChange={(e) => {
            const v = digitsOnly(e.target.value).slice(0, CODE_LENGTH)
            setCode(v); setError('')
            if (v.length === CODE_LENGTH) submit(v)
          }}
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
        />
      </div>
      <div className="mt-3 min-h-6" aria-live="polite">
        {error && <p role="alert" className="text-sm text-[#FF8A80]">{error}</p>}
        {busy && <p className="text-sm text-mu">যাচাই হচ্ছে…</p>}
      </div>

      <div className="mt-4">
        {left > 0 ? (
          <p className="text-sm text-mu">{bn(left)} সেকেন্ড পর আবার কোড নিতে পারবেন।</p>
        ) : (
          <button type="button" onClick={() => { setLeft(RESEND_SECONDS); setError(''); setCode('') }} className="h-11 rounded-full border-[1.5px] border-line px-5 text-sm font-semibold">আবার কোড পাঠান</button>
        )}
      </div>

      <p className="mt-auto rounded-xl border border-dashed border-line px-3 py-2 text-[11px] text-mu">ডেমো কোড: {bn(DEMO_CODE)}</p>
    </div>
  )
}
