import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { ClipboardList, Dumbbell, FlaskConical, Home, Menu, MessageCircle, TrendingUp, Utensils, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import { clientJourneyState, isAssessmentSelectionChange, isClientMenuChange, isExerciseGuideChange, isNutritionSelectionChange, isPhotoComparisonChange, isWorkoutGuideChange, memberSection, memberSections, messagesPath } from './navigation'
import ClientMenu, { ClientMenuLinks } from './ClientMenu'
import './research.css'

const icons = { today: Home, train: Dumbbell, progress: TrendingUp, nutrition: Utensils, assessment: ClipboardList }

export default function ResearchLayout() {
  const { user, loading } = useAuth()
  const { member, storageError } = useResearch()
  const location = useLocation()
  const { pathname, search } = location
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const main = useRef(null)
  const lastLocation = useRef(null)
  const scrollPositions = useRef(new Map())
  const [about, setAbout] = useState(false)
  const [clientHeight, setClientHeight] = useState(null)
  const coach = pathname.startsWith('/coach')
  useEffect(() => {
    if (coach || !window.visualViewport) return undefined
    const viewport = window.visualViewport
    const update = () => { if (viewport.scale === 1) setClientHeight(Math.round(viewport.height)) }
    update()
    viewport.addEventListener('resize', update)
    return () => viewport.removeEventListener('resize', update)
  }, [coach])
  const params = new URLSearchParams(search)
  const menuOpen = !coach && params.get('menu') === 'open'
  const withoutMenu = new URLSearchParams(search)
  withoutMenu.delete('menu')
  const pageKey = `${pathname}${withoutMenu.size ? `?${withoutMenu}` : ''}`
  function openMenu() {
    const next = new URLSearchParams(search)
    next.set('menu', 'open')
    navigate({ pathname, search: `?${next}` }, { state: { ...location.state, clientMenu: true, menuReturnPath: pageKey } })
  }
  function closeMenu() {
    if (location.state?.clientMenu && location.state.menuReturnPath === pageKey) navigate(-1)
    else navigate(pageKey, { replace: true, state: location.state })
  }
  useLayoutEffect(() => {
    const current = { pathname, search }
    const samePage = lastLocation.current?.pathname === pathname
    const overlayChange = isWorkoutGuideChange(lastLocation.current, current) || isExerciseGuideChange(lastLocation.current, current) || isClientMenuChange(lastLocation.current, current) || isPhotoComparisonChange(lastLocation.current, current) || isNutritionSelectionChange(lastLocation.current, current) || isAssessmentSelectionChange(lastLocation.current, current)
    lastLocation.current = current
    if (overlayChange) return
    if (main.current) main.current.scrollTop = !coach && (navigationType === 'POP' || location.state?.restoreScroll) ? scrollPositions.current.get(pageKey) || 0 : 0
    if (!samePage) main.current?.focus({ preventScroll: true })
  }, [pathname, search, loading, navigationType, coach, pageKey, location.state])
  if (loading) return <p role="status">Opening your experience...</p>
  if (!user?.demoPersonaId) return <Navigate to="/" replace />
  if (coach && user.role !== 'trainer') return <Navigate to="/experience" replace />
  if (!coach && user.role === 'trainer') return <Navigate to="/coach" replace />
  if (!coach && !member) return <Navigate to="/" replace />
  if (!coach && !member.onboarding.completed && pathname !== '/experience/setup') return <Navigate to="/experience/setup" replace />
  const navigation = memberSections.map(({ id, path, label }) => {
    const Icon = icons[id]
    return <Link key={id} to={path} aria-current={memberSection(pathname) === id ? 'page' : undefined}><Icon size={20} aria-hidden="true" /><span>{label}</span></Link>
  })
  return (
    <div className={`research-app${coach ? '' : ' is-client'}`} style={!coach && clientHeight ? { '--rp-client-height': `${clientHeight}px` } : undefined}>
      <a href="#research-content" onClick={(event) => { event.preventDefault(); main.current?.focus(); main.current?.scrollIntoView() }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 rp-button">Skip to content</a>
      <header className="rp-header">
        <div className={`rp-header-inner${coach ? '' : ' rp-client-header'}`}>
          {!coach && <button type="button" className="rp-icon-button" aria-label="Open navigation menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={openMenu}><Menu size={23} aria-hidden="true" /></button>}
          <Link to={coach ? '/coach' : '/experience'} className="flex items-center gap-2 font-bold text-lg"><Zap size={22} className="text-tp-red" /> Twitch<span className="text-tp-red">.</span></Link>
          <div className="flex items-center gap-3">
            {coach ? <button type="button" onClick={() => setAbout(true)} className="rp-icon-button" aria-label="Demo information and controls"><FlaskConical size={19} /></button> :
              <Link to={messagesPath} state={pathname === messagesPath ? location.state : clientJourneyState({ ...location, search: withoutMenu.size ? `?${withoutMenu}` : '' })} className="rp-icon-button" aria-label="Messages with Coach Ravi" aria-current={pathname === messagesPath ? 'page' : undefined}><MessageCircle size={23} aria-hidden="true" /></Link>}
          </div>
        </div>
      </header>
      <div className={coach || pathname.endsWith('/setup') ? 'rp-workspace' : 'rp-frame'}>
        {!coach && !pathname.endsWith('/setup') && <nav aria-label="Desktop member navigation" className="rp-sidebar rp-client-sidebar"><ClientMenuLinks /></nav>}
        <main ref={main} id="research-content" tabIndex={-1} className={coach ? '' : 'rp-member-main'} onScroll={() => { if (!coach && !menuOpen && main.current) scrollPositions.current.set(pageKey, main.current.scrollTop) }}>
          {storageError && <p role="alert" className="rp-error m-4">{storageError}</p>}
          <Outlet />
        </main>
      </div>
      {!coach && !pathname.endsWith('/setup') && <nav className="rp-bottom-nav" aria-label="Member navigation">{navigation}</nav>}
      {!coach && <ClientMenu open={menuOpen} onClose={closeMenu} onAbout={() => { navigate(pageKey, { replace: true, state: location.state }); setAbout(true) }} />}
      <DetailSheet open={about} onClose={() => setAbout(false)} title="About this demo">
        <p>Fictional research prototype. Use sample information only. Changes stay in this browser; no live messaging or clinical service is connected.</p>
        <h3>Your care team</h3><p>Your coach plans training. A physio evaluates movement and detailed assessment findings. Reports are manually prepared and evaluated today.</p>
        <h3>Future calculation service</h3><p>Backend calculation is a future goal, not an active feature. Professional interpretation and review remain separate from calculated results.</p>
        <Link className="rp-link" to="/research" onClick={() => setAbout(false)}>Research tasks and data controls</Link>
      </DetailSheet>
    </div>
  )
}
