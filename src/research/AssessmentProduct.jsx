import { useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, BookOpen, CalendarDays, ClipboardCheck, Info, MessageCircle, Ruler } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import AssessmentNavigation from './AssessmentNavigation'
import CoachRequest from './CoachRequest'
import { memberReports } from './memberReports'
import MeasurementResult from './MeasurementResult'
import { MeasurementChange } from './MeasurementTile'
import MethodInfo from './MethodInfo'
import { memberMetricMethods } from '../data/scientificReferences'
import { displayNumber } from './mobileTasks'
import { performanceGoal } from './measurementChanges'
import { assessmentDate, assessmentJourney, assessmentPath, assessmentReading, assessmentReportPath, assessmentRequestText, assessmentSelection, legacyAssessmentReport } from './assessmentJourney'
import { clientJourneyState, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'

function CoachLink({ children = 'Message Ravi', className = 'rp-link' }) {
  const location = useLocation()
  return <Link className={className} to={messagesPath} state={clientJourneyState(location)}>{children}</Link>
}

export default function AssessmentProduct() {
  const { member, today } = useResearch()
  return member ? <MemberAssessment key={member.id} member={member} today={today} /> : null
}

function MemberAssessment({ member, today }) {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const [about, setAbout] = useState(false)
  const journey = assessmentJourney(member, today)
  const report = memberReports(member, today)
  const selection = assessmentSelection(params, journey)
  const { view } = selection
  const record = journey.records.find(item => item.date === selection.date) || journey.records[0]
  const reading = assessmentReading(selection.metric, selection.date, member.assessmentHistory || [])
  const requestText = assessmentRequestText(member, journey)
  const reportState = clientJourneyState(location)
  function pathFor(nextView, patch = {}) {
    const next = new URLSearchParams(params)
    next.set('view', nextView)
    for (const [key, value] of Object.entries(patch)) value === null ? next.delete(key) : next.set(key, String(value))
    return `${assessmentPath}?${next}`
  }
  function choose(patch) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) value === null ? next.delete(key) : next.set(key, String(value))
    setParams(next, { state: location.state })
  }
  const legacy = legacyAssessmentReport(params)
  if (legacy) return <Navigate to={legacy} replace state={location.state} />
  const empty = <section className="ap-empty rp-stack"><ClipboardCheck size={24} aria-hidden="true" /><h2>Let’s establish your starting point</h2><p>Meet Ravi to agree which checks fit your goal and record a repeatable baseline.</p><Link className="rp-button" to={pathFor('visit')} state={location.state}>Plan my first assessment<ArrowRight size={17} /></Link></section>
  return <div className="rp-page rp-stack ap-product">
    <ClientBackLink optional className="ap-return" />
    <header className="ap-header"><div><h1>Assessment</h1><p>{member.name.split(' ')[0]} · Your checks, explained</p></div><button className="rp-icon-button" type="button" aria-label="About your assessment service" onClick={() => setAbout(true)}><Info size={20} /></button></header>
    <AssessmentNavigation view={view} pathFor={pathFor} />
    {selection.invalid && <p className="rp-notice" role="status">That assessment selection is unavailable. <button className="rp-link" type="button" onClick={() => setParams({}, { state: location.state })}>Reset Assessment view</button></p>}
    {view === 'overview' && <>
      {journey.hasData ? <section className="ap-focus rp-stack"><p className="ap-eyebrow">From checks to your next step</p><h2>Understand what’s changing</h2><p>{member.goal}</p><div className="ap-latest"><span>{report ? 'Your detailed assessment' : 'Latest recorded checks'}</span><strong>{assessmentDate(report?.date || journey.latestDate)}</strong><small>{report ? 'Performance tests, movement findings & team review' : `${journey.metrics.length} measures available across your records`}</small></div><Link className="rp-button" state={report ? reportState : location.state} to={report ? assessmentReportPath : pathFor('results', { metric: journey.next.metric.id, date: null })}>{report ? 'Open my full report' : 'Explore my results'}<ArrowRight size={17} /></Link></section> : empty}
      {journey.next && <section className="ap-next-step rp-stack"><p className="ap-eyebrow">Take this into training</p><h2>{journey.next.metric.label}</h2><p>{journey.next.metric.coachAction || 'Review this measure with Ravi before changing your plan.'}</p><CoachLink>Discuss with Ravi<MessageCircle size={17} /></CoachLink></section>}
      <Link className="ap-visit-link" to={pathFor('visit')} state={location.state}><CalendarDays size={20} /><span><strong>{!journey.hasData ? 'Your first visit' : journey.due ? 'Your checkpoint is due for review' : 'Your next review'}</strong><small>{journey.hasData && journey.checkpoint ? `${assessmentDate(journey.checkpoint)} · planned checkpoint` : 'Agree a date and preparation with Ravi'}</small></span><ArrowRight size={17} /></Link>
      <section className="ap-links" aria-label="Assessment connections"><Link to="/experience/physio" state={reportState}><Ruler size={19} /><span><strong>Physio & movement</strong><small>Your movement findings and follow-up</small></span><ArrowRight size={17} /></Link></section>
    </>}
    {view === 'results' && (journey.hasData ? <section className="rp-stack ap-results">
      <label className="rp-field">Recorded measure<select className="rp-input" value={selection.metric.metric.id} onChange={event => choose({ metric: event.target.value, date: null })}>{journey.metrics.map(entry => <option key={entry.metric.id} value={entry.metric.id}>{entry.metric.label}</option>)}</select></label>
      <article className="ap-result-card rp-stack"><div className="rp-compact-heading"><h2>{selection.metric.metric.label}</h2><MethodInfo id={memberMetricMethods[selection.metric.metric.id] || 'assessment'} /></div>{reading.historical && <Link className="rp-link ap-latest-link" to={pathFor('results', { date: null })} state={location.state}>View latest result<ArrowRight size={16} /></Link>}<MeasurementResult metric={reading.metric} today={today} formatDate={assessmentDate} dateHeading={reading.historical ? 'Recorded' : 'Latest'} />{reading.historical && <p className="rp-muted text-xs">The target shown is your current plan, not an archived target.</p>}
        <details className="ap-protocol"><summary>Test setup & comparison notes</summary><p>{selection.metric.metric.protocol || 'Ask Ravi to document the test setup.'}</p><p>Repeat the same setup to compare results. A change does not establish cause, diagnosis or clearance.</p></details>
      </article>
      <div className="ap-result-actions"><Link className="rp-link" to={pathFor('history', { date: selection.date || selection.metric.current.date })} state={location.state}>See dated records<ArrowRight size={16} /></Link><CoachLink>Ask about this result<MessageCircle size={17} /></CoachLink></div>
      <Link className="ap-library-link" to={assessmentReportPath} state={reportState}><BookOpen size={19} /><span><strong>Your detailed assessment report</strong><small>Test results, source values, physio ROM & full PDF</small></span><ArrowRight size={17} /></Link>
    </section> : empty)}
    {view === 'history' && (record ? <section className="rp-stack ap-history"><div><h2>Your dated checks</h2><p className="rp-muted text-sm">Recorded observations, not a count of attended visits.</p></div><label className="rp-field">Record date<select className="rp-input" value={record.date} onChange={event => choose({ date: event.target.value, metric: null })}>{journey.records.map(entry => <option key={entry.date} value={entry.date}>{assessmentDate(entry.date)} · {entry.observations.length} measures</option>)}</select></label><div className="ap-record-list">{record.observations.map(observation => {
      const entry = journey.metrics.find(item => item.metric.id === observation.metric.id)
      const before = entry.points.filter(point => point.date < observation.date).at(-1)
      return <Link key={observation.metric.id} to={pathFor('results', { metric: observation.metric.id, date: record.date })} state={location.state}><div><strong>{observation.metric.label}</strong><small>{observation.metric.source || 'Source not recorded'}</small></div><p>{displayNumber(observation.value)} <small>{observation.metric.unit}</small></p><MeasurementChange current={observation.value} previous={before?.value} goal={performanceGoal(observation.metric)} unit={observation.metric.unit} compact /><ArrowRight size={17} aria-hidden="true" /></Link>
    })}</div><p className="rp-muted text-xs">Select a measure to open that date’s result. Change badges compare the preceding dated observation against the current planned goal.</p></section> : empty)}
    {view === 'visit' && <section className="rp-stack ap-visit"><div className="ap-visit-heading"><CalendarDays size={23} aria-hidden="true" /><h2>{journey.hasData ? 'Plan your next review' : 'Your first assessment'}</h2><p>{journey.hasData && journey.checkpoint ? `${assessmentDate(journey.checkpoint)} · planned checkpoint, not a confirmed appointment` : 'Agree a date and time with Ravi before coming in for your assessment.'}</p></div>
      <ol className="ap-visit-steps"><li><span>1</span><div><h3>Agree what matters</h3><p>Start with your goal: {member.goal.toLowerCase()}.</p></div></li><li><span>2</span><div><h3>Prepare for the agreed checks</h3><p>Wear clothing and footwear you can move in. Bring relevant previous reports and any clinical instructions. Ask Ravi for test-specific preparation; do not assume fasting or change medication for this visit.</p></div></li><li><span>3</span><div><h3>Review the findings together</h3><p>Ravi explains the training implications. A qualified physio evaluates movement concerns; test results alone are not medical clearance.</p></div></li></ol>
      <CoachRequest text={requestText} label="Assessment request" title="Arrange this with Ravi" description="Send a request with your goal and current checkpoint. Ravi can confirm the date, time and preparation." buttonLabel="Send assessment request" />
    </section>}
    <DetailSheet open={about} onClose={() => setAbout(false)} title="Your assessment service"><h3>Start with your goal</h3><p>{member.goalWhy}</p><h3>Record, explain, review</h3><p>Your coach records the relevant checks and explains how they inform training. Measured values and self-reported observations keep their source labels. A planned checkpoint is not a booked or completed visit.</p><h3>Go deeper when you want</h3><p>Your complete report brings together dated performance tests, movement findings, team notes and test protocols. Results and History also let you explore your individual goal checks over time.</p><CoachLink className="rp-secondary">Talk to Ravi about assessment</CoachLink></DetailSheet>
  </div>
}
