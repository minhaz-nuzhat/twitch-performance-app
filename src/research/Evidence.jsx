import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useResearch } from './ResearchContext'

const control = { minHeight: 44, fontSize: '1rem' }
const dateOnly = value => typeof value === 'string' ? value.slice(0, 10) : ''
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value
const pastDate = (value, today) => validDate(dateOnly(value)) && dateOnly(value) <= today
const number = value => Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : 'Not recorded'

function MetricEvidence({ metric, member, today, advanced }) {
  const baselineReady = Number.isFinite(metric.baseline) && pastDate(metric.baselineDate, today)
  const currentReady = Number.isFinite(metric.current) && pastDate(metric.date, today)
  const chronological = baselineReady && currentReady && dateOnly(metric.date) >= dateOnly(metric.baselineDate)
  const distance = metric.target - metric.baseline
  const directional = Number.isFinite(metric.target) && distance !== 0 && (metric.higherIsBetter ? distance > 0 : distance < 0)
  const percent = chronological && directional ? Math.round(Math.max(0, Math.min(1, (metric.current - metric.baseline) / distance)) * 100) : null
  const change = chronological ? metric.current - metric.baseline : null
  const history = (member.assessmentHistory || []).filter(entry => entry.evidenceId === metric.id && Number.isFinite(entry.value) && pastDate(entry.date, today)).slice().sort((a, b) => a.date.localeCompare(b.date))

  return (
    <article className="rp-card rp-stack" aria-labelledby={`metric-${metric.id}`}>
      <header>
        <p className="rp-eyebrow">INDIVIDUAL EVIDENCE</p>
        <h2 id={`metric-${metric.id}`} className="text-2xl font-semibold">{metric.label}</h2>
        <span className="rp-pill">{metric.source === 'Measured' ? 'Measured' : metric.source === 'Self-reported' ? 'Self-reported' : 'Source not recorded'}</span>
        <p className="rp-muted">{metric.source === 'Measured' ? 'A recorded measurement—not a diagnosis.' : metric.source === 'Self-reported' ? 'Reported by the member; not an independently measured result.' : 'Ask your coach to confirm how this result was obtained.'}</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="text-left pb-3 font-semibold">{metric.label}: baseline, latest result and planned target</caption>
          <thead><tr><th scope="col" className="p-3">Point</th><th scope="col" className="p-3">Value</th><th scope="col" className="p-3">Measurement date</th></tr></thead>
          <tbody>
            <tr><th scope="row" className="p-3">Baseline</th><td className="p-3">{baselineReady ? `${number(metric.baseline)} ${metric.unit || ''}` : 'Awaiting valid measurement'}</td><td className="p-3">{baselineReady ? dateOnly(metric.baselineDate) : 'Not available'}</td></tr>
            <tr><th scope="row" className="p-3">Current</th><td className="p-3">{currentReady ? `${number(metric.current)} ${metric.unit || ''}` : 'Awaiting valid measurement'}</td><td className="p-3">{currentReady ? dateOnly(metric.date) : 'Not available'}</td></tr>
            <tr><th scope="row" className="p-3">Target</th><td className="p-3">{number(metric.target)} {metric.unit}</td><td className="p-3">Planned—not a measured result</td></tr>
          </tbody>
        </table>
      </div>

      <section className="rp-stack" aria-label={`${metric.label} calculated progress`}>
        <h3 className="font-semibold">Distance toward this target</h3>
        {percent !== null ? <>
          <progress className="rp-progress w-full" max="100" value={percent} aria-label={`${metric.label}: ${percent}% of baseline-to-target distance`} />
          <p><strong>{percent}%</strong> of baseline-to-target distance <span className="rp-pill">Calculated indicator</span></p>
          <p className="rp-muted">Normalized from this measure’s baseline to its target, bounded to 0–100%. {metric.higherIsBetter ? 'Higher' : 'Lower'} is the intended direction. A value of 0% may include movement away from baseline; 100% may include movement beyond target.</p>
        </> : <p className="rp-notice">{Number.isFinite(metric.baseline) && metric.target === metric.baseline ? 'The target equals the baseline. There is no baseline-to-target distance, so a percentage would be undefined—not automatically 100%. Compare the recorded values and discuss the next target with your coach.' : 'Progress cannot yet be calculated. A dated baseline, current result and a distinct target in the intended direction are required.'}</p>}
        {change !== null && <p>Recorded change: <strong>{change > 0 ? '+' : ''}{number(change)} {metric.unit}</strong> from baseline. {change === 0 ? 'The latest result matches the baseline. A first assessment establishes a starting point; repeat measurements are needed to assess change.' : (metric.higherIsBetter ? change > 0 : change < 0) ? 'Movement in the intended direction.' : 'Movement opposite the intended direction.'}</p>}
        {advanced && <p className="rp-muted">Calculation: (current − baseline) ÷ (target − baseline) × 100, clamped to 0–100. Each metric stands alone; no composite score is produced.</p>}
      </section>

      <section className="rp-stack" aria-label={`${metric.label} meaning and action`}>
        <h3 className="font-semibold">What this means for you</h3>
        <p>{metric.interpretation || 'There is no interpretation recorded yet. Ask your coach what this measure can and cannot tell you.'}</p>
        <h3 className="font-semibold">Your next step</h3>
        <p>{metric.coachAction || 'Discuss this result with your coach before changing your plan.'}</p>
        <Link className="rp-secondary" style={control} to="/experience/coach">Discuss with your coach</Link>
      </section>

      {advanced ? <>
        <section className="rp-stack" aria-label={`${metric.label} measurement protocol`}>
          <h3 className="font-semibold">Measurement protocol</h3>
          <p>{metric.protocol || 'Protocol not recorded. Ask your coach to document the method before comparing results.'}</p>
          <p className="rp-muted">Compare like-for-like methods and conditions. Day-to-day variation, technique and reporting can affect results. These observations alone cannot establish cause and effect.</p>
        </section>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <caption className="text-left pb-3 font-semibold">Dated assessment history · {metric.label}</caption>
            <thead><tr><th scope="col" className="p-3">Date</th><th scope="col" className="p-3">Value</th><th scope="col" className="p-3">Note</th></tr></thead>
            <tbody>{history.length ? history.map(entry => <tr key={entry.id}><td className="p-3">{dateOnly(entry.date)}</td><td className="p-3">{number(entry.value)} {entry.unit}</td><td className="p-3">{entry.note || 'No note recorded'}</td></tr>) : <tr><td colSpan={3} className="p-3 rp-muted">No additional dated assessments recorded. Baseline and current values are shown above.</td></tr>}</tbody>
          </table>
        </div>
      </> : <p className="rp-muted">Switch to Advanced for the recorded protocol, calculation method and assessment history. The underlying evidence is the same in both views.</p>}
    </article>
  )
}

export default function Evidence() {
  const { member, dispatch, today: suppliedToday } = useResearch()
  const [searchParams] = useSearchParams()
  const [actionError, setActionError] = useState(null)
  const today = suppliedToday instanceof Date ? suppliedToday.toISOString().slice(0, 10) : dateOnly(suppliedToday)
  if (!member) return <div className="rp-page"><h1>Your evidence</h1><p className="rp-empty">Choose a member to see their evidence.</p></div>
  const advanced = member.preferences?.insightMode === 'advanced'
  const evidence = (member.evidence || []).filter(metric => metric.recorded !== false)
  const awaitingEvidence = (member.evidence || []).filter(metric => metric.recorded === false)
  const requested = searchParams.get('metric')
  const selected = evidence.find(metric => metric.id === requested)
  const selectedAwaiting = awaitingEvidence.find(metric => metric.id === requested)
  const visible = selected ? [selected] : evidence
  const awaiting = member.hasBaseline === false
  function setInsightMode(insightMode) {
    setActionError(null)
    try {
      dispatch({ type: 'SET_PREFERENCES', memberId: member.id, patch: { insightMode } })
    } catch (error) {
      setActionError({ memberId: member.id, message: error instanceof Error ? error.message : 'The evidence view could not be saved. Please try again.' })
    }
  }

  return (
    <div className="rp-page rp-stack" style={{ fontSize: '1rem', lineHeight: 1.6 }}>
      {actionError?.memberId === member.id && <p className="rp-error" role="alert">{actionError.message}</p>}
      <header className="rp-stack">
        <p className="rp-eyebrow">THE SCIENCE BEHIND YOUR PLAN</p>
        <h1 className="text-3xl font-semibold">Understand your evidence</h1>
        <p className="rp-muted">See what was recorded, what it may mean and what to discuss next. Targets are plans, not promises.</p>
        <nav className="rp-row flex-wrap" aria-label="Evidence navigation">
          <Link className="rp-secondary" style={control} to="/experience/progress">Back to progress</Link>
          <Link className="rp-button" style={control} to="/experience/training">Go to workout</Link>
          <Link className="rp-secondary" style={control} to="/experience/coach">Message your coach</Link>
        </nav>
      </header>
      <section className="rp-card rp-stack" aria-labelledby="evidence-mode-title">
        <h2 id="evidence-mode-title" className="text-xl font-semibold">Choose your level of detail</h2>
        <label htmlFor="evidence-insight-mode">Evidence view (saved for this member)</label>
        <select id="evidence-insight-mode" className="rp-input" style={control} value={advanced ? 'advanced' : 'guided'} onChange={event => setInsightMode(event.target.value)}>
          <option value="guided">Guided — meaning and next step</option>
          <option value="advanced">Advanced — protocol and data</option>
        </select>
        <p className="rp-muted">Measured = recorded measurement. Self-reported = member account. Calculated = arithmetic using recorded values, not an additional measurement.</p>
      </section>

      {awaiting ? <section className="rp-card rp-stack" aria-labelledby="awaiting-baseline">
        <h2 id="awaiting-baseline" className="text-xl font-semibold">Assessment awaiting your coach</h2>
        <p>Your baseline has not been completed. No measurement results or progress calculations are shown until it is ready.</p>
        <p className="rp-muted">Your coach can explain the assessment method and agree a useful target with you.</p>
        <Link className="rp-secondary" style={control} to="/experience/coach">Ask about your baseline</Link>
      </section> : <>
        {requested && !selected && <p className="rp-notice" role="status">{selectedAwaiting ? `${selectedAwaiting.label} is awaiting assessment. No result has been recorded. Showing available evidence instead.` : 'That measure is not available for this member. Showing available evidence instead.'}</p>}
        {evidence.length > 0 && <nav className="rp-row flex-wrap" aria-label="Choose a measure">
          <Link className="rp-secondary" style={control} to="/experience/evidence" aria-current={!selected ? 'page' : undefined}>All measures</Link>
          {evidence.map(metric => <Link className="rp-secondary" style={control} key={metric.id} to={`/experience/evidence?metric=${encodeURIComponent(metric.id)}`} aria-current={selected?.id === metric.id ? 'page' : undefined}>{metric.label}</Link>)}
        </nav>}
        {visible.length ? visible.map(metric => <MetricEvidence key={metric.id} metric={metric} member={member} today={today} advanced={advanced} />) : <p className="rp-card rp-empty">No evidence recorded yet. Your coach can help choose an assessment relevant to your goal.</p>}
        {awaitingEvidence.length > 0 && <section className="rp-card rp-stack" aria-labelledby="remaining-assessments">
          <h2 id="remaining-assessments" className="text-xl font-semibold">Still awaiting assessment</h2>
          <ul>{awaitingEvidence.map(metric => <li key={metric.id}>{metric.label} · Awaiting assessment</li>)}</ul>
          <p className="rp-muted">Only recorded measures appear as evidence. Unrecorded sample values, interpretations and history are not shown.</p>
        </section>}
      </>}

      <aside className="rp-card rp-stack" aria-labelledby="evidence-limits">
        <h2 id="evidence-limits" className="text-xl font-semibold">Useful evidence, honest limits</h2>
        <p>Progress is individual and may not be linear. A change in one measure does not establish an overall fitness improvement or prove that a program caused the change.</p>
        <p className="rp-muted">This page does not predict injury, diagnose a condition or estimate an “athletic age.” Review unexpected changes with your coach; discuss health concerns with a qualified clinician.</p>
      </aside>
    </div>
  )
}
