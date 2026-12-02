import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, ClipboardCheck, Info, Ruler, Settings, TrendingUp, Utensils } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'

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
      <header className="rp-compact-heading"><div><h1>Coach Ravi</h1><p className="rp-muted text-xs">Your training coach · {member.reviewRequested ? 'Review pending' : 'No pending review'}</p></div><button type="button" className="rp-icon-button" aria-label="About your care team" onClick={() => setAbout(true)}><Info size={20} /></button></header>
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
  const [preference, setPreference] = useState('all')
  const [mealIndex, setMealIndex] = useState(0)
  const [about, setAbout] = useState(false)
  const meal = member.nutrition.meals[mealIndex]
  return (
    <div className="rp-page rp-stack">
      <header className="rp-compact-heading"><h1>Meal ideas</h1><button type="button" className="rp-icon-button" aria-label="Nutrition guidance from your team" onClick={() => setAbout(true)}><Info size={20} /></button></header>
      <nav className="rp-choice-row" aria-label="Choose a meal">{member.nutrition.meals.map((item, index) => <button key={item.name} type="button" aria-pressed={mealIndex === index} onClick={() => setMealIndex(index)}>{item.name === 'Around training' ? 'Training' : item.name}</button>)}</nav>
      <div className="rp-meal-art" aria-hidden="true"><svg width="170" height="140" viewBox="0 0 170 140"><ellipse cx="85" cy="85" rx="66" ry="25" fill="#394e43" stroke="#9bc6a8" strokeWidth="3" /><path d="M20 85Q25 130 85 131Q145 130 150 85" fill="#243b31" stroke="#9bc6a8" strokeWidth="3" /><path d="M56 77Q35 41 70 35Q83 56 56 77M93 71Q87 28 120 33Q125 57 93 71" fill="#91b883" /><circle cx="80" cy="83" r="13" fill="#e1ba7d" /><circle cx="112" cy="90" r="11" fill="#c58e76" /></svg></div>
      {meal && <section className="rp-stack !gap-2"><h2>{meal.name}</h2><p className="rp-muted text-xs">{meal.time}</p><p className="text-lg">{preference === 'vegetarian' ? meal.items.replace('dal or chicken', 'dal or paneer').replace('paneer or fish', 'paneer or chickpeas') : meal.items}</p></section>}
      <label className="rp-field">Browse meal ideas<select className="rp-input" value={preference} onChange={(event) => setPreference(event.target.value)}><option value="all">All examples</option><option value="vegetarian">Vegetarian examples</option></select></label>
      <button type="button" className="rp-secondary" onClick={() => setAbout(true)}>Why this helps <ArrowRight size={17} /></button>
      <DetailSheet open={about} onClose={() => setAbout(false)} title="Nutrition guidance"><h3>{member.nutrition.title}</h3><p>{member.nutrition.note}</p>{meal && <p>{meal.why}</p>}<p>Illustrative meal ideas, not a medical diet or portion prescription. Discuss allergies, specialist needs and preferences with a qualified professional.</p><Link className="rp-button" to="/experience/coach" onClick={() => setAbout(false)}>Discuss with my coach</Link></DetailSheet>
    </div>
  )
}

export function More() {
  const { member } = useResearch()
  const destinations = [
    ['/experience/assessment', 'Full assessment report', 'Performance · physio ROM · print/PDF', ClipboardCheck],
    ['/experience/evidence', 'My check-in measurements', 'Baseline, latest result and target', TrendingUp],
    ['/experience/nutrition', 'Nutrition', 'Meal ideas and team guidance', Utensils],
    ['/experience/account', 'Preferences and privacy', 'Detail level, images and research choices', Settings],
    ['/experience/coach', 'Schedule and availability', 'Arrange a change with your coach', CalendarDays],
  ]
  return <div className="rp-page rp-stack"><header className="rp-compact-heading"><h1>More</h1><span className="rp-muted text-sm">{member.name.split(' ')[0]}</span></header>{destinations.map(([to, title, detail, Icon]) => <Link key={title} to={to} className="rp-menu-row"><Icon size={22} className="text-red-300 shrink-0" /><div className="flex-1"><strong>{title}</strong><small>{detail}</small></div><ArrowRight size={18} className="shrink-0" /></Link>)}</div>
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
  return <div className="rp-page rp-stack"><header className="rp-compact-heading"><h1>Preferences</h1><button className="rp-icon-button" type="button" onClick={() => setDetails(true)} aria-label="Privacy and accessibility details"><Info size={20} /></button></header>
    <section className="rp-card rp-stack"><h2>Performance detail</h2><div className="rp-choice-row">{['guided', 'advanced'].map((mode) => <button key={mode} className="capitalize" aria-pressed={member.preferences.insightMode === mode} onClick={() => preference({ insightMode: mode })}>{mode}</button>)}</div>
      <label className="flex gap-3 items-center min-h-12"><input type="checkbox" checked={member.preferences.photoCheckIns} onChange={(event) => preference({ photoCheckIns: event.target.checked })} /><span>Optional sample-image check-ins</span></label>
      <label className="flex gap-3 items-center min-h-12"><input type="checkbox" checked={member.preferences.researchConsent} onChange={(event) => preference({ researchConsent: event.target.checked })} /><span>Optional research preference</span></label>
    </section>
    <button type="button" className="rp-menu-row text-left" onClick={() => setDetails(true)}><Settings size={22} /><div className="flex-1"><strong>Data & accessibility</strong><small>Local storage, reset and display</small></div><ArrowRight size={18} /></button>
    <DetailSheet open={details} onClose={() => setDetails(false)} title="Data & accessibility"><p>Use fictional information and images only. Profiles, messages and logs stay in this browser. There is no backend, wearable connection, billing or research analytics collection.</p><p>The research toggle does not enroll anyone or send data. Image check-ins are optional and are not analyzed.</p><p>Text can grow with device settings and content remains scrollable when needed. Reduced-motion preferences are respected.</p><Link className="rp-button" to="/research" onClick={() => setDetails(false)}>Open demo data controls</Link></DetailSheet>
    {status && <p role="status" className="rp-notice">{storageError ? 'Updated for this tab only; see the storage warning.' : status}</p>}{error && <p role="alert" className="rp-error">{error}</p>}
  </div>
}
