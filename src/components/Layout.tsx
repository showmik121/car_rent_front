import { ArrowLeftRight, Clock, Home, List, Users, Wallet } from 'lucide-react'
import type { ComponentType } from 'react'
import { NavLink, Outlet } from 'react-router-dom'

type Item = { to: string; label: string; icon: ComponentType<{ size?: number }> }

const PASSENGER: Item[] = [
  { to: '/', label: 'হোম', icon: Home },
  { to: '/share', label: 'শেয়ার', icon: Users },
  { to: '/return', label: 'ফিরতি', icon: ArrowLeftRight },
  { to: '/trip', label: 'ট্রিপ', icon: Clock },
]

const DRIVER: Item[] = [
  { to: '/driver', label: 'হোম', icon: Home },
  { to: '/driver/bookings', label: 'বুকিং', icon: List },
  { to: '/driver/return', label: 'ফিরতি', icon: ArrowLeftRight },
  { to: '/driver/bill', label: 'বিল', icon: Wallet },
]

/** মোবাইল মাপের ফ্রেম; ডেস্কটপে মাঝখানে থাকে */
export function Shell({ children }: { children: React.ReactNode }) {
  return <div className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-bg">{children}</div>
}

function BottomNav({ items }: { items: Item[] }) {
  return (
    <nav aria-label="প্রধান মেনু" className="fixed inset-x-0 bottom-[max(18px,env(safe-area-inset-bottom))] z-20 mx-auto w-[calc(100%-56px)] max-w-[374px]">
      <ul className="flex h-[66px] items-center justify-around rounded-full bg-surf2 px-2 shadow-[0_12px_28px_rgba(0,0,0,.5)]">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end
              aria-label={label}
              className={({ isActive }) =>
                isActive
                  ? 'flex h-12 items-center gap-1.5 rounded-full bg-lime px-4 text-sm font-bold text-ink'
                  : 'flex h-12 w-12 items-center justify-center rounded-full text-[#C9C8C2]'
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={20} />
                  {isActive && <span>{label}</span>}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function PassengerLayout() {
  return (
    <Shell>
      <div className="pb-28">
        <Outlet />
      </div>
      <BottomNav items={PASSENGER} />
    </Shell>
  )
}

export function DriverLayout() {
  return (
    <Shell>
      <div className="pb-28">
        <Outlet />
      </div>
      <BottomNav items={DRIVER} />
    </Shell>
  )
}

export function PlainLayout() {
  return (
    <Shell>
      <Outlet />
    </Shell>
  )
}
