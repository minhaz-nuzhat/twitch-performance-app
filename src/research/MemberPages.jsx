import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Info, Ruler, Settings } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import NutritionPlan from '../pages/NutritionPlan'
import './nutrition.css'

export function CoachMessages() {
  const { member, dispatch, storageError } = useResearch()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [about, setAbout] = useState(false)
  const conversation = useRef(null)
  useEffect(() => { if (conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight }, [member.messages.length])
  const send = (event) => {
    event.preventDefault()
    setError('')
    try {
      dispatch({ type: 'SEND_MESSAGE', memberId: member.id, sender: 'member', text })
      setText('')
      setStatus('Message saved. Awaiting coach review.')
    } catch (failure) { setError(failure.message) }
  }
  return (
    <div className="rp-page rp-chat">
      <Link className="rp-link" to="/experience/care"><ArrowLeft size={17} /> Back to Care</Link>
      <header className="rp-compact-heading"><div><h1>Coach Ravi</h1><p className="rp-muted text-xs">Your training coach · {member.reviewRequested || member.workout.feedback.status === 'pending' ? 'Review pending' : 'No pending review'}</p></div><button type="button" className="rp-icon-button" aria-label="About your care team" onClick={() => setAbout(true)}><Info size={20} /></button></header>
      <section ref={conversation} aria-label="Conversation with Coach Ravi" className="rp-chat-log" role="log" aria-live="polite">
        {member.messages.map((message) => <article key={message.id} className={`rp-message ${message.sender === 'member' ? 'mine' : ''}`}><p className="text-xs font-bold mb-2">{message.sender === 'coach' ? 'Coach Ravi' : 'You'}</p><p>{message.text}</p><p className="rp-muted text-xs mt-2">{new Date(message.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p></article>)}
      </section>
      {error && <p role="alert" className="rp-error">{error}</p>}
      {status && <p role="status" className="rp-muted text-xs">{storageError ? 'This tab only; may be lost on refresh.' : status}</p>}
      <form className="rp-chat-compose" onSubmit={send}>
        <label className="rp-field"><span className="sr-only">Message your coach</span><textarea rows={2} value={text} onChange={(event) => setText(event.target.value)} className="rp-input" placeholder="Message Ravi…" maxLength={2000} /></label>
        <button type="submit" className="rp-button !px-3" aria-label="Send message"><ArrowRight size={20} /></button>
      </form>
      <DetailSheet open={about} onClose={() => setAbout(false)} title="Your care team"><h3>Coach Ravi</h3><p>Training plans, technique and session feedback. A response appears only when a researcher uses the coach workspace; this is not live messaging.</p><h3>Gym physio</h3><p>Movement evaluation and detailed assessment interpretation, coordinated with your coach.</p><Link className="rp-button" to="/experience/assessment" onClick={() => setAbout(false)}><Ruler size={18} /> Full assessment example</Link><p>For urgent symptoms, seek appropriate professional help rather than waiting for a message.</p></DetailSheet>
    </div>
  )
}

export function Nutrition() {
  const { member } = useResearch()
  const [view, setView] = useState('meals')
  const [preference, setPreference] = useState('all')
  const [mealIndex, setMealIndex] = useState(0)
  useEffect(() => { setMealIndex(0); setPreference('all'); setView('meals') }, [member.id])
  useEffect(() => { const main = document.getElementById('research-content'); if (main) main.scrollTop = 0 }, [view])
  const meal = member.nutrition.meals[Math.min(mealIndex, member.nutrition.meals.length - 1)]
  return (
    <div className="rp-page rp-stack rp-nutrition">
      <header className="rp-compact-heading"><div className="rp-row"><Link className="rp-icon-button" aria-label="Back to Care" to="/experience/care"><ArrowLeft size={20} /></Link><h1>Nutrition</h1></div><button type="button" className="rp-icon-button" aria-label="Open nutrition guidance" onClick={() => setView('guidance')}><Info size={20} /></button></header>
      <nav className="rp-choice-row rp-nutrition-views" aria-label="Nutrition views">{[['meals', 'Meal ideas'], ['plan', 'Plan example'], ['guidance', 'Guidance']].map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} aria-controls="nutrition-view" onClick={() => setView(id)}>{label}</button>)}</nav>
      {view === 'guidance' && <section className="rp-card rp-stack !gap-2" aria-label={`${member.name}'s nutrition note`}><p className="rp-muted text-xs">Connected note · {member.name}</p><h2>{member.nutrition.title}</h2><p>{member.nutrition.note}</p></section>}
      <div id="nutrition-view" className="rp-stack">
      {view === 'meals' && <>
      <div><h2>Meal ideas</h2><p className="rp-muted text-sm">Browse one sample meal at a time. These ideas are not a portion prescription.</p></div>
      <nav className="rp-choice-row" aria-label="Choose a meal">{member.nutrition.meals.map((item, index) => <button key={item.name} type="button" aria-pressed={mealIndex === index} onClick={() => setMealIndex(index)}>{item.name === 'Around training' ? 'Training' : item.name}</button>)}</nav>
      <div className="rp-meal-art" aria-hidden="true"><svg width="170" height="140" viewBox="0 0 170 140"><ellipse cx="85" cy="85" rx="66" ry="25" fill="#394e43" stroke="#9bc6a8" strokeWidth="3" /><path d="M20 85Q25 130 85 131Q145 130 150 85" fill="#243b31" stroke="#9bc6a8" strokeWidth="3" /><path d="M56 77Q35 41 70 35Q83 56 56 77M93 71Q87 28 120 33Q125 57 93 71" fill="#91b883" /><circle cx="80" cy="83" r="13" fill="#e1ba7d" /><circle cx="112" cy="90" r="11" fill="#c58e76" /></svg></div>
      {meal && <section className="rp-stack !gap-2"><h3>{meal.name}</h3><p className="rp-muted text-xs">{meal.time}</p><p className="text-lg">{preference === 'vegetarian' ? meal.items.replace('dal or chicken', 'dal or paneer').replace('paneer or fish', 'paneer or chickpeas') : meal.items}</p><p className="rp-muted text-sm">{meal.why}</p></section>}
      <label className="rp-field">Browse meal ideas<select className="rp-input" value={preference} onChange={(event) => setPreference(event.target.value)}><option value="all">All examples</option><option value="vegetarian">Vegetarian examples</option></select></label>
      <button type="button" className="rp-secondary" onClick={() => setView('guidance')}>Why this helps <ArrowRight size={17} /></button>
      </>}
      {view === 'guidance' && <section className="rp-stack !gap-3"><details><summary>Scope & specialist needs</summary><p>Meal ideas and the separate plan example are illustrative, not a medical diet or personal prescription. Discuss allergies, specialist needs, hydration and preferences with a qualified professional.</p></details><Link className="rp-button" to="/experience/coach">Discuss with my coach</Link></section>}
      {view !== 'meals' && <NutritionPlan illustrative compact view={view} />}
      </div>
    </div>
  )
}

export function Account() {
  const { member, dispatch, storageError } = useResearch()
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [details, setDetails] = useState(false)
  const preference = (patch) => {
    setError('')
    try { dispatch({ type: 'SET_PREFERENCES', memberId: member.id, patch }); setStatus('Preference updated in this prototype.') }
    catch (failure) { setError(failure.message) }
  }
  return <div className="rp-page rp-stack"><Link className="rp-link" to="/experience"><ArrowLeft size={17} /> Back to Today</Link><header className="rp-compact-heading"><h1>Profile & settings</h1><button className="rp-icon-button" type="button" onClick={() => setDetails(true)} aria-label="Privacy and accessibility details"><Info size={20} /></button></header>
    <section className="rp-card rp-stack !gap-2"><h2>{member.name}</h2><p className="rp-muted text-sm">{member.sport}</p><p>{member.goal}</p></section>
    <section className="rp-card rp-stack"><h2>Performance detail</h2><div className="rp-choice-row">{['guided', 'advanced'].map((mode) => <button key={mode} className="capitalize" aria-pressed={member.preferences.insightMode === mode} onClick={() => preference({ insightMode: mode })}>{mode}</button>)}</div>
      <label className="flex gap-3 items-center min-h-12"><input type="checkbox" checked={member.preferences.photoCheckIns} onChange={(event) => preference({ photoCheckIns: event.target.checked })} /><span>Optional sample-image check-ins</span></label>
      <label className="flex gap-3 items-center min-h-12"><input type="checkbox" checked={member.preferences.researchConsent} onChange={(event) => preference({ researchConsent: event.target.checked })} /><span>Optional research preference</span></label>
    </section>
    <button type="button" className="rp-menu-row text-left" onClick={() => setDetails(true)}><Settings size={22} /><div className="flex-1"><strong>Data & accessibility</strong><small>Local storage, reset and display</small></div><ArrowRight size={18} /></button>
    <DetailSheet open={details} onClose={() => setDetails(false)} title="Data & accessibility"><p>Use fictional information and images only. Profiles, messages and logs stay in this browser. There is no backend, wearable connection, billing or research analytics collection.</p><p>The research toggle does not enroll anyone or send data. Image check-ins are optional and are not analyzed.</p><p>Text can grow with device settings and content remains scrollable when needed. Reduced-motion preferences are respected.</p><Link className="rp-button" to="/research" onClick={() => setDetails(false)}>Open demo data controls</Link></DetailSheet>
    {status && <p role="status" className="rp-notice">{storageError ? 'Updated for this tab only; see the storage warning.' : status}</p>}{error && <p role="alert" className="rp-error">{error}</p>}
  </div>
}
