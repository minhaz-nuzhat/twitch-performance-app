import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { demoPersonas } from '../data/demoPersonas'
import { SCENARIOS } from './model'
import { useResearch } from './ResearchContext'
import './research.css'

export default function ResearchControls() {
  const { user, startDemo, logout } = useAuth()
  const { state, dispatch, resetAll, storageError } = useResearch()
  const navigate = useNavigate()
  const [selected, setSelected] = useState(user?.role === 'member' && user.demoPersonaId ? user.demoPersonaId : 'everyday')
  const [scenario, setScenario] = useState('today')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [confirmReset, setConfirmReset] = useState(false)
  const open = (id, reset = false) => {
    setError('')
    try {
      if (reset) dispatch({ type: 'RESET_MEMBER', memberId: id, scenario })
      const needsSetup = id !== 'coach' && (reset ? scenario === 'new' : !state.members[id]?.onboarding.completed)
      startDemo(id, { onboarding: needsSetup })
      navigate(id === 'coach' ? '/coach' : needsSetup ? '/experience/setup' : '/experience')
    } catch (failure) { setError(failure.message) }
  }
  return (
    <div className="research-app min-h-screen">
      <div className="rp-page rp-stack">
        <header><p className="rp-eyebrow">Facilitator workspace · not participant UI</p><h1>Research controls</h1><p className="rp-subtitle">Start repeatable situations, switch roles, and observe the full coaching loop.</p><Link className="rp-link" to="/">Back to prototype homepage</Link></header>
        {(error || storageError) && <p role="alert" className="rp-error">{error || storageError}</p>}
        <section className="rp-card rp-stack"><h2>Choose a starting point</h2>
          <label className="rp-field">Client persona<select className="rp-input" value={selected} onChange={(event) => setSelected(event.target.value)}>{demoPersonas.map((persona) => <option key={persona.id} value={persona.id}>{persona.name} · {persona.title}</option>)}</select></label>
          <label className="rp-field">Scenario<select className="rp-input" value={scenario} onChange={(event) => setScenario(event.target.value)}>{SCENARIOS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
          <p className="rp-muted">Starting a scenario replaces only this persona's saved progress. Resume keeps their logs, preferences, messages, and coaching changes.</p>
          <div className="rp-grid"><button className="rp-button" onClick={() => open(selected, true)}>Start selected scenario fresh</button><button className="rp-secondary" onClick={() => open(selected)}>Resume selected member</button></div>
          <button className="rp-secondary" onClick={() => open('coach')}>Switch to coach · keep all member changes</button>
          <p className="rp-muted text-xs">Study reference date: {state.today}. Fixtures use relative dates around this reference. Full reset starts a new reference date.</p>
        </section>
        <section className="rp-card rp-stack"><h2>Neutral task prompts</h2><p className="rp-muted">Give the participant a goal, not a button sequence. Avoid showing these prompts alongside the member interface.</p><ol className="rp-stack list-decimal pl-5">{SCENARIOS.map((item) => <li key={item.id}><strong>{item.label}:</strong> {item.task}</li>)}</ol><p>Workout task: record what you actually did, correct a mistaken entry, take a rest, and tell your coach how the session felt.</p><p>Coach task: identify a member who needs attention, understand their concern, adjust the next prescription if appropriate, and communicate your decision.</p></section>
        <section className="rp-card rp-stack"><h2>What to observe</h2><ul className="list-disc pl-5 rp-stack !gap-2"><li>Can they identify their next action and explain why it helps their goal?</li><li>Can they distinguish a personal coach note from pending feedback?</li><li>Can they log and correct a set without losing their place?</li><li>Can they explain their progress without needing a technical score?</li><li>Can they find the underlying measurements and recognize their limits?</li></ul></section>
        <section className="rp-card rp-stack"><h2>Prototype boundaries</h2><p className="rp-muted">All profiles and evidence are fictional. Coach changes connect only within this browser. There is no real messaging, clinical assessment, upload service, payment system, sensor integration, push reminder, or research analytics collection. No automatic coaching response occurs.</p><p className="rp-muted">Images and health-related examples should be fictional. This prototype supports interaction and comprehension research; it cannot establish training effectiveness, medical safety, production reliability, or real coach response times.</p><p className="rp-muted">Workout logs persist, including partial work and rest-timer deadlines. The clock does not need a background service; returning to the app recalculates remaining rest. Meal ideas are illustrative, not medical nutrition advice.</p></section>
        <section className="rp-card rp-stack"><h2>Reset local research data</h2><label className="flex items-start gap-3"><input type="checkbox" checked={confirmReset} onChange={(event) => setConfirmReset(event.target.checked)} /><span>I want to remove all five personas' prototype changes, including sample images, logs, and messages.</span></label><button className="rp-secondary" disabled={!confirmReset} onClick={() => { resetAll(); logout(); setConfirmReset(false); setStatus('All local research prototype data reset. Existing legacy demo data was not changed.') }}>Reset all research data</button>{status && <p role="status" className="rp-notice">{storageError ? 'Reset applies to this tab only; browser storage is unavailable.' : status}</p>}</section>
      </div>
    </div>
  )
}
