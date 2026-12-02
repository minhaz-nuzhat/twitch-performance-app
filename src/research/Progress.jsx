import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useResearch } from './ResearchContext'

const control = { minHeight: 44, fontSize: '1rem' }
const dateOnly = value => typeof value === 'string' ? value.slice(0, 10) : ''
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value
const pastDate = (value, today) => validDate(dateOnly(value)) && dateOnly(value) <= today
const number = value => Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : 'Not recorded'

function metricProgress(metric, today) {
  if (!pastDate(metric.baselineDate, today) || !pastDate(metric.date, today) || metric.date < metric.baselineDate) return null
  if (![metric.baseline, metric.current, metric.target].every(Number.isFinite)) return null
  const distance = metric.target - metric.baseline
  if (!distance || (metric.higherIsBetter ? distance < 0 : distance > 0)) return null
  return Math.round(Math.max(0, Math.min(1, (metric.current - metric.baseline) / distance)) * 100)
}

function PhotoCheckIn({ member, dispatch, today }) {
  const [fictional, setFictional] = useState(false)
  const [draft, setDraft] = useState(null)
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const reader = useRef(null)
  const input = useRef(null)
  useEffect(() => () => reader.current?.abort(), [])

  function chooseFile(event) {
    reader.current?.abort()
    setDraft(null)
    setError('')
    setStatus('')
    const file = event.target.files?.[0]
    if (!file) return
    if (!fictional || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 1024 * 1024 || file.size === 0) {
      setError('Choose a fictional PNG, JPEG or WebP image up to 1 MB. Do not select real health photos.')
      event.target.value = ''
      return
    }
    const next = new FileReader()
    reader.current = next
    next.onload = () => setDraft(typeof next.result === 'string' ? next.result : null)
    next.onerror = () => setError('The image could not be read. Please choose another fictional image.')
    next.readAsDataURL(file)
  }

  function save(event) {
    event.preventDefault()
    if (!draft || !fictional) return
    setError('')
    setStatus('')
    try {
      dispatch({
        type: 'ADD_PHOTO',
        memberId: member.id,
        photo: {
          id: globalThis.crypto?.randomUUID?.() || `photo-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          dataUrl: draft,
          caption: caption.trim() || 'Fictional milestone image',
          at: today,
        },
      })
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The milestone could not be saved. Please try again.')
      return
    }
    setDraft(null)
    setCaption('')
    if (input.current) input.current.value = ''
    setStatus('Fictional milestone saved. No image was automatically uploaded to a server.')
  }

  return (
    <div className="rp-stack">
      <p className="rp-notice" id="photo-warning">Fictional images only. Do not use real body, medical or health photos. Selecting an image only previews it; Save adds it to this prototype’s member state, without an automatic server upload. Images are not analyzed or used as measurements.</p>
      <label className="rp-row" style={control}>
        <input type="checkbox" checked={fictional} onChange={event => {
          setFictional(event.target.checked)
          if (!event.target.checked) {
            reader.current?.abort()
            setDraft(null)
            if (input.current) input.current.value = ''
          }
        }} />
        I will use a fictional image, not a real health photo.
      </label>
      <form className="rp-stack" onSubmit={save}>
        <label className="rp-field" htmlFor="milestone-image">Fictional milestone image (PNG, JPEG or WebP, maximum 1 MB)</label>
        <input ref={input} id="milestone-image" type="file" accept="image/png,image/jpeg,image/webp" disabled={!fictional} onChange={chooseFile} aria-describedby="photo-warning photo-error" style={control} />
        {draft && <img src={draft} alt="Preview of your fictional milestone" className="max-h-64 max-w-full rounded-xl object-contain" />}
        <label className="rp-field" htmlFor="milestone-caption">Caption (optional; no sensitive information)</label>
        <input id="milestone-caption" className="rp-input" value={caption} maxLength={240} onChange={event => setCaption(event.target.value)} style={control} />
        <p id="photo-error" className="rp-error" role="alert">{error}</p>
        <button className="rp-button" style={control} disabled={!fictional || !draft} type="submit">Save fictional milestone</button>
      </form>
      <p role="status">{status}</p>
      {(member.photos || []).map(photo => (
        <figure className="rp-card rp-stack" key={photo.id}>
          <img src={photo.dataUrl} alt={photo.caption || 'Fictional milestone image'} className="max-h-64 max-w-full rounded-xl object-contain" />
          <figcaption>{photo.caption || 'Fictional milestone'} · {pastDate(photo.at, today) ? dateOnly(photo.at) : 'Date unavailable'}</figcaption>
          <button type="button" className="rp-secondary" style={control} aria-label={`Remove ${photo.caption || 'fictional milestone image'}`} onClick={() => {
            setError('')
            setStatus('')
            try {
              dispatch({ type: 'REMOVE_PHOTO', memberId: member.id, photoId: photo.id })
              setStatus('Fictional milestone removed.')
            } catch (error) {
              setError(error instanceof Error ? error.message : 'The milestone could not be removed. Please try again.')
            }
          }}>Remove image</button>
        </figure>
      ))}
    </div>
  )
}

export default function Progress() {
  const { member, dispatch, today: suppliedToday } = useResearch()
  const [actionError, setActionError] = useState(null)
  const today = suppliedToday instanceof Date ? suppliedToday.toISOString().slice(0, 10) : dateOnly(suppliedToday)
  if (!member) return <div className="rp-page"><h1>Member progress</h1><p className="rp-empty">Choose a member to see their progress.</p></div>
  const preferences = member.preferences || {}
  const advanced = preferences.insightMode === 'advanced'
  const hasBaseline = member.hasBaseline !== false
  const recordedEvidence = (member.evidence || []).filter(metric => metric.recorded !== false)
  const awaitingEvidence = (member.evidence || []).filter(metric => metric.recorded === false)
  const completed = Number.isFinite(member.completedSessions) ? Math.max(0, member.completedSessions) : 0
  const planned = Number.isFinite(member.plannedSessions) ? Math.max(0, member.plannedSessions) : 0
  const attendance = planned > 0 ? Math.min(100, Math.round(completed / planned * 100)) : null
  function runAction(type, payload = {}) {
    setActionError(null)
    try {
      dispatch({ type, memberId: member.id, ...payload })
    } catch (error) {
      setActionError({ memberId: member.id, message: error instanceof Error ? error.message : 'This change could not be saved. Please try again.' })
    }
  }
  const setPreference = patch => runAction('SET_PREFERENCES', { patch })

  return (
    <div className="rp-page rp-stack" style={{ fontSize: '1rem', lineHeight: 1.6 }}>
      {actionError?.memberId === member.id && <p className="rp-error" role="alert">{actionError.message}</p>}
      <header className="rp-stack">
        <p className="rp-eyebrow">YOUR PROGRESS · {member.name}</p>
        <h1 className="text-3xl font-semibold">Small steps. Visible progress.</h1>
        <p className="rp-muted">Your goal, training consistency and individual evidence—not a single score.</p>
        <nav className="rp-row flex-wrap" aria-label="Progress navigation">
          <Link className="rp-button" style={control} to="/experience/training">Go to workout</Link>
          <Link className="rp-secondary" style={control} to="/experience/evidence">Explore the evidence</Link>
          <Link className="rp-secondary" style={control} to="/experience/coach">Message your coach</Link>
        </nav>
      </header>

      <section className="rp-card rp-stack" aria-labelledby="progress-goal">
        <p className="rp-eyebrow">WHAT MATTERS TO YOU</p>
        <h2 id="progress-goal" className="text-xl font-semibold">{member.goal || 'Your goal is taking shape'}</h2>
        <p>{member.goalWhy || 'Discuss what matters most to you with your coach.'}</p>
        {member.hasPlan !== false && member.program && <div>
          <h3 className="font-semibold">{member.program.name || 'Your program'}</h3>
          <p>{member.program.phase}{Number.isFinite(member.program.week) && Number.isFinite(member.program.totalWeeks) ? ` · Week ${member.program.week} of ${member.program.totalWeeks}` : ''}</p>
          <p className="rp-muted">{member.program.why || 'Your coach will explain how this program supports your goal.'}</p>
        </div>}
        {member.hasPlan === false && <p className="rp-notice">Your training plan is awaiting your coach. Message them to discuss the next step.</p>}
        <p>Next checkpoint: {validDate(member.nextCheckpoint) ? member.nextCheckpoint : 'To be agreed with your coach'} <span className="rp-muted">(planned, not an assessment result)</span></p>
      </section>

      <section className="rp-card rp-stack" aria-labelledby="consistency-title">
        <h2 id="consistency-title" className="text-xl font-semibold">Training consistency</h2>
        <p><strong>{completed}</strong> sessions attended/recorded / <strong>{planned}</strong> planned sessions in this four-week block</p>
        {attendance !== null ? <><progress className="rp-progress w-full" max="100" value={attendance} aria-label="Sessions attended or recorded relative to planned sessions" /><p className="rp-muted">{attendance}% attendance against planned sessions (calculated from session counts; capped at 100%). A finished session counts once when at least one set is marked done. Partial attendance does not mean the full prescription was completed. This is not a health or fitness score.</p></> : <p className="rp-muted">Your coach has not set a session plan yet.</p>}
        {member.workout?.status === 'completed' && pastDate(member.workout.finishedAt, today) && <p>Latest session saved: {dateOnly(member.workout.finishedAt)}. Check the workout log for which sets were done.</p>}
      </section>

      <section className="rp-stack" aria-labelledby="individual-evidence">
        <div className="rp-row flex-wrap">
          <h2 id="individual-evidence" className="text-xl font-semibold">Evidence, one measure at a time</h2>
          <label className="rp-field" htmlFor="progress-insight-mode">Detail level</label>
          <select id="progress-insight-mode" className="rp-input" style={control} value={advanced ? 'advanced' : 'guided'} onChange={event => setPreference({ insightMode: event.target.value })}>
            <option value="guided">Guided — meaning and next step</option>
            <option value="advanced">Advanced — protocol and data</option>
          </select>
        </div>
        {!hasBaseline ? <div className="rp-card rp-notice"><h3 className="font-semibold">Baseline assessment awaiting your coach</h3><p>Your measurements are not ready yet. Your coach will record and review your baseline before results appear here.</p><Link className="rp-secondary" style={control} to="/experience/coach">Ask about your assessment</Link></div> :
          !recordedEvidence.length ? <p className="rp-card rp-empty">No evidence recorded yet. Your coach can help plan the first measurement.</p> :
            <div className="rp-grid">{recordedEvidence.map(metric => {
              const percent = metricProgress(metric, today)
              return <article className="rp-card rp-stack" key={metric.id}>
                <div><span className="rp-pill">{metric.source === 'Measured' ? 'Measured' : metric.source === 'Self-reported' ? 'Self-reported' : 'Source not recorded'}</span><h3 className="text-lg font-semibold">{metric.label}</h3></div>
                <dl className="rp-stack">
                  <div><dt className="rp-muted">Baseline</dt><dd>{pastDate(metric.baselineDate, today) ? `${number(metric.baseline)} ${metric.unit || ''} · ${dateOnly(metric.baselineDate)}` : 'Awaiting a dated baseline'}</dd></div>
                  <div><dt className="rp-muted">Current</dt><dd>{pastDate(metric.date, today) ? `${number(metric.current)} ${metric.unit || ''} · ${dateOnly(metric.date)}` : 'Awaiting a dated measurement'}</dd></div>
                  <div><dt className="rp-muted">Target · planned</dt><dd>{number(metric.target)} {metric.unit}</dd></div>
                </dl>
                {percent !== null ? <><progress className="rp-progress w-full" max="100" value={percent} aria-label={`${metric.label}: ${percent}% of baseline-to-target distance`} /><p className="rp-muted">{percent}% of baseline-to-target distance · calculated, bounded 0–100%. {metric.higherIsBetter ? 'Higher' : 'Lower'} values are the intended direction.</p>{metric.current === metric.baseline && <p className="rp-muted">The latest result matches the baseline. A first assessment establishes a starting point, not evidence of improvement.</p>}</> : <p className="rp-muted">{Number.isFinite(metric.baseline) && metric.target === metric.baseline ? 'The target equals the baseline, so there is no baseline-to-target distance to calculate. Compare recorded values and discuss the next target with your coach.' : 'Progress calculation awaits valid dated values and a directional target.'}</p>}
                <p><strong>Meaning:</strong> {metric.interpretation || 'Ask your coach how to interpret this measure.'}</p>
                <p><strong>Next step:</strong> {metric.coachAction || 'Review this measure with your coach.'}</p>
                {advanced && <p><strong>Protocol:</strong> {metric.protocol || 'Not recorded. Compare results cautiously.'}</p>}
                <Link className="rp-secondary" style={control} to={`/experience/evidence?metric=${encodeURIComponent(metric.id)}`}>View {metric.label} evidence</Link>
              </article>
            })}</div>}
        {hasBaseline && awaitingEvidence.length > 0 && <div className="rp-card rp-stack">
          <h3 className="font-semibold">Still awaiting assessment</h3>
          <ul>{awaitingEvidence.map(metric => <li key={metric.id}>{metric.label} · Awaiting assessment</li>)}</ul>
          <p className="rp-muted">Your coach has not recorded these measures yet. Sample values are not results and are not displayed.</p>
        </div>}
        <p className="rp-muted">Different measures answer different questions. They are not averaged. A change does not prove that training caused it, and these measures do not diagnose injury or determine an “athletic age.”</p>
      </section>

      <section className="rp-card rp-stack" aria-labelledby="coach-review-title">
        <h2 id="coach-review-title" className="text-xl font-semibold">Coach review</h2>
        {member.coachReview?.note && pastDate(member.coachReview.at, today) ? <><p>{member.coachReview.note}</p><p className="rp-muted">Coach note · {dateOnly(member.coachReview.at)}</p></> : <p className="rp-muted">No dated coach review yet.</p>}
        <p role="status">{member.reviewRequested ? 'Review requested. Your coach has not necessarily reviewed or acknowledged it yet.' : 'Want help making sense of your progress? Request a coach review.'}</p>
        <button className="rp-button" style={control} type="button" disabled={Boolean(member.reviewRequested)} onClick={() => runAction('REQUEST_REVIEW')}>{member.reviewRequested ? 'Review requested' : 'Request a review'}</button>
      </section>

      <section className="rp-card rp-stack" aria-labelledby="milestones-title">
        <h2 id="milestones-title" className="text-xl font-semibold">Milestones beyond measurements</h2>
        <p className="rp-muted">Text milestones are always available. Images are entirely optional.</p>
        {(member.milestones || []).length ? <ul className="rp-stack">{member.milestones.map(milestone => <li key={milestone.id}><strong>{milestone.complete ? 'Complete' : 'In progress'} · {milestone.title}</strong><p>{milestone.detail}</p></li>)}</ul> : <p className="rp-empty">Your coach can help you choose a meaningful text milestone.</p>}
        <label className="rp-row" style={control}><input type="checkbox" checked={Boolean(preferences.photoCheckIns)} onChange={event => setPreference({ photoCheckIns: event.target.checked })} />Enable optional fictional image check-ins</label>
        {preferences.photoCheckIns && <PhotoCheckIn key={member.id} member={member} dispatch={dispatch} today={today} />}
      </section>

      <section className="rp-card rp-stack" aria-labelledby="research-choice-title">
        <h2 id="research-choice-title" className="text-xl font-semibold">Your research choice</h2>
        <p className="rp-muted">Optional research participation is separate from your training and image preference. This preference does not itself send your data anywhere.</p>
        <label className="rp-row" style={control}><input type="checkbox" checked={Boolean(preferences.researchConsent)} onChange={event => setPreference({ researchConsent: event.target.checked })} />Allow optional research participation</label>
        <p className="rp-muted">You can change this choice at any time. Ask your coach about the research purpose, data use and withdrawal before opting in.</p>
      </section>
    </div>
  )
}
