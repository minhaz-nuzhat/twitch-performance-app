import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Database, Info } from 'lucide-react'
import { useResearch } from './ResearchContext'
import MethodInfo from './MethodInfo'
import MeasurementResult from './MeasurementResult'
import { DetailSheet, ProgressRing } from './Visuals'
import { dataSciencePath } from './navigation'

const control = { minHeight: 44, fontSize: '1rem' }
const dateOnly = value => typeof value === 'string' ? value.slice(0, 10) : ''
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value
const pastDate = (value, today) => validDate(dateOnly(value)) && dateOnly(value) <= today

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
  const [params, setParams] = useSearchParams()
  const [photoOpen, setPhotoOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const view = ['overview', 'trends', 'milestones'].includes(params.get('view')) ? params.get('view') : 'overview'
  const today = suppliedToday instanceof Date ? suppliedToday.toISOString().slice(0, 10) : dateOnly(suppliedToday)
  if (!member) return <div className="rp-page"><h1>Member progress</h1><p className="rp-empty">Choose a member to see their progress.</p></div>
  const preferences = member.preferences || {}
  const hasBaseline = member.hasBaseline !== false
  const recordedEvidence = (member.evidence || []).filter(metric => metric.recorded !== false)
  const selectedMetric = recordedEvidence.find(metric => metric.id === params.get('metric')) || recordedEvidence[0]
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
    <div className="rp-page rp-stack rp-task-page rp-progress-page">
      {actionError?.memberId === member.id && <p className="rp-error" role="alert">{actionError.message}</p>}
      <header><h1>Progress</h1></header>
      <nav className="rp-resource-row rp-progress-resources" aria-label="Progress resources"><Link className="rp-menu-row justify-between" to={dataSciencePath}><span className="rp-row"><Database size={18} aria-hidden="true" /><strong>Data & science</strong></span><ArrowRight size={18} aria-hidden="true" /></Link></nav>
      <nav className="rp-choice-row" aria-label="Progress views">{[['overview', 'Overview'], ['trends', 'Trends'], ['milestones', 'Milestones']].map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setParams({ view: id })}>{label}</button>)}</nav>

      {view === 'overview' && <section className="rp-card rp-stack" aria-labelledby="progress-goal">
        <div className="rp-compact-heading"><h2 id="progress-goal">{member.goal || 'Your goal is taking shape'}</h2><button className="rp-icon-button" type="button" aria-label="Why this goal and plan" onClick={() => setDetail('goal')}><Info size={18} aria-hidden="true" /></button></div>
        {member.hasPlan === false && <p className="rp-notice">Your training plan is awaiting your coach. Message them to discuss the next step.</p>}
        <p className="rp-muted text-sm">Next checkpoint · {validDate(member.nextCheckpoint) ? member.nextCheckpoint : 'To be agreed'} · planned</p>
      </section>}

      {view === 'overview' && <section className="rp-card rp-stack" aria-labelledby="consistency-title">
        <div className="rp-compact-heading"><h2 id="consistency-title" className="text-xl font-semibold">Training consistency</h2><MethodInfo id="attendance" /></div>
        <div className="rp-visual-stat"><ProgressRing value={completed} max={planned} size={100} label="Recorded sessions" /><p>{attendance == null ? 'Awaiting a session plan' : `${attendance}% attendance`}<br /><span className="rp-muted text-sm">Four-week block.<br />Partial sessions count as attendance.</span></p></div>
        {member.workout?.status === 'completed' && pastDate(member.workout.finishedAt, today) && <p>Latest session saved: {dateOnly(member.workout.finishedAt)}. Check the workout log for which sets were done.</p>}
      </section>}

      {view === 'trends' && <section className="rp-stack" aria-labelledby="individual-evidence">
        <div className="rp-row flex-wrap">
          <h2 id="individual-evidence" className="sr-only">Your measurements</h2>
          {selectedMetric && <label className="rp-field w-full">Measurement<select className="rp-input" value={selectedMetric.id} onChange={event => setParams({ view: 'trends', metric: event.target.value })}>{recordedEvidence.map(metric => <option key={metric.id} value={metric.id}>{metric.label}</option>)}</select></label>}
        </div>
        {!hasBaseline ? <div className="rp-card rp-notice"><h3 className="font-semibold">Baseline assessment awaiting your coach</h3><p>Your measurements are not ready yet. Your coach will record and review your baseline before results appear here.</p><Link className="rp-secondary" style={control} to="/experience/coach">Ask about your assessment</Link></div> :
          !recordedEvidence.length ? <p className="rp-card rp-empty">No evidence recorded yet. Your coach can help plan the first measurement.</p> :
            <div>{recordedEvidence.filter(metric => metric.id === selectedMetric.id).map(metric => {
              return <article className="rp-card rp-stack" key={metric.id}>
                <MeasurementResult metric={metric} today={today} />
                <Link className="rp-secondary" to={`/experience/evidence?metric=${encodeURIComponent(metric.id)}`}>History & measurement method</Link>
              </article>
            })}</div>}
        {hasBaseline && awaitingEvidence.length > 0 && <div className="rp-card rp-stack">
          <h3 className="font-semibold">Still awaiting assessment</h3>
          <ul>{awaitingEvidence.map(metric => <li key={metric.id}>{metric.label} · Awaiting assessment</li>)}</ul>
          <p className="rp-muted">Your coach has not recorded these measures yet. Sample values are not results and are not displayed.</p>
        </div>}
      </section>}

      {view === 'overview' && <section className="rp-card rp-stack" aria-labelledby="coach-review-title">
        <div className="rp-compact-heading"><h2 id="coach-review-title">Coach review</h2>{member.coachReview?.note && pastDate(member.coachReview.at, today) && <button className="rp-link text-sm" type="button" onClick={() => setDetail('coach')}>Read note</button>}</div>
        <div className="rp-resource-row"><p className="rp-muted text-sm" role="status">{member.reviewRequested ? 'Requested · awaiting review' : 'Want help interpreting a result?'}</p><button className="rp-button" type="button" disabled={Boolean(member.reviewRequested)} onClick={() => runAction('REQUEST_REVIEW')}>{member.reviewRequested ? 'Requested' : 'Request review'}</button></div>
      </section>}

      {view === 'milestones' && <section className="rp-card rp-stack" aria-labelledby="milestones-title">
        <h2 id="milestones-title" className="text-xl font-semibold">Milestones beyond measurements</h2>
        <p className="rp-muted">Text milestones are always available. Images are entirely optional.</p>
        {(member.milestones || []).length ? <ul className="rp-stack">{member.milestones.map(milestone => <li key={milestone.id}><strong>{milestone.complete ? 'Complete' : 'In progress'} · {milestone.title}</strong><p>{milestone.detail}</p></li>)}</ul> : <p className="rp-empty">Your coach can help you choose a meaningful text milestone.</p>}
        <label className="rp-row" style={control}><input type="checkbox" checked={Boolean(preferences.photoCheckIns)} onChange={event => setPreference({ photoCheckIns: event.target.checked })} />Enable optional fictional image check-ins</label>
        {preferences.photoCheckIns && <button className="rp-secondary" type="button" onClick={() => setPhotoOpen(true)}>Image check-ins ({member.photos.length})</button>}
        <DetailSheet open={photoOpen && Boolean(preferences.photoCheckIns)} onClose={() => setPhotoOpen(false)} title="Optional image check-ins"><PhotoCheckIn key={member.id} member={member} dispatch={dispatch} today={today} /></DetailSheet>
        <Link className="rp-link" to="/experience/account">Privacy & research preferences</Link>
      </section>}

      <DetailSheet open={detail !== null} onClose={() => setDetail(null)} title={detail === 'coach' ? 'Coach review note' : 'Your goal & plan'}>{detail === 'coach' ? <><p>{member.coachReview?.note}</p><p className="rp-muted">{dateOnly(member.coachReview?.at)} · This note may predate your latest check-in.</p></> : <><h3>{member.goal || 'Your goal is taking shape'}</h3><p>{member.goalWhy || 'Discuss what matters most to you with your coach.'}</p>{member.hasPlan !== false && member.program ? <><h3>{member.program.name || 'Your program'}</h3><p>{member.program.phase}{Number.isFinite(member.program.week) && Number.isFinite(member.program.totalWeeks) ? ` · Week ${member.program.week} of ${member.program.totalWeeks}` : ''}</p><p>{member.program.why || 'Your coach will explain how this program supports your goal.'}</p></> : <p>Your coach has not assigned a training plan yet.</p>}</>}</DetailSheet>
    </div>
  )
}
