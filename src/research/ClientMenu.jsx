import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useId, useState } from 'react'
import { ArrowRight, BookOpen, Check, ClipboardList, CreditCard, Dumbbell, FlaskConical, HeartPulse, History, Home, Image, LineChart, LogOut, MessageCircle, Radar, Ruler, Settings, Target, Trophy, UserRound, Utensils } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { DetailSheet } from './Visuals'
import { clientMenuItems, clientMenuItemSelected, mobileMenuGroups } from './navigation'
import './mobileDirectory.css'

export function ClientMenuLinks() {
  const location = useLocation()
  const actual = new URLSearchParams(location.search)
  return clientMenuItems.map(item => {
    const [path, query] = item.path.split('?')
    const selected = location.pathname === path && [...new URLSearchParams(query)].every(([key, value]) => key === 'detail' || actual.get(key) === value)
    return <Link key={item.path} to={item.path} aria-current={selected ? 'page' : undefined}><span>{item.label}</span><ArrowRight size={16} aria-hidden="true" /></Link>
  })
}

const directoryIcons = {
  home: Home, plan: BookOpen, dumbbell: Dumbbell, history: History, utensils: Utensils,
  message: MessageCircle, chart: LineChart, target: Target, ruler: Ruler, radar: Radar,
  clipboard: ClipboardList, heart: HeartPulse, image: Image, flask: FlaskConical,
  trophy: Trophy, user: UserRound, credit: CreditCard, settings: Settings,
}

function MobileClientDirectory() {
  const location = useLocation()
  const headingId = useId()
  const today = clientMenuItems[0]
  const selected = item => clientMenuItemSelected(item, location.pathname, location.search)
  return <nav className="md-directory" aria-label="All member destinations">
    <Link className="md-today" to={today.path} aria-current={selected(today) ? 'page' : undefined}>
      <span className="md-today-icon"><Home size={25} aria-hidden="true" /></span><span><strong>Today</strong><small>Your next step, in one place</small></span><ArrowRight size={18} aria-hidden="true" />
    </Link>
    {mobileMenuGroups.map(group => <section key={group.id} className={`md-group md-${group.tone}`} aria-labelledby={`${headingId}-${group.id}`}>
      <h3 id={`${headingId}-${group.id}`}><span aria-hidden="true" />{group.label}</h3>
      <div className={`md-group-links${group.id === 'account' ? ' md-account-links' : ''}`}>{group.items.map(item => {
        const Icon = directoryIcons[item.icon]
        const current = selected(item)
        return <Link key={item.path} className={`md-tile${item.mobileWide ? ' md-wide' : ''}`} to={item.path} aria-current={current ? 'page' : undefined}>
          <span className="md-tile-icon"><Icon size={20} aria-hidden="true" /></span><span className="md-tile-label">{item.label}</span>{current && <Check className="md-current" size={14} aria-hidden="true" />}
        </Link>
      })}</div>
    </section>)}
  </nav>
}

export default function ClientMenu({ open, onClose, onAbout }) {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  function signOut() {
    setError('')
    try {
      logout()
      navigate('/', { replace: true })
    } catch (failure) {
      setError(`Could not finish signing out. ${failure.message}`)
    }
  }
  return <DetailSheet open={open} onClose={onClose} title="Menu" placement="side">
    <MobileClientDirectory />
    <div className="rp-client-menu-footer">
      {error && <p className="rp-error" role="alert">{error}</p>}
      <button type="button" className="rp-link" onClick={signOut}><LogOut size={17} aria-hidden="true" />Sign out</button>
      <button type="button" className="rp-link text-sm" onClick={onAbout}>About this demo</button>
    </div>
  </DetailSheet>
}
