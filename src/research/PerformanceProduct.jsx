import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useResearch } from './ResearchContext'
import ScoreRing from '../components/ui/ScoreRing'
import TierBadge from '../components/ui/TierBadge'
import RadarChartWidget from '../components/ui/RadarChartWidget'
import InsightCard from '../components/ui/InsightCard'
import { InfoTooltip } from '../components/ui/InfoTooltip'
import { DetailSheet } from './Visuals'
import { dateOnly, displayNumber } from './mobileTasks'
import { athleticAgeVisible, performanceProfile } from './performanceProduct.js'
import { clientJourneyState, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'
import './progressProduct.css'

const scoreMethod = 'Your profile summarizes eight assessment dimensions on a 0-100 scale. The overall score is their rounded average; training consistency, nutrition habits and training balance are shown separately. Compare your own checkpoints, not scores from different testing protocols. These profile points are not clinical thresholds.'
const dateLabel = value => new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
const signed = value => `${value > 0 ? '+' : ''}${value}`

function Method({ title, text, children }) {
  return <InfoTooltip title={title} text={text}>{children || <p className="rp-muted text-sm">Ask Ravi about your test setup and how these results inform your current plan.</p>}</InfoTooltip>
}

export default function PerformanceProduct() {
  const { member, today: suppliedToday } = useResearch()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const [selected, setSelected] = useState(null)
  const view = ['overview', 'dimensions', 'history'].includes(params.get('view')) ? params.get('view') : 'overview'
  const today = suppliedToday instanceof Date ? suppliedToday.toISOString().slice(0, 10) : dateOnly(suppliedToday)
  const profile = performanceProfile(member, today)
  const dimension = profile?.dimensions.find(item => item.id === selected)
  const historyPoint = profile?.history.find(item => item.date === selected)
  function changeView(next) {
    const updated = new URLSearchParams(params)
    updated.set('view', next)
    setParams(updated, { state: location.state })
    setSelected(null)
  }
  const messageState = clientJourneyState(location)
  return <div className="rp-page rp-stack rp-task-page rp-performance-product">
    <ClientBackLink />
    <header className="rp-performance-heading">
      <div><h1>Data & AI insights</h1><p>{member?.name.split(' ')[0]}{profile ? ` · Assessment ${dateLabel(profile.date)}` : ' · Your performance profile'}</p></div>
      <Method title="How your performance profile works" text={scoreMethod} />
    </header>
    <nav className="rp-product-tabs" aria-label="Data & AI insight views">
      {[['overview', 'Overview'], ['dimensions', 'Radar & explore'], ['history', 'History']].map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => changeView(id)}>{label}</button>)}
    </nav>
    {!profile ? <section className="rp-stack"><h2>Your starting point comes first</h2><p>Meet Ravi for your baseline assessment. Your profile, comparisons and insights will appear here once your results are recorded.</p><Link className="rp-secondary" to={messagesPath} state={messageState}>Plan my first assessment <ArrowRight size={16} /></Link></section> : <>
      {view === 'overview' && <>
        <section className="rp-performance-summary" aria-label="Your performance score">
          <button type="button" className="rp-source-ring-button" onClick={() => setSelected('score')} aria-label={`Your performance score ${profile.composite} of 100. How is this calculated?`}><ScoreRing score={profile.composite} tier={profile.tier} size={88} stroke={7} animate={false} label="PROFILE" /></button>
          <div><TierBadge tier={profile.tier} /><p><strong>{signed(profile.change)} points</strong> since {dateLabel(profile.baselineDate)}</p><button type="button" className="rp-link" onClick={() => setSelected('score')}>How your score works <ArrowRight size={14} /></button></div>
        </section>
        <section className="rp-stack rp-performance-section">
          <div className="rp-compact-heading"><h2>What this means for you</h2><Method title="How your insight is determined" text="Your assessment comparisons, current goal and coach instructions inform this summary. A change describes what was recorded; it does not prove its cause or predict your next result." /></div>
          <InsightCard insight={{ type: 'improvement', title: profile.focus, body: profile.why, priority: profile.action }} />
          <button className="rp-link" type="button" onClick={() => setSelected('reasoning')}>See the data & reasoning <ArrowRight size={16} /></button>
        </section>
        <section className="rp-stack rp-performance-section">
          <div className="rp-compact-heading"><h2>Your assessment changes</h2><span className="rp-muted text-xs">Since {dateLabel(profile.baselineDate)}</span></div>
          <ul className="rp-performance-evidence">{profile.evidence.map(({ metric, current, before }) => <li key={metric.id}>
            <Link to={`/experience/evidence?metric=${encodeURIComponent(metric.id)}`} state={messageState}><span>{metric.label}<small>{before ? `${displayNumber(before.value)} → ` : ''}{displayNumber(current.value)} {metric.unit}</small></span><ArrowRight size={16} /></Link>
            <Method title={`${metric.label}: how it is measured`} text={metric.protocol} />
          </li>)}</ul>
        </section>
        <div className="rp-performance-highlights"><div><small>Your strongest dimension</small><strong>{profile.strongest.label}</strong><span>{profile.strongest.score}/100</span></div><div><small>Next coach checkpoint</small><strong>{dateLabel(member.nextCheckpoint)}</strong><Link to="/experience/guidance" className="rp-link">Review the plan <ArrowRight size={14} /></Link></div></div>
        <button type="button" className="rp-secondary" onClick={() => changeView('dimensions')}>Explore your radar & dimensions <ArrowRight size={16} /></button>
        {athleticAgeVisible(member) && <section className="rp-stack"><div className="rp-compact-heading"><h2>Athletic age</h2><Method title="About athletic age" text="An athletic-age estimate needs a documented conversion from repeatable assessment results. Your chronological age alone cannot establish it." /></div><p>Not assessed yet · Age {profile.age}</p></section>}
        <Link className="rp-link" to={messagesPath} state={messageState}>Discuss these results with Ravi <ArrowRight size={16} /></Link>
      </>}
      {view === 'dimensions' && <section className="rp-stack rp-performance-section">
        <div className="rp-compact-heading"><h2>Your performance radar</h2><Method title="Reading your eight-dimension radar" text="Eight dimensions share a 0-100 profile scale. Red is your latest checkpoint; grey is your starting point. Further from the centre means more profile points, not a medical classification. The three habit and training-context dimensions appear below the radar." /></div>
        <p className="rp-muted text-sm">{dateLabel(profile.baselineDate)} → {dateLabel(profile.date)} · Select a dimension below to explore.</p>
        <RadarChartWidget data={profile.radarData} scaleMax={100} />
        <div className="rp-compact-heading"><h2>Explore all 11 dimensions</h2><span className="rp-muted text-xs">Change in points</span></div>
        <div className="rp-dimension-list">{profile.dimensions.map(item => <article key={item.id}><button className="rp-dimension-open" type="button" onClick={() => setSelected(item.id)}><span><strong>{item.label}</strong><small>{item.meaning}</small></span><span><strong>{item.score}<small>/100</small></strong><small>{signed(item.change)} pts</small></span><ArrowRight size={17} /></button></article>)}</div>
      </section>}
      {view === 'history' && <section className="rp-stack rp-performance-section">
        <div className="rp-compact-heading"><h2>Your score over time</h2><Method title="How to read your score history" text="Each point is an assessment checkpoint, not a daily reading. Both checkpoints use the same eight-dimension profile scale. Look at individual measurements and test conditions alongside the overall change." /></div>
        <p className="rp-muted text-sm">{signed(profile.change)} points across {profile.history.length} checkpoints</p>
        <div className="rp-source-history-chart" role="img" aria-label={`Your score increased from ${profile.previous} on ${dateLabel(profile.baselineDate)} to ${profile.composite} on ${dateLabel(profile.date)}. Checkpoints are listed below.`}><ResponsiveContainer width="100%" height="100%"><AreaChart data={profile.history} margin={{ top: 8, right: 12, left: -20, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" stroke="#383838" /><XAxis dataKey="date" tickFormatter={dateLabel} tick={{ fontSize: 12, fill: '#a0a0a0' }} /><YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#a0a0a0' }} /><Tooltip labelFormatter={dateLabel} /><Area dataKey="composite" name="Profile score" type="linear" stroke="#e63946" fill="#e63946" fillOpacity={0.12} isAnimationActive={false} /></AreaChart></ResponsiveContainer></div>
        <ul className="rp-product-history">{profile.history.map((point, index) => <li key={point.date}><button className="rp-history-open" type="button" onClick={() => setSelected(point.date)}><span><time dateTime={point.date}>{dateLabel(point.date)}</time><small>{index === 0 ? 'Starting point' : 'Latest assessment'}</small></span><strong>{point.composite}/100</strong><ArrowRight size={16} /></button></li>)}</ul>
        <Link className="rp-secondary" to="/experience/progress/trends">Compare your training trends <ArrowRight size={16} /></Link>
      </section>}
    </>}
    <DetailSheet open={selected !== null} onClose={() => setSelected(null)} title={dimension?.label || (historyPoint ? `Assessment · ${dateLabel(historyPoint.date)}` : selected === 'score' ? 'How your score works' : 'Your data & reasoning')}>
      {profile && <div className="rp-stack">
        {dimension && <><p className="rp-performance-detail-value">{dimension.score}<small>/100 · {signed(dimension.change)} pts</small></p><p>{dimension.meaning}</p><h3>What is compared?</h3><p>{dimension.previous} → {dimension.score} points · {dateLabel(profile.baselineDate)} to {dateLabel(profile.date)}</p><h3>How it is assessed</h3><p>{dimension.method}</p><p>Profile points summarize this dimension; they are not the raw measurement or a clinical cut-off.</p><Link className="rp-link" state={messageState} to={dimension.id === 'mobility' ? '/experience/physio' : dimension.id === 'body' ? '/experience/evidence?group=body&detail=overview' : '/experience/assessment'}>Open related assessment <ArrowRight size={16} /></Link></>}
        {selected === 'score' && <><p>{scoreMethod}</p><p>Your eight dimensions total {profile.dimensions.filter(item => item.axis).reduce((sum, item) => sum + item.score, 0)} points. Divide by eight and round to get <strong>{profile.composite}/100</strong>.</p><p>Profile bands: Bronze below 50, Silver 50–64, Gold 65–79, Elite 80–100. These organize your profile; they are not published population norms.</p><p>Previous checkpoint {profile.previous}/100 → latest {profile.composite}/100: {signed(profile.change)} points.</p></>}
        {historyPoint && <><p><strong>{historyPoint.composite}/100</strong> · {dateLabel(historyPoint.date)}</p><p>{historyPoint.date === profile.baselineDate ? 'Your starting profile sets the comparison point for this block.' : 'Your latest profile brings together the eight assessment dimensions shown in Radar & explore.'}</p><button type="button" className="rp-secondary" onClick={() => changeView('dimensions')}>Explore the dimensions <ArrowRight size={16} /></button></>}
        {selected === 'reasoning' && <><h3>Your goal</h3><p>{member.goal}</p><h3>What changed?</h3>{profile.evidence.map(({ metric, before, current }) => <div key={metric.id}><h3>{metric.label}</h3><p>{before ? `${displayNumber(before.value)} → ` : ''}{displayNumber(current.value)} {metric.unit}</p><p>{metric.interpretation}</p><p className="rp-muted">{metric.protocol}</p></div>)}<h3>Why this next step?</h3><p>{profile.why}</p><p>{profile.action}</p><h3>Ravi’s current guidance</h3><p>{member.program.coachNote}</p></>}
        <Link className="rp-link" to="/experience/progress/studies" state={messageState} onClick={() => setSelected(null)}>Studies & methods <ArrowRight size={16} /></Link>
        <Link className="rp-secondary" to={messagesPath} state={messageState} onClick={() => setSelected(null)}>Ask Ravi about this <ArrowRight size={16} /></Link>
      </div>}
    </DetailSheet>
  </div>
}
