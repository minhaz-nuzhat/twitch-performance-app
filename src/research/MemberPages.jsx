import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, ClipboardCheck, Settings, Utensils } from 'lucide-react'
import { useResearch } from './ResearchContext'

export function CoachMessages() {
  const { member, dispatch, storageError } = useResearch()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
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
    <div className="rp-page rp-stack">
      <header><p className="rp-eyebrow">Your assigned in-gym coach</p><h1>Talk to Ravi.</h1><p className="rp-subtitle">Questions, feedback, or a change of plans. You can also speak to Ravi on the gym floor.</p></header>
      <div className="rp-notice">{member.reviewRequested ? 'Your latest check-in is awaiting coach review.' : `Latest coach review: ${new Date(member.coachReview.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.`} Messages do not imply an immediate response. For urgent symptoms, seek appropriate professional help.</div>
      <section aria-label="Conversation with Coach Ravi" className="rp-stack" role="log" aria-live="polite">
        {member.messages.map((message) => <article key={message.id} className={`rp-message ${message.sender === 'member' ? 'mine' : ''}`}><p className="text-xs font-bold mb-2">{message.sender === 'coach' ? 'Coach Ravi' : 'You'}</p><p>{message.text}</p><p className="rp-muted text-xs mt-2">{new Date(message.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p></article>)}
      </section>
      <form className="rp-card rp-stack" onSubmit={send}>
        <label className="rp-field">Message your coach<textarea value={text} onChange={(event) => setText(event.target.value)} className="rp-input min-h-28" placeholder="Use fictional details in this prototype." maxLength={2000} /></label>
        <button type="submit" className="rp-button">Send message <ArrowRight size={17} /></button>
        {error && <p role="alert" className="rp-error">{error}</p>}
        {status && <p role="status" className="rp-muted">{storageError ? 'Message added for this tab only; it may be lost on refresh. Awaiting coach review.' : status}</p>}
      </form>
      <p className="rp-muted text-xs">Research prototype: a coach response appears only when the researcher uses the connected coach experience. There is no live messaging service.</p>
    </div>
  )
}

export function Nutrition() {
  const { member } = useResearch()
  const [preference, setPreference] = useState('all')
  return (
    <div className="rp-page rp-stack">
      <header><p className="rp-eyebrow">Alongside your training</p><h1>Eat in a way that fits your day.</h1><p className="rp-subtitle">{member.nutrition.title}</p></header>
      <section className="rp-card rp-stack"><h2>Direction from your coaching team</h2><p>{member.nutrition.note}</p><p className="rp-muted">No food needs to be logged to complete your workout. Let your coach know about preferences, allergies, or practical constraints in person.</p><Link className="rp-link" to="/experience/coach">Discuss my nutrition plan <ArrowRight size={16} className="ml-1" /></Link></section>
      <label className="rp-field">Browse meal ideas<select className="rp-input" value={preference} onChange={(event) => setPreference(event.target.value)}><option value="all">All examples</option><option value="vegetarian">Vegetarian examples</option></select></label>
      {member.nutrition.meals.map((meal) => <article key={meal.name} className="rp-card rp-stack !gap-3"><div className="rp-row"><h2>{meal.name}</h2><Utensils size={18} className="rp-muted" /></div><p className="rp-muted text-sm">{meal.time}</p><p>{preference === 'vegetarian' ? meal.items.replace('dal or chicken', 'dal or paneer').replace('paneer or fish', 'paneer or chickpeas') : meal.items}</p><p className="rp-muted text-sm">{meal.why}</p></article>)}
      <p className="rp-notice">Keep water available and follow any individualized advice from a qualified professional. These fictional examples do not account for medical conditions or allergies.</p>
    </div>
  )
}

export function More() {
  const { member } = useResearch()
  const destinations = [
    ['/experience/evidence', 'Assessments and science', 'What was measured, what it means, and how it informs your plan.', ClipboardCheck],
    ['/experience/nutrition', 'Nutrition', 'Practical meal ideas and direction alongside your training.', Utensils],
    ['/experience/account', 'Preferences and privacy', 'Detail level, optional check-ins, research choice, and local data.', Settings],
    ['/experience/coach', 'Schedule and availability', 'Ask your coach about moving a session or training while traveling.', CalendarDays],
  ]
  return <div className="rp-page rp-stack"><header><p className="rp-eyebrow">Your experience</p><h1>A little more support.</h1><p className="rp-subtitle">{member.name} · {member.sport}</p></header>{destinations.map(([to, title, detail, Icon]) => <Link key={title} to={to} className="rp-card flex gap-4 items-start"><Icon size={22} className="text-red-300 shrink-0" /><div className="flex-1"><h2>{title}</h2><p className="rp-muted mt-2">{detail}</p></div><ArrowRight size={18} className="shrink-0 mt-1" /></Link>)}</div>
}

export function Account() {
  const { member, dispatch, storageError } = useResearch()
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const preference = (patch) => {
    setError('')
    try { dispatch({ type: 'SET_PREFERENCES', memberId: member.id, patch }); setStatus('Preference updated in this prototype.') }
    catch (failure) { setError(failure.message) }
  }
  return <div className="rp-page rp-stack"><header><p className="rp-eyebrow">Your choices</p><h1>Make it work for you.</h1><p className="rp-subtitle">{member.name} · Assigned to Coach Ravi</p></header>
    <section className="rp-card rp-stack"><h2>Performance detail</h2><p className="rp-muted">Same evidence. A different place to start.</p><div className="rp-tabs">{['guided', 'advanced'].map((mode) => <button key={mode} className="capitalize" aria-pressed={member.preferences.insightMode === mode} onClick={() => preference({ insightMode: mode })}>{mode}</button>)}</div>
      <label className="flex gap-3 items-start min-h-12"><input type="checkbox" checked={member.preferences.photoCheckIns} onChange={(event) => preference({ photoCheckIns: event.target.checked })} /><span>Show optional visual progress check-ins. Only use sample images in this demo.</span></label>
      <label className="flex gap-3 items-start min-h-12"><input type="checkbox" checked={member.preferences.researchConsent} onChange={(event) => preference({ researchConsent: event.target.checked })} /><span>Optional fictional research preference. Changing this does not enroll anyone in research or send data anywhere.</span></label>
    </section>
    <section className="rp-card rp-stack"><h2>About your data in this prototype</h2><p className="rp-muted">Fictional profiles, messages, workout logs, and sample images are stored in this browser. There is no server, wearable sync, billing, or background analytics. This browser can be shared: do not enter real personal or health information.</p><p className="rp-muted">Research controls provide per-persona restart and full local prototype reset. Resetting removes prototype check-ins and messages from this browser, not data in a real coaching service.</p><Link className="rp-link" to="/research">Open demo data controls</Link></section>
    <section className="rp-card rp-stack"><h2>Accessibility and display</h2><p className="rp-muted">The prototype respects your device's text size and reduced-motion preference. The dark theme is the current design direction; it is not an accessibility preference you must agree to.</p></section>
    {status && <p role="status" className="rp-notice">{storageError ? 'Updated for this tab only; see the storage warning.' : status}</p>}{error && <p role="alert" className="rp-error">{error}</p>}
  </div>
}
