import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, ChevronRight } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { exerciseLibrary } from './exerciseReferences'
import ExerciseReference from './ExerciseReference'
import { clientPageOrigin, workoutPath } from './navigation'
import { trainingPaths, workoutRecords } from './trainingProduct.js'

export default function ExerciseLibrary() {
  const { member, today } = useResearch()
  const finished = ['completed', 'partial'].includes(member.workout.status)
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const origin = clientPageOrigin(location.state?.returnTo, location.pathname, '/experience/training')
  const back = origin.path
  const backPath = back.split('?')[0]
  const fromWorkout = backPath === workoutPath
  const fromHistory = backPath.startsWith(`${trainingPaths.history}/`)
  const record = fromHistory ? workoutRecords(member, today).find(item => `${trainingPaths.history}/${encodeURIComponent(item.id)}` === backPath) : null
  const program = fromWorkout ? member.workout.snapshot || (!finished && member.hasPlan ? member.program : null)
    : fromHistory ? record?.workout.snapshot : member.hasPlan ? member.program : null
  const entries = exerciseLibrary(program)
  const backLabel = `Back to ${origin.label}`
  const selectedKey = params.get('exercise')
  const selected = entries.find(item => item.key === selectedKey)
  const query = (params.get('q') || '').slice(0, 100)
  const sessionScope = Boolean(program) && (params.get('scope') === 'session' || (fromWorkout || fromHistory || backPath === trainingPaths.plan) && !params.has('scope'))
  const scope = sessionScope ? 'session' : 'all'
  const filter = patch => setParams(current => {
    const next = new URLSearchParams(current)
    Object.entries(patch).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key))
    return next
  }, { replace: true, state: location.state })
  const visible = entries.filter(item => (scope === 'all' || item.inSession) && `${item.name} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase()))
  const close = () => {
    if (location.state?.libraryGuide) navigate(-1)
    else setParams(current => { const next = new URLSearchParams(current); next.delete('exercise'); return next }, { replace: true, state: location.state })
  }
  return <div className="rp-page rp-stack">
    <header><Link className="rp-link" to={back} state={{ ...location.state?.returnState, restoreScroll: true }}><ArrowLeft size={17} /> {backLabel}</Link><h1>Exercise library</h1><p className="rp-muted text-sm">Find technique cues and videos for your training.</p></header>
    <label className="rp-field">Find an exercise<input className="rp-input" type="search" value={query} onChange={event => filter({ q: event.target.value.slice(0, 100) })} placeholder="Exercise or body area" maxLength={100} /></label>
    <label className="rp-field">Show exercises<select className="rp-input" value={scope} onChange={event => filter({ scope: event.target.value })}>{program && <option value="session">This session</option>}<option value="all">All library exercises</option></select></label>
    {selectedKey && !selected && <p role="status" className="rp-notice">That exercise reference is not available. Your workout has not changed.</p>}
    <div className="rp-stack !gap-2">{visible.map(item => <button key={item.key} type="button" className="rp-menu-row text-left" aria-haspopup="dialog" aria-expanded={selectedKey === item.key} onClick={() => setParams(current => { const next = new URLSearchParams(current); next.set('exercise', item.key); return next }, { state: { ...location.state, libraryGuide: true } })}><BookOpen size={24} aria-hidden="true" /><span className="flex-1"><strong>{item.name}</strong><small>{item.inSession ? 'In your session' : item.category} · {item.video.url ? 'YouTube reference' : item.video.status === 'unsupported' ? 'Link needs attention' : 'No video attached'}</small></span><ChevronRight size={18} aria-hidden="true" /></button>)}</div>
    {!visible.length && <p role="status" className="rp-empty">No exercises match. Try another name or browse all library exercises.</p>}
    <ExerciseReference entry={selected} onClose={close} />
  </div>
}
