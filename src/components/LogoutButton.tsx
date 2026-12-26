import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { logout } from '../lib/auth'

export function LogoutButton({ className = '', label = false }: { className?: string; label?: boolean }) {
  const nav = useNavigate()
  return (
    <button
      type="button"
      aria-label="লগআউট"
      onClick={() => { logout(); nav('/login', { replace: true }) }}
      className={`flex items-center justify-center gap-2 ${className}`}
    >
      <LogOut size={18} aria-hidden="true" />
      {label && <span>লগআউট</span>}
    </button>
  )
}
