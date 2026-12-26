import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { homeOf, useSession } from '../lib/auth'
import type { Role } from '../lib/auth'

/** লগইন ছাড়া ভেতরে ঢোকা যায় না। ভূমিকা মেলে না হলে (যাত্রী → ড্রাইভারের পেজ বা উল্টো) নিজের হোমে ফিরিয়ে দেয় */
export function RequireAuth({ role }: { role: Role }) {
  const session = useSession()
  const loc = useLocation()
  if (!session) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />
  if (session.role !== role) return <Navigate to={homeOf(session.role)} replace />
  return <Outlet />
}
