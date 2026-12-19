import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, Info, MessageCircle, Ruler } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import CoachingNavigation from './CoachingNavigation'
import { coachingJourney, coachingReturn, guidancePath } from './coachingJourney'
import { assessmentDate } from './assessmentJourney'
import { memberReports } from './memberReports'
import { clientJourneyState, messagesPath, workoutPath } from './navigation'

export default function ClientGuidance() {
  const { member, today } = useResearch()
  return member ? <MemberGuidance key={member.id} member={member} today={today} /> : null
}

function MemberGuidance({ member, today }) {
  const location = useLocation()
  const [about, setAbout] = useState(false)
  const origin = coachingReturn(location.state?.returnTo)
  const back = origin.path.split('?')[0] === guidancePath ? { path: '/experience', label: 'Today' } : origin
  const journey = coachingJourney(member, today)
  const report = memberReports(member, today)
  const messageState = { returnTo: back.path, returnState: location.state?.returnState }
  return <div className="rp-page rp-stack cg-product">
    <Link className="rp-link cg-return" to={back.path} state={{ ...location.state?.returnState, restoreScroll: true }}><ArrowLeft size={16} />Back to {back.label}</Link>
    <header className="rp-compact-heading"><div><h1>Coaching</h1><p className="rp-muted text-sm">{member.name.split(' ')[0]} · Your next step, together</p></div><button type="button" className="rp-icon-button" aria-label="About your coaching service" onClick={() => setAbout(true)}><Info size={20} /></button></header>
    <CoachingNavigation view={guidancePath} returnTo={back.path} />
    <section className="cg-note rp-stack" aria-label="Ravi's guidance">
      <div className="cg-coach"><span className="cg-avatar" aria-hidden="true">R</span><div><h2>Coach Ravi</h2><p>Your in-gym training coach</p></div>{journey.note && <time dateTime={journey.note.date}>{assessmentDate(journey.note.date)}</time>}</div>
      <p className="cg-eyebrow">Latest recorded guidance</p>
      {journey.note ? <blockquote>{journey.note.text}</blockquote> : <><h2>Let’s agree your next step</h2><p>No dated coach recommendation is available yet. Discuss your starting point with Ravi.</p></>}
      {journey.pending && <div className="cg-review-state" role="status"><Clock3 size={18} aria-hidden="true" /><div><strong>{journey.pendingTitle}</strong><p>{journey.pendingDetail}</p></div></div>}
      {journey.reviewed && <p className="cg-reviewed"><Check size={16} aria-hidden="true" />Your session feedback has been reviewed</p>}
      <Link className="rp-button" to={journey.action.path} state={journey.action.path === messagesPath ? messageState : clientJourneyState(location)}>{journey.action.label}<ArrowRight size={17} /></Link>
      {journey.action.path !== messagesPath && <Link className="rp-link cg-discuss" to={messagesPath} state={messageState}>Discuss this with Ravi<MessageCircle size={16} /></Link>}
    </section>
    <section className="cg-goal rp-stack"><p className="cg-eyebrow">What we’re working toward</p><h2>{member.goal}</h2><p className="rp-muted">{member.goalWhy}</p>
      {member.hasPlan ? <details><summary>How your training supports this</summary><p>{member.program.why}</p><p className="cg-plan-note"><strong>Plan instructions</strong>{member.program.coachNote}</p><div className="cg-plan-links"><Link className="rp-link" to="/experience/training/plan">Training plan<ArrowRight size={16} /></Link>{!member.restDay && <Link className="rp-link" to={workoutPath}>Today’s workout<ArrowRight size={16} /></Link>}</div></details> : <p className="rp-notice">Your first training plan is still to be agreed with Ravi.</p>}
      <Link className="rp-link" to="/experience/progress/goals">Goals & milestones<ArrowRight size={16} /></Link>
    </section>
    <Link className="cg-service-row" to="/experience/assessment?view=visit" state={clientJourneyState(location)}><CalendarDays size={21} /><span><strong>Your next progress conversation</strong><small>{journey.checkpoint} · planned, not booked</small></span><ArrowRight size={17} /></Link>
    <Link className="cg-service-row" to="/experience/physio" state={clientJourneyState(location)}><Ruler size={21} /><span><strong>{report ? 'Nisha Rao · Physio' : 'Your movement support'}</strong><small>{report ? 'Movement findings, working with Ravi' : 'Coordinate an assessment through Ravi'}</small></span><ArrowRight size={17} /></Link>
    <DetailSheet open={about} onClose={() => setAbout(false)} title="Your coaching service"><h3>Your coach, connected to your goal</h3><p>Ravi supports your training plan, technique and session feedback. A recorded note stays dated; a new request remains awaiting review until the coach records a review.</p><h3>Movement support</h3><p>Your physio interprets movement findings and coordinates with Ravi. A message does not book an appointment, change a prescription or provide activity clearance.</p><h3>Conversation storage</h3><p>Conversations and drafts stay on this device. No live message-delivery or notification service is connected.</p><Link className="rp-secondary" to={messagesPath} state={messageState}>Open conversation<MessageCircle size={17} /></Link></DetailSheet>
  </div>
}
