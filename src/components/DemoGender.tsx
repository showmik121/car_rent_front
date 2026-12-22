import { setGender, useGender } from '../lib/profile'

/** ডেমোতে প্রোফাইলের লিঙ্গ বদলানোর ছোট বার; আসল অ্যাপে এটা থাকবে না */
export function DemoGender() {
  const g = useGender()
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-line px-3 py-2">
      <span className="text-xs text-mu">ডেমো প্রোফাইল</span>
      {([['female', 'নারী'], ['male', 'পুরুষ']] as const).map(([k, label]) => (
        <button key={k} type="button" aria-pressed={g === k} onClick={() => setGender(k)} className={`h-8 rounded-full px-3.5 text-[13px] font-semibold ${g === k ? 'bg-white text-ink' : 'bg-surf text-white'}`}>
          {label}
        </button>
      ))}
      <span className="basis-full text-[11px] text-mu">আসল অ্যাপে এটা সাইন-আপের সময় ভেরিফাই করা প্রোফাইল থেকে আসবে।</span>
    </div>
  )
}
