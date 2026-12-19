import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { clientPageOrigin, clientReturnPath } from './navigation'

export default function ClientBackLink({ fallback = '/experience', optional = false, className = '' }) {
  const location = useLocation()
  const requested = clientReturnPath(location.state?.returnTo, null)
  if (optional && (!requested || requested.split('?')[0] === location.pathname)) return null
  const origin = clientPageOrigin(requested, location.pathname, fallback)
  return <Link className={`rp-link text-sm ${className}`} to={origin.path} state={{ ...location.state?.returnState, restoreScroll: true }}><ArrowLeft size={16} aria-hidden="true" />Back to {origin.label}</Link>
}
