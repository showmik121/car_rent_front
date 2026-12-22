import { useQuery } from '@tanstack/react-query'
import { MessageSquare, UserRoundCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DemoGender } from '../components/DemoGender'
import { JoinSheet } from '../components/JoinSheet'
import { listSharePosts } from '../api'
import type { SeatSharePost } from '../types'
import { Avatar, Chip, Loading, PageHeader, Pill } from '../components/ui'
import { bn, taka } from '../lib/format'
import { joinKey, useNThread } from '../lib/negotiation'
import { useGender } from '../lib/profile'
import { seatsTaken, useMyPost } from '../lib/sharePost'

type When = 'today' | 'tomorrow' | 'all'

export default function SeatShare() {
  const [when, setWhen] = useState<When>('today')
  const mine = useMyPost()
  const gender = useGender()
  const [womenFilter, setWomenFilter] = useState(false)
  const [joining, setJoining] = useState<SeatSharePost | null>(null)
  const { data, isLoading } = useQuery({ queryKey: ['share-posts'], queryFn: listSharePosts })
  const posts = data?.filter((p) => (when === 'all' || (when === 'today' ? p.departAt.startsWith('আজ') : p.departAt.startsWith('কাল'))) && (!womenFilter || p.womenOnly))

  return (
    <>
      <PageHeader title="সিট শেয়ার" sub="কাপাসিয়া → ঢাকা" back={false} />
      <main className="flex flex-col gap-3.5 px-5">
        <div className="flex h-[120px] items-end lg:h-[160px] lg:pl-8 gap-1.5 overflow-hidden rounded-3xl bg-lime pl-[18px] pr-2.5 pt-3.5 text-ink">
          <div className="flex-1 pb-4">
            <p className="text-[19px] font-bold leading-tight">ভাড়া ভাগ করুন,<br />খরচ কমান</p>
            <p className="mt-1 text-xs">হোস্টের সাথে কথা বলে ভাড়া ঠিক হয়</p>
          </div>
          <People />
        </div>

        <div className="flex gap-2" role="group" aria-label="কবে">
          <Chip active={when === 'today'} onClick={() => setWhen('today')}>আজ</Chip>
          <Chip active={when === 'tomorrow'} onClick={() => setWhen('tomorrow')}>কাল</Chip>
          <Chip active={when === 'all'} onClick={() => setWhen('all')}>সব সময়</Chip>
          <Chip active={womenFilter} onClick={() => setWomenFilter((v) => !v)}>শুধু নারী</Chip>
        </div>

        {mine && (
          <Link to="/share/new" className="flex items-center gap-2.5 rounded-3xl border-[1.5px] border-lime bg-surf p-3.5">
            <Avatar initial="আ" accent />
            <div className="min-w-0 flex-1">
              <h2 className="font-bold leading-tight">আপনার পোস্ট</h2>
              <p className="text-xs text-mu">{mine.departAt} · {taka(mine.price)} / সিট</p>
            </div>
            <Pill tone="lime">{bn(mine.seats - seatsTaken(mine))}টা সিট খালি</Pill>
          </Link>
        )}

        <DemoGender />

        {isLoading && <Loading />}
        {posts?.length === 0 && <p className="rounded-3xl bg-surf p-6 text-center text-mu">এখন কোনো খালি সিট নেই।</p>}
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {posts?.map((p) => (
          <PostCard key={p.id} p={p} gender={gender} onJoin={() => setJoining(p)} />
        ))}
        </div>
      </main>
      {joining && <JoinSheet post={joining} onClose={() => setJoining(null)} />}
    </>
  )
}

function PostCard({ p, gender, onJoin }: { p: SeatSharePost; gender: 'female' | 'male' | null; onJoin: () => void }) {
  const thread = useNThread(joinKey(p.id))
  const blocked = !!p.womenOnly && gender !== 'female'
  return (
    <article className="rounded-3xl bg-surf p-3.5">
      <div className="flex items-center gap-2.5">
        <Avatar initial={p.hostInitial} />
        <div className="min-w-0 flex-1">
          <h2 className="font-bold leading-tight">{p.hostName}</h2>
          <p className="text-xs text-mu">{p.departAt} · {p.pickup}</p>
        </div>
        <Pill tone="lime">{bn(p.seats)}টা সিট</Pill>
      </div>
      {p.womenOnly && <p className="mt-2"><Pill tone="women"><UserRoundCheck size={13} className="mr-1 inline" aria-hidden="true" />শুধু নারী সহযাত্রী</Pill></p>}
      <div className="mt-2.5 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs text-mu">শুরুর ভাড়া / সিট</p>
          <p className="text-[21px] font-bold leading-tight">{taka(p.askingPrice)}</p>
        </div>
        {thread ? (
          <Link to={`/share/chat/join/${p.id}`} className="flex h-11 items-center gap-1.5 rounded-[13px] bg-lime px-4 text-sm font-bold text-ink">
            <MessageSquare size={16} aria-hidden="true" /> {thread.status === 'confirmed' ? 'কনফার্মড' : 'চ্যাট খুলুন'}
          </Link>
        ) : (
          <button type="button" disabled={blocked} onClick={onJoin} className="flex h-11 items-center gap-1.5 rounded-[13px] bg-white px-4 text-sm font-bold text-ink disabled:opacity-40">
            <MessageSquare size={16} aria-hidden="true" /> জয়েন রিকোয়েস্ট
          </button>
        )}
      </div>
      {blocked && !thread && <p className="mt-2 text-xs text-mu">এই পোস্টে শুধু নারী যাত্রী রিকোয়েস্ট পাঠাতে পারেন। উপরে ডেমো প্রোফাইল "নারী" করে দেখুন।</p>}
    </article>
  )
}

function People() {
  return (
    <svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
      <path d="M8 92 Q8 60 34 58 Q60 60 60 92Z" fill="#0C0C0D" />
      <circle cx="34" cy="38" r="15" fill="#E9C9A6" stroke="#0C0C0D" strokeWidth="2" />
      <path d="M19 36 Q20 20 35 22 Q50 22 49 36 Q44 28 34 30 Q24 30 19 36Z" fill="#0C0C0D" />
      <path d="M58 92 Q58 56 86 54 Q114 56 114 92Z" fill="#fff" stroke="#0C0C0D" strokeWidth="2" />
      <circle cx="86" cy="34" r="15" fill="#C99A72" stroke="#0C0C0D" strokeWidth="2" />
      <path d="M70 36 Q66 14 86 16 Q106 16 102 38 Q100 26 86 26 Q74 26 70 36Z" fill="#0C0C0D" />
    </svg>
  )
}
