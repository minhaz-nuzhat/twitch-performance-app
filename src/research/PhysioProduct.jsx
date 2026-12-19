import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, ClipboardCheck, Info, MessageCircle } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import CoachRequest from './CoachRequest'
import MethodInfo from './MethodInfo'
import PhysioNavigation from './PhysioNavigation'
import { legacyPhysioReport, physioJourney, physioPath, physioReportPath, physioRequestText, physioSelection } from './physioJourney'
import { clientJourneyState, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'
import { memberReports } from './memberReports'
import { assessmentDate } from './assessmentJourney'

export default function PhysioProduct() {
  const { member, today } = useResearch()
  return member ? <MemberPhysio key={member.id} member={member} today={today} /> : null
}

function MemberPhysio({ member, today }) {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const [about, setAbout] = useState(false)
  const { view, invalid } = physioSelection(params)
  const { focus, sharedDiscomfort } = physioJourney(member)
  const report = memberReports(member, today)
  const returnState = clientJourneyState(location)
  const legacy = legacyPhysioReport(params)
  if (legacy) return <Navigate to={legacy} replace state={location.state} />
  const reportLink = <Link className="ps-library-link" to={physioReportPath} state={returnState}><BookOpen size={20} /><span><strong>{report ? 'Your detailed movement report' : 'Your movement report'}</strong><small>{report ? `${assessmentDate(report.date)} · Findings, 26 joint checks & full PDF` : 'Available after your assessment and team review'}</small></span><ArrowRight size={17} /></Link>
  return <div className="rp-page rp-stack ps-product">
    <ClientBackLink className="ps-return" fallback="/experience/assessment" />
    <header className="ps-header"><div><h1>Physio & movement</h1><p>{member.name.split(' ')[0]} · Support around your goal</p></div><button className="rp-icon-button" type="button" onClick={() => setAbout(true)} aria-label="About your physio service"><Info size={20} /></button></header>
    <PhysioNavigation view={view} state={location.state} />
    {invalid && <p className="rp-notice" role="status">That Physio page is unavailable. <button className="rp-link" type="button" onClick={() => setParams({}, { state: location.state })}>Reset Physio view</button></p>}
    {view === 'overview' && <>
      <section className="ps-focus rp-stack"><p className="ps-eyebrow">{report ? `Your movement review · ${assessmentDate(report.date)}` : 'Movement support, connected to training'}</p><h2>{focus.title}</h2><p>{report ? report.physio.summary.primaryFinding : focus.detail}</p><Link className="rp-button" to={report ? physioReportPath : `${physioPath}?view=visit`} state={report ? returnState : location.state}>{report ? 'Open my movement report' : 'Talk about a physio visit'}<ArrowRight size={17} /></Link></section>
      {sharedDiscomfort && <section className="ps-feedback rp-stack" aria-label="Your shared workout feedback"><h2>You flagged discomfort</h2><p>This came from your saved workout feedback, not a physio assessment. Discuss it with Ravi; a message or test result is not clearance to continue.</p><Link className="rp-link" to={messagesPath} state={returnState}>Discuss my feedback<MessageCircle size={17} /></Link></section>}
      <section className="ps-next rp-stack"><p className="ps-eyebrow">Start with what matters to you</p><h2>Your goal</h2><p>{member.goal}</p><p className="rp-muted">{focus.question}</p></section>
      <Link className="ps-status-link" to={`${physioPath}?view=${report ? 'visit' : 'reports'}`} state={location.state}><ClipboardCheck size={20} /><span><strong>{report ? 'Your next movement review' : 'No physio report shared yet'}</strong><small>{report ? 'Discuss the findings and agree follow-up with Ravi' : 'Findings appear after your assessment and team review'}</small></span><ArrowRight size={17} /></Link>
    </>}
    {view === 'visit' && <section className="rp-stack ps-visit"><header><CalendarDays size={23} aria-hidden="true" /><h2>{report ? 'Plan your movement follow-up' : 'A conversation before a booking'}</h2><p>Ravi can help coordinate with a qualified physio. Your training checkpoint is not a physio appointment.</p></header>
      <ol className="ps-visit-steps"><li><span>1</span><div><h3>Explain what you want help with</h3><p>{focus.question} Note when you notice it and what you would like to get back to.</p></div></li><li><span>2</span><div><h3>Agree the visit and preparation</h3><p>Confirm the clinician, availability, any fee and what to bring. Have relevant previous reports and clinical instructions available.</p></div></li><li><span>3</span><div><h3>Connect the review to your plan</h3><p>The physio explains their findings and any agreed next steps. Ravi coordinates training changes with that guidance; this page does not change your exercises or clear you for activity.</p></div></li></ol>
      <CoachRequest text={physioRequestText(member)} label="Physio request" title="Ask Ravi to coordinate" description={`Send your goal${sharedDiscomfort ? ' and the discomfort flag from your saved workout feedback' : ''} with a request to discuss physio support. You can add detail in your conversation.`} buttonLabel="Send physio request" sentTitle="Request sent to Ravi" sentDetail="Check your conversation for a reply. A clinician, date, time and any fee still need to be confirmed." />
      <p className="ps-help-note">For urgent concerns, seek appropriate medical help rather than waiting for an app message.</p>
    </section>}
    {view === 'reports' && <section className="rp-stack ps-reports"><div className="rp-compact-heading"><h2>Your movement reports</h2><MethodInfo id="physio" /></div>{report ? <section className="ps-empty rp-stack"><ClipboardCheck size={25} aria-hidden="true" /><h3>{assessmentDate(report.date)} · Movement review</h3><p>{report.physio.summary.primaryFinding}</p><p className="rp-muted text-sm">{report.physio.assessor} · reviewed with {report.physio.reviewedBy}</p>{reportLink}</section> : <section className="ps-empty rp-stack"><ClipboardCheck size={25} aria-hidden="true" /><h3>No physio report shared yet</h3><p>Your report will include the agreed movement checks and your team’s interpretation after assessment.</p><Link className="rp-secondary" to={`${physioPath}?view=visit`} state={location.state}>Arrange a conversation<ArrowRight size={17} /></Link></section>}</section>}
    <DetailSheet open={about} onClose={() => setAbout(false)} title="Your physio service"><h3>Different roles, one goal</h3><p>Ravi supports your training and coordinates care. Your physio evaluates movement concerns and explains findings alongside your goal. An appointment or activity clearance is not created by this page.</p><h3>What appears here</h3><p>Your dated movement report keeps findings, left/right measurements, follow-up flags and methods together. Any later workout feedback is shown separately from that assessment snapshot.</p><Link className="rp-secondary" to={messagesPath} state={returnState}>Talk to Ravi about physio<MessageCircle size={17} /></Link></DetailSheet>
  </div>
}
