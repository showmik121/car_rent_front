import { ArrowLeftRight, Clock, Home, List, Users, Wallet } from 'lucide-react'
import type { ComponentType, ReactNode } from 'react'
import { LogoutButton } from './LogoutButton'
import { NotifToast } from './DriverNotify'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'

type Item = { to: string; label: string; icon: ComponentType<{ size?: number }> }

const PASSENGER: Item[] = [
  { to: '/', label: 'হোম', icon: Home },
  { to: '/share', label: 'সিট শেয়ার', icon: Users },
  { to: '/return', label: 'ফিরতি ট্রিপ', icon: ArrowLeftRight },
  { to: '/trip', label: 'আমার ট্রিপ', icon: Clock },
]

const DRIVER: Item[] = [
  { to: '/driver', label: 'ড্যাশবোর্ড', icon: Home },
  { to: '/driver/bookings', label: 'বুকিং', icon: List },
  { to: '/driver/return', label: 'ফিরতি পোস্ট', icon: ArrowLeftRight },
  { to: '/driver/community', label: 'কমিউনিটি', icon: Users },
  { to: '/driver/bill', label: 'বিল', icon: Wallet },
]

/** মোবাইলে ৪৮০px পর্যন্ত, ট্যাবলেটে ৭৬৮px, ডেস্কটপে ১১৫২px চওড়া */
export const CONTAINER = 'mx-auto w-full max-w-[480px] md:max-w-3xl lg:max-w-6xl lg:px-3'

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`block ${className}`} aria-label="GariTrip হোম">
      <img src="/logo.png" alt="GariTrip" className="h-8 w-auto" />
    </Link>
  )
}

/** ডেস্কটপের ওপরের মেনু (lg থেকে দেখায়) */
function TopNav({ items, driver }: { items: Item[]; driver?: boolean }) {
  return (
    <header className="sticky top-0 z-30 hidden border-b border-line bg-bg/90 backdrop-blur lg:block">
      <div className={`${CONTAINER} flex h-16 items-center gap-10 !px-8`}>
        <Logo className="text-xl" />
        <nav aria-label="প্রধান মেনু">
          <ul className="flex items-center gap-1">
            {items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    `flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold ${isActive ? 'bg-lime text-ink' : 'text-[#C9C8C2] hover:bg-surf hover:text-white'}`
                  }
                >
                  <Icon size={18} />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <Link to={driver ? '/' : '/driver'} className="ml-auto rounded-full border border-line px-4 py-2 text-sm font-semibold text-mu hover:text-white">
          {driver ? 'যাত্রী হিসেবে দেখুন' : 'ড্রাইভার হিসেবে দেখুন'}
        </Link>
        <LogoutButton label className="h-10 rounded-full px-3 text-sm font-semibold text-mu hover:text-white" />
      </div>
    </header>
  )
}

/** মোবাইল ও ট্যাবলেটের নিচের ভাসমান মেনু (lg-তে লুকানো) */
function BottomNav({ items }: { items: Item[] }) {
  return (
    <nav aria-label="প্রধান মেনু" className="fixed inset-x-0 bottom-[max(18px,env(safe-area-inset-bottom))] z-20 mx-auto w-[calc(100%-56px)] max-w-[374px] lg:hidden">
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
                  {isActive && <span>{label.split(' ')[0]}</span>}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function Frame({ items, driver, bottomNav, children }: { items: Item[]; driver?: boolean; bottomNav: boolean; children: ReactNode }) {
  const { pathname } = useLocation()
  return (
    <div className="min-h-dvh bg-bg">
      <TopNav items={items} driver={driver} />
      <div key={pathname} className={`page-in ${CONTAINER} ${bottomNav ? 'pb-[calc(7rem+env(safe-area-inset-bottom))]' : ''} lg:pb-12 lg:pt-4`}>{children}</div>
      <ScrollRestoration />
      {bottomNav && <BottomNav items={items} />}
    </div>
  )
}

export function PassengerLayout() {
  return (
    <Frame items={PASSENGER} bottomNav>
      <Outlet />
    </Frame>
  )
}

export function DriverLayout() {
  return (
    <Frame items={DRIVER} driver bottomNav>
      <NotifToast />
      <Outlet />
    </Frame>
  )
}

/** নিচের মেনু ছাড়া পেজ (গাড়ি বাছুন, প্রোফাইল, বুকিং); ডেস্কটপে ওপরের মেনু থাকে */
export function PlainLayout() {
  return (
    <Frame items={PASSENGER} bottomNav={false}>
      <Outlet />
    </Frame>
  )
}
