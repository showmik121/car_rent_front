import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '../lib/auth'

/** লগইন ছাড়া ভেতরের কোনো পেজ খোলে না; আগে লগইন পেজে পাঠায়, লগইনের পর আবার ফিরিয়ে আনে */
export function RequireAuth() {
  const session = useSession()
  const loc = useLocation()
  if (!session) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />
  return <Outlet />
}
