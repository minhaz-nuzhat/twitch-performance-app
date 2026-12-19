import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, Clock3, Info, Ruler, Send, Settings } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import { messagesPath } from './navigation'
import { readMessageDraft, saveMessageDraft } from './clientDrafts'
import CoachingNavigation from './CoachingNavigation'
import { coachingJourney, coachingReturn, conversationGroups, conversationTime, guidancePath } from './coachingJourney'

export function CoachMessages() {
  const { member, dispatch, storageError, today } = useResearch()
  return member ? <MemberMessages key={member.id} member={member} dispatch={dispatch} storageError={storageError} today={today} /> : null
}

function MemberMessages({ member, dispatch, storageError, today }) {
  const location = useLocation()
  const { path: returnTo, label: returnLabel } = coachingReturn(location.state?.returnTo)
  const journey = coachingJourney(member, today)
  const groups = conversationGroups(member.messages, today)
  const [initial] = useState(() => {
    try { return { text: readMessageDraft(localStorage, member.id), warning: '' } }
    catch (failure) { return { text: '', warning: `Your message draft could not be restored. ${failure.message}` } }
  })
  const [text, setText] = useState(initial.text)
  const [draftWarning, setDraftWarning] = useState(initial.warning)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [about, setAbout] = useState(false)
  const [unseen, setUnseen] = useState(false)
  const conversation = useRef(null)
  const composer = useRef(null)
  const atLatest = useRef(true)
  const lastLogHeight = useRef(null)
  const forceLatest = useRef(false)
  const lastSubmittedText = useRef(null)
  function showLatest() {
    if (conversation.current) conversation.current.scrollTop = conversation.current.scrollHeight
    atLatest.current = true
    setUnseen(false)
  }
  useEffect(() => {
    if (atLatest.current || forceLatest.current) showLatest()
    else setUnseen(true)
    forceLatest.current = false
  }, [member.messages.length])
  useEffect(() => {
    const log = conversation.current
    lastLogHeight.current = log.clientHeight
    const observer = new ResizeObserver(() => {
      lastLogHeight.current = log.clientHeight
      if (atLatest.current) log.scrollTop = log.scrollHeight
    })
    observer.observe(log)
    return () => observer.disconnect()
  }, [])
  const send = (event) => {
    event.preventDefault()
    if (lastSubmittedText.current === text) return
    setError('')
    lastSubmittedText.current = text
    try {
      forceLatest.current = true
      dispatch({ type: 'SEND_MESSAGE', memberId: member.id, sender: 'member', text })
      setText('')
      setStatus('Message saved. Awaiting Ravi’s review.')
      composer.current?.focus({ preventScroll: true })
      try { saveMessageDraft(localStorage, member.id, ''); setDraftWarning('') }
      catch (failure) { setDraftWarning(`Your message was recorded, but its unsent draft could not be cleared. ${failure.message}`) }
    } catch (failure) {
      lastSubmittedText.current = null
      forceLatest.current = false
      setError(failure.message)
    }
  }
  return (
    <div className="rp-page rp-chat cg-conversation">
      <Link className="rp-link cg-return" to={returnTo} state={{ ...location.state?.returnState, restoreScroll: true }}><ArrowLeft size={17} />Back to {returnLabel}</Link>
      <header className="rp-compact-heading"><div className="cg-coach"><span className="cg-avatar" aria-hidden="true">R</span><div><h1>Coach Ravi</h1><p>{member.name.split(' ')[0]}’s in-gym training coach</p></div></div><button type="button" className="rp-icon-button" aria-label="About your care team" onClick={() => setAbout(true)}><Info size={20} /></button></header>
      <CoachingNavigation view={messagesPath} returnTo={returnTo} />
      {journey.pending && <div className="cg-review-state"><Clock3 size={16} aria-hidden="true" /><div><strong>Awaiting Ravi’s review</strong><p>{journey.feedbackPending ? 'Your session feedback is in this conversation.' : 'Your latest request is awaiting review.'}</p></div></div>}
      <section ref={conversation} aria-label="Conversation with Coach Ravi" className="rp-chat-log" role="log" aria-live="polite" aria-relevant="additions text" onScroll={() => {
        const log = conversation.current
        // A viewport resize can fire scroll before ResizeObserver restores the anchor.
        if (lastLogHeight.current !== null && log.clientHeight !== lastLogHeight.current) return
        atLatest.current = log.scrollHeight - log.clientHeight - log.scrollTop < 40
        if (atLatest.current) setUnseen(false)
      }}>
        {groups.length ? groups.map(group => <div className="cg-message-group" key={group.key} role="group" aria-label={group.label}><p className="cg-message-date">{group.label}</p>{group.messages.map(message => <article key={message.id} className={`rp-message ${message.sender === 'member' ? 'mine' : ''}`}><p className="cg-message-sender">{message.sender === 'coach' ? 'Coach Ravi' : 'You'}</p><p>{message.text}</p><time className="cg-message-time" dateTime={conversationTime(message.at) === 'Time unavailable' ? undefined : message.at}>{conversationTime(message.at)}</time></article>)}</div>) : <div className="rp-stack"><h2>Start a conversation</h2><p className="rp-muted text-sm">Ask Ravi about your plan, a movement or how your session felt.</p></div>}
      </section>
      {unseen && <button className="cg-latest" type="button" onClick={showLatest}>New messages<ArrowDown size={14} className="inline ml-1" /></button>}
      <div className="cg-compose-wrap">
        {error && <p role="alert" className="rp-error">{error}</p>}
        {draftWarning && <p role="alert" className="rp-error">{draftWarning}</p>}
        {status && <p role="status" className="rp-muted">{storageError ? 'This message is only in this tab and may be lost on refresh.' : status}</p>}
        <form className="rp-chat-compose" onSubmit={send}>
          <label className="rp-field"><span className="sr-only">Message your coach</span><textarea ref={composer} rows={2} value={text} onChange={event => {
            const next = event.target.value
            lastSubmittedText.current = null
            setText(next)
            setStatus('')
            setError('')
            try { saveMessageDraft(localStorage, member.id, next); setDraftWarning('') }
            catch (failure) { setDraftWarning(`This draft is only in this tab and may be lost on refresh. ${failure.message}`) }
          }} className="rp-input" placeholder="Ask Ravi about your training…" maxLength={2000} aria-describedby="cg-compose-hint" /></label>
          <button type="submit" className="rp-button cg-send" aria-label="Send message" disabled={!text.trim()}><Send size={19} /></button>
        </form>
        <p id="cg-compose-hint" className="cg-compose-hint"><span>Only sent when you tap Send</span>{text.length >= 1800 && <span>{text.length}/2,000</span>}</p>
      </div>
      <DetailSheet open={about} onClose={() => setAbout(false)} title="Your care team"><h3>Coach Ravi</h3><p>Your in-gym coach supports your training plan, technique and session feedback. A saved message waits for his review; it does not automatically change your plan.</p><h3>Movement support</h3><p>Your physio evaluates movement and interprets assessment findings, working with Ravi.</p><Link className="rp-secondary" to="/experience/physio" state={{ returnTo: messagesPath }} onClick={() => setAbout(false)}><Ruler size={18} />Physio & movement</Link><Link className="rp-link" to={guidancePath} state={{ returnTo }} onClick={() => setAbout(false)}>Coach guidance</Link><h3>Saved on this device</h3><p>Conversations and drafts stay in this browser. No live message-delivery or notification service is connected.</p><p>For urgent concerns, seek appropriate professional help rather than waiting for a message.</p></DetailSheet>
    </div>
  )
}

export { default as Nutrition } from './NutritionProduct.jsx'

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
