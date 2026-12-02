import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Dumbbell, Home, Info, MessageCircle, MoreHorizontal, TrendingUp, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import './research.css'

const links = [
  ['/experience', 'Today', Home],
  ['/experience/training', 'Train', Dumbbell],
  ['/experience/progress', 'Progress', TrendingUp],
  ['/experience/coach', 'Coach', MessageCircle],
  ['/experience/more', 'More', MoreHorizontal],
]

export default function ResearchLayout() {
  const { user, loading } = useAuth()
  const { member, storageError } = useResearch()
  const { pathname } = useLocation()
  const main = useRef(null)
  const [about, setAbout] = useState(false)
  const coach = pathname.startsWith('/coach')
  useEffect(() => {
    if (main.current) main.current.scrollTop = 0
    main.current?.focus({ preventScroll: true })
  }, [pathname, loading])
  if (loading) return <p role="status">Opening your experience...</p>
  if (!user?.demoPersonaId) return <Navigate to="/" replace />
  if (coach && user.role !== 'trainer') return <Navigate to="/experience" replace />
  if (!coach && user.role === 'trainer') return <Navigate to="/coach" replace />
  if (!coach && !member) return <Navigate to="/" replace />
  if (!coach && !member.onboarding.completed && pathname !== '/experience/setup') return <Navigate to="/experience/setup" replace />
  const navigation = links.map(([to, label, Icon]) => label === 'More'
    ? <Link key={to} to={to} aria-current={['/experience/more', '/experience/account', '/experience/nutrition', '/experience/evidence', '/experience/assessment'].includes(pathname) ? 'page' : undefined}><Icon size={20} /><span>{label}</span></Link>
    : <NavLink key={to} to={to} end={to === '/experience'}><Icon size={20} /><span>{label}</span></NavLink>)
  return (
    <div className="research-app">
      <a href="#research-content" onClick={(event) => { event.preventDefault(); main.current?.focus(); main.current?.scrollIntoView() }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 rp-button">Skip to content</a>
      <header className="rp-header">
        <div className="rp-header-inner">
          <Link to={coach ? '/coach' : '/experience'} className="flex items-center gap-2 font-bold text-lg"><Zap size={22} className="text-red-400" /> Twitch<span className="text-red-400">.</span></Link>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setAbout(true)} className="rp-icon-button" aria-label="About this demo"><Info size={19} /></button>
            <Link to="/research" className="rp-secondary !min-h-11 !px-3 !py-1 !text-xs" aria-label="Open research controls">Demo controls</Link>
          </div>
        </div>
      </header>
      <div className={coach || pathname.endsWith('/setup') ? 'rp-workspace' : 'rp-frame'}>
        {!coach && !pathname.endsWith('/setup') && <nav aria-label="Desktop member navigation" className="rp-sidebar">{navigation}</nav>}
        <main ref={main} id="research-content" tabIndex={-1} className={coach ? '' : 'rp-member-main'}>
          {storageError && <p role="alert" className="rp-error m-4">{storageError}</p>}
          <Outlet />
        </main>
      </div>
      {!coach && !pathname.endsWith('/setup') && <nav className="rp-bottom-nav" aria-label="Member navigation">{navigation}</nav>}
      <DetailSheet open={about} onClose={() => setAbout(false)} title="About this demo">
        <p>Fictional research prototype. Use sample information only. Changes stay in this browser; no live messaging or clinical service is connected.</p>
        <h3>Your care team</h3><p>Your coach plans training. A physio evaluates movement and detailed assessment findings. Reports are manually prepared and evaluated today.</p>
        <h3>Future calculation service</h3><p>Backend calculation is a future goal, not an active feature. Professional interpretation and review remain separate from calculated results.</p>
        <Link className="rp-link" to="/research" onClick={() => setAbout(false)}>Research tasks and data controls</Link>
      </DetailSheet>
    </div>
  )
}
