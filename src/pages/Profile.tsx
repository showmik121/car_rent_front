import { LogOut, Phone, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar, PageHeader } from '../components/ui'
import { logout, prettyPhone, useSession } from '../lib/auth'

/** যাত্রী ও ড্রাইভার দুজনের প্রোফাইল। এখান থেকে লগআউট */
export default function Profile() {
  const session = useSession()
  const nav = useNavigate()
  if (!session) return null
  const driver = session.role === 'driver'

  return (
    <>
      <div className="lg:mx-auto lg:max-w-xl">
        <PageHeader title="প্রোফাইল" back={false} />
      </div>
      <main className="flex flex-col gap-4 px-5 pb-8 lg:mx-auto lg:max-w-xl">
        <section className="flex items-center gap-4 rounded-3xl bg-surf p-4">
          <Avatar initial={driver ? 'ড' : 'য'} size={60} accent />
          <div>
            <p className="text-xl font-bold leading-tight">{driver ? 'ড্রাইভার' : 'যাত্রী'}</p>
            <p className="mt-0.5 text-sm text-mu">{prettyPhone(session.phone)}</p>
          </div>
        </section>

        <dl className="divide-y divide-line rounded-3xl bg-surf px-4">
          <div className="flex items-center gap-3 py-3.5">
            <Phone size={18} className="text-mu" aria-hidden="true" />
            <dt className="flex-1 text-sm text-mu">মোবাইল নম্বর</dt>
            <dd className="font-semibold">{prettyPhone(session.phone)}</dd>
          </div>
          <div className="flex items-center gap-3 py-3.5">
            <UserRound size={18} className="text-mu" aria-hidden="true" />
            <dt className="flex-1 text-sm text-mu">অ্যাকাউন্টের ধরন</dt>
            <dd className="font-semibold">{driver ? 'ড্রাইভার' : 'যাত্রী'}</dd>
          </div>
        </dl>

        <button
          type="button"
          onClick={() => { logout(); nav('/login', { replace: true }) }}
          className="flex h-14 items-center justify-center gap-2 rounded-2xl border-[1.5px] border-line font-bold text-[#FF8A80]"
        >
          <LogOut size={19} aria-hidden="true" /> লগআউট
        </button>
      </main>
    </>
  )
}
