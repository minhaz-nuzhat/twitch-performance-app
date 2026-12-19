import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, Database, Flag, Info, MessageCircle, Ruler, Sparkles, Target } from 'lucide-react'
import { useResearch } from './ResearchContext'
import MethodInfo from './MethodInfo'
import MeasurementResult from './MeasurementResult'
import { DetailSheet } from './Visuals'
import { clientJourneyState, dataSciencePath, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'
import MeasurementTile from './MeasurementTile'
import { performanceGoal, performanceReadings } from './measurementChanges'
import { comparisonDates, comparisonMetric, photoCheckIns, photoComparisonSelection, progressComparisons, progressSummary, progressView, recordedTraining, targetProgress, trainingJourney, trainingWeeks } from './progressJourney'
import { memberMetricMethods, memberMetricReferenceIds } from '../data/scientificReferences'
import { displayNumber } from './mobileTasks'
import './progressProduct.css'

const control = { minHeight: 44, fontSize: '1rem' }
const dateOnly = value => typeof value === 'string' ? value.slice(0, 10) : ''
const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value
const pastDate = (value, today) => validDate(dateOnly(value)) && dateOnly(value) <= today
const progressDate = value => validDate(dateOnly(value)) ? new Date(`${dateOnly(value)}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date to agree'

function PhotoCheckIn({ member, dispatch, today }) {
  const location = useLocation()
  const [fictional, setFictional] = useState(false)
  const [draft, setDraft] = useState(null)
  const [caption, setCaption] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [pose, setPose] = useState('front')
  const [checkInDate, setCheckInDate] = useState(today)
  const [params, setParams] = useSearchParams()
  const reader = useRef(null)
  const input = useRef(null)
  useEffect(() => () => reader.current?.abort(), [])
  const { sets, generic } = photoCheckIns(member.photos, today)
  const { pose: comparePose, before: beforeDate, after: afterDate, invalid } = photoComparisonSelection(sets, params)
  const before = sets.find(set => set.date === beforeDate)?.[comparePose]?.[0]
  const after = sets.find(set => set.date === afterDate)?.[comparePose]?.[0]
  const dates = sets.filter(set => set[comparePose].length)

  function setComparison(patch) {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([key, value]) => value ? next.set(key, value) : next.delete(key))
    setParams(next, { replace: true, state: location.state })
  }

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
    if (!pastDate(checkInDate, today)) {
      setError('Choose a valid check-in date on or before today.')
      return
    }
    try {
      dispatch({
        type: 'ADD_PHOTO_SET',
        memberId: member.id,
        photos: [{
          id: globalThis.crypto?.randomUUID?.() || `photo-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          dataUrl: draft,
          caption: caption.trim() || `${pose} check-in`,
          at: today,
          pose,
          checkInDate,
        }],
      })
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The milestone could not be saved. Please try again.')
      return
    }
    setDraft(null)
    setCaption('')
    if (input.current) input.current.value = ''
    setStatus(`${pose[0].toUpperCase() + pose.slice(1)} view saved for ${progressDate(checkInDate)}. Add the other views to complete this check-in.`)
  }

  function image(photo) {
    return <figure className="rp-photo-image rp-stack" key={photo.id}>
      <img src={photo.dataUrl} alt={photo.caption || `Fictional ${photo.pose || 'milestone'} image`} />
      <figcaption>{photo.pose ? `${photo.pose} · ` : ''}{photo.caption || 'Fictional milestone'}{!photo.pose && <> · {pastDate(photo.at, today) ? dateOnly(photo.at) : 'Date unavailable'}</>}</figcaption>
      <button type="button" className="rp-secondary" style={control} aria-label={`Remove ${photo.pose || ''} ${photo.caption || 'fictional milestone image'}`} onClick={() => {
        setError('')
        setStatus('')
        try {
          dispatch({ type: 'REMOVE_PHOTO', memberId: member.id, photoId: photo.id })
          setStatus('Image removed.')
        } catch (error) {
          setError(error instanceof Error ? error.message : 'The image could not be removed.')
        }
      }}>Remove image</button>
    </figure>
  }

  return (
    <div className="rp-stack">
      <details className="rp-photo-add"><summary>Add a photo check-in</summary><div className="rp-stack">
      <p className="rp-notice" id="photo-warning">Use a fictional sample image only, not a real body or health photo. Images stay in this browser and are not analyzed.</p>
      <label className="rp-row" style={control}>
        <input type="checkbox" checked={fictional} onChange={event => {
          setFictional(event.target.checked)
          if (!event.target.checked) {
            reader.current?.abort()
            setDraft(null)
            if (input.current) input.current.value = ''
          }
        }} />
        I’m using a fictional sample image.
      </label>
      <form className="rp-stack" onSubmit={save}>
        <p className="rp-muted text-sm">Add front, side and back views to the same date to build a check-in.</p>
        <label className="rp-field">Check-in date<input type="date" className="rp-input" value={checkInDate} max={today} required onChange={event => setCheckInDate(event.target.value)} /></label>
        <label className="rp-field">View<select className="rp-input" value={pose} onChange={event => setPose(event.target.value)}>{['front', 'side', 'back'].map(view => <option key={view} value={view}>{view}</option>)}</select></label>
        <label className="rp-field" htmlFor="milestone-image">Sample image · PNG, JPEG or WebP · up to 1 MB</label>
        <input ref={input} id="milestone-image" type="file" accept="image/png,image/jpeg,image/webp" disabled={!fictional} onChange={chooseFile} aria-describedby={`photo-warning${error ? ' photo-error' : ''}`} style={control} />
        {draft && <img src={draft} alt="Preview of your fictional milestone" className="max-h-64 max-w-full rounded-xl object-contain" />}
        <label className="rp-field" htmlFor="milestone-caption">Caption (optional; no sensitive information)</label>
        <input id="milestone-caption" className="rp-input" value={caption} maxLength={240} onChange={event => setCaption(event.target.value)} style={control} />
        <button className="rp-button" style={control} disabled={!fictional || !draft} type="submit">Save {pose} view</button>
      </form>
      </div></details>
      {error && <p id="photo-error" className="rp-error" role="alert">{error}</p>}
      {status && <p role="status">{status}</p>}
      <section className="rp-stack"><h2>Matched-view comparison</h2><p className="rp-muted text-sm">Compare the same view on two different dates, with similar lighting, stance and camera distance. Images do not calculate body composition or health change.</p>
        {invalid && <div className="rp-notice" role="status"><p>A selected view or date is no longer available for comparison.</p><button className="rp-link" type="button" onClick={() => setComparison({ pose: '', before: '', after: '' })}>Reset comparison</button></div>}
        <label className="rp-field">Compare view<select className="rp-input" value={comparePose} onChange={event => setComparison({ pose: event.target.value, before: '', after: '' })}>{['front', 'side', 'back'].map(view => <option key={view}>{view}</option>)}</select></label>
        {dates.length >= 2 ? <><label className="rp-field">Earlier date<select className="rp-input" value={beforeDate} onChange={event => setComparison({ before: event.target.value, ...(afterDate && afterDate <= event.target.value ? { after: '' } : {}) })}><option value="">Choose date</option>{dates.slice(1).map(set => <option key={set.date} value={set.date}>{progressDate(set.date)}</option>)}</select></label><label className="rp-field">Later date<select className="rp-input" value={afterDate} onChange={event => setComparison({ after: event.target.value })}><option value="">Choose date</option>{dates.filter(set => !beforeDate || set.date > beforeDate).map(set => <option key={set.date} value={set.date}>{progressDate(set.date)}</option>)}</select></label>
          {before && after && beforeDate < afterDate ? <div className="rp-photo-comparison">{[[before, beforeDate], [after, afterDate]].map(([photo, date]) => <figure key={date}><img src={photo.dataUrl} alt={`${comparePose} view on ${progressDate(date)}`} /><figcaption>{progressDate(date)} · {comparePose}</figcaption></figure>)}</div> : <p className="rp-muted">Choose an earlier and later date to compare.</p>}</> : <p className="rp-empty">Save this view on two dates to compare.</p>}
      </section>
      <section className="rp-stack"><h2>Your check-ins</h2>{sets.length ? sets.map(set => <details key={set.date} className="rp-photo-set"><summary>{progressDate(set.date)}<small>{['front', 'side', 'back'].every(view => set[view].length) ? 'Three views recorded' : `Missing: ${['front', 'side', 'back'].filter(view => !set[view].length).join(', ')}`}</small></summary>{['front', 'side', 'back'].map(view => <div key={view}>{set[view].map(image)}</div>)}</details>) : <p className="rp-empty">Your saved front, side and back views will appear here, grouped by date.</p>}</section>
      {generic.length > 0 && <section className="rp-stack"><h2>Other saved images</h2><p className="rp-muted text-sm">Existing images without a valid view and check-in date remain here, unchanged.</p>{generic.map(image)}</section>}
    </div>
  )
}

export default function Progress() {
  const { member, dispatch, today: suppliedToday } = useResearch()
  const [actionError, setActionError] = useState(null)
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const { pathname, search } = location
  const [detail, setDetail] = useState(null)
  const view = progressView(pathname, params.get('view'))
  const today = suppliedToday instanceof Date ? suppliedToday.toISOString().slice(0, 10) : dateOnly(suppliedToday)
  if (!member) return <div className="rp-page"><h1>Member progress</h1><p className="rp-empty">Choose a member to see their progress.</p></div>
  const preferences = member.preferences || {}
  const hasBaseline = member.hasBaseline !== false
  const recordedEvidence = (member.evidence || []).filter(metric => metric.recorded !== false)
  const selectedMetric = recordedEvidence.find(metric => metric.id === params.get('metric')) || recordedEvidence[0]
  const awaitingEvidence = (member.evidence || []).filter(metric => metric.recorded === false)
  const comparisons = progressComparisons(member, today)
  const summary = progressSummary(comparisons)
  const detailComparison = comparisons.find(item => item.metric.id === detail)
  const detailMetric = detailComparison ? comparisonMetric(detailComparison) : null
  const returnState = clientJourneyState(location)
  const sharedDates = comparisonDates(comparisons)
  const sessions = recordedTraining(member, today)
  const weeks = trainingWeeks(sessions)
  const journey = trainingJourney(member, today)
  const currentBlock = journey[1]
  const checkpoint = journey[2]
  const milestoneStatus = { complete: 'Complete', current: 'In progress', upcoming: 'Planned', due: 'Review due' }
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
    <div className={`rp-page rp-stack rp-task-page rp-progress-page${view === 'overview' ? ' rp-progress-overview' : ''}`}>
      <ClientBackLink optional />
      {actionError?.memberId === member.id && <p className="rp-error" role="alert">{actionError.message}</p>}
      <header className="rp-progress-heading"><div><h1>{({ overview: 'Progress', goals: 'Goals & milestones', trends: 'Training trends', photos: 'Photo check-ins' })[view]}</h1><p>{member.name.split(' ')[0]} · {currentBlock.timing}</p></div><Link className="rp-link text-sm" to={dataSciencePath} state={returnState}><Database size={17} aria-hidden="true" />Methods</Link></header>
      <nav className="rp-progress-tabs" aria-label="Progress pages">{[
        ['overview', '/experience/progress', 'Overview'], ['goals', '/experience/progress/goals', 'Goals'],
        ['trends', '/experience/progress/trends', 'Trends'], ['photos', '/experience/progress/photos', 'Photos'],
      ].map(([id, to, label]) => <Link key={id} to={to} state={location.state} aria-current={view === id ? 'page' : undefined}>{label}</Link>)}</nav>

      {view === 'overview' && <section className="rp-progress-focus" aria-labelledby="progress-goal">
        <p className="rp-progress-eyebrow"><Target size={15} aria-hidden="true" /> Your focus</p>
        <div className="rp-compact-heading"><h2 id="progress-goal">{member.goal || 'Your goal is taking shape'}</h2><button className="rp-icon-button" type="button" aria-label="Why this goal and plan" onClick={() => setDetail('goal')}><Info size={18} aria-hidden="true" /></button></div>
        {member.hasPlan === false && <p className="rp-notice">Your next training step starts with a conversation with Ravi.</p>}
      </section>}

      {view === 'overview' && <section className="rp-stack rp-progress-checkpoint" aria-labelledby="progress-changes-title">
        <div className="rp-compact-heading"><h2 id="progress-changes-title">What has changed</h2><MethodInfo id="target-distance" /></div>
        {comparisons.length ? <>
          {sharedDates && <p className="rp-progress-checkpoint-dates">{sharedDates.before ? <><time dateTime={sharedDates.before}>{progressDate(sharedDates.before)}</time><ArrowRight size={13} aria-label="to" /></> : 'Latest: '}<time dateTime={sharedDates.current}>{progressDate(sharedDates.current)}</time></p>}
          {summary.compared > 0 && <p className="rp-progress-summary" data-tone={summary.away > 0 ? 'review' : summary.toward > 0 ? 'positive' : 'neutral'}><span className="rp-progress-status-dot" aria-hidden="true" />{summary.toward > 0 ? `${summary.toward} ${summary.toward === 1 ? 'measure' : 'measures'} closer to goal` : 'Your latest checkpoint is ready'}{summary.away > 0 ? ` · ${summary.away} to review with Ravi` : ''}</p>}
          <div className="rp-progress-measures">{comparisons.map(({ metric, current, before }) => <MeasurementTile
            key={metric.id} label={metric.label} unit={metric.unit} value={current.value} date={current.date}
            previousValue={before?.value} previousDate={before?.date} goal={performanceGoal(metric)} summary sharedDates={Boolean(sharedDates)}
            info={metric.protocol || 'Ask your coach to document this protocol.'} referenceIds={memberMetricReferenceIds[metric.id]}
            onOpen={() => setDetail(metric.id)}>
            <p>Starting point is your earliest dated result; the second value is your latest. {metric.source === 'Self-reported' ? 'You reported these values.' : 'Your coach recorded these assessment values.'}</p>
            <p>Green means closer to your goal, red means further away, and grey means neutral or awaiting comparison. An upward arrow is not automatically better.</p>
            <Link className="rp-link" to={`/experience/progress/studies${memberMetricMethods[metric.id] ? `?method=${memberMetricMethods[metric.id]}` : ''}`} state={returnState}>Protocol studies & limits</Link>
          </MeasurementTile>)}</div>
        </> : <p className="rp-notice">Your starting measurements come first. Meet Ravi for your baseline assessment, then follow your changes here.</p>}
      </section>}

      {view === 'overview' && <section className="rp-progress-coach rp-stack" aria-labelledby="coach-review-title">
        <div className="rp-progress-coach-heading"><span className="rp-progress-avatar" aria-hidden="true">R</span><div><p className="rp-progress-eyebrow">Next, with your coach</p><h2 id="coach-review-title">Coach Ravi</h2></div>{member.coachReview?.note && <button className="rp-link text-sm" type="button" onClick={() => setDetail('coach')}>Read note <ArrowRight size={14} aria-hidden="true" /></button>}</div>
        <p className="rp-progress-coach-action">{member.hasPlan === false ? 'Agree your next training block with Ravi before starting a workout.' : summary.next?.metric.coachAction || 'Agree your starting assessment and training focus with Ravi.'}</p>
        <div className="rp-progress-coach-actions"><Link className="rp-secondary" to={messagesPath} state={returnState}><MessageCircle size={16} aria-hidden="true" />Message Ravi</Link><button className="rp-secondary" type="button" disabled={Boolean(member.reviewRequested)} onClick={() => runAction('REQUEST_REVIEW')}>{member.reviewRequested ? 'Review requested' : 'Request review'}</button></div>
        {member.reviewRequested && <p role="status" className="rp-muted text-xs">Your request is awaiting Ravi’s review.</p>}
      </section>}

      {view === 'overview' && <Link className="rp-cycle-preview rp-progress-cycle" to="/experience/progress/goals">
        <span className="rp-progress-cycle-heading"><span><span className="rp-progress-eyebrow"><Flag size={14} aria-hidden="true" /> Your training cycle</span><strong>{currentBlock.title}</strong></span><ArrowRight size={18} aria-hidden="true" /></span>
        <span className="rp-progress-cycle-track" aria-hidden="true">{journey.map((item, index) => <span key={item.id} data-status={item.status}><span>{item.status === 'complete' ? <Check size={11} /> : null}</span><small>{['Baseline', 'Training', 'Review'][index]}</small></span>)}</span>
        <span className="rp-muted text-xs">{checkpoint.status === 'due' ? 'Review due' : 'Next coach checkpoint'} · {progressDate(checkpoint.date)}</span>
      </Link>}

      {view === 'overview' && <nav className="rp-product-entries rp-progress-explore" aria-label="Explore your progress"><p className="rp-progress-eyebrow">Go a little deeper</p>{[
        ['/experience/evidence?group=body&detail=overview', 'Body measurements', 'Measurements, history & methods', Ruler],
        ['/experience/performance', 'Data & AI insights', 'Your profile & the reasoning behind it', Sparkles],
      ].map(([to, title, description, Icon]) => <Link key={to} to={to} state={returnState}><span className="rp-progress-explore-icon"><Icon size={20} aria-hidden="true" /></span><span><strong>{title}</strong><small>{description}</small></span><ArrowRight size={18} aria-hidden="true" /></Link>)}</nav>}

      {view === 'trends' && <section className="rp-stack">
        <div className="rp-compact-heading"><h2>Your training rhythm</h2><MethodInfo id="attendance" /></div>
        {weeks.length ? <>
          <div className="rp-progress-training-totals"><div><strong>{sessions.length}</strong><span>{sessions.length === 1 ? 'workout saved' : 'workouts saved'}</span></div><div><strong>{sessions.reduce((sum, session) => sum + session.done, 0)}</strong><span>completed sets</span></div></div>
          <h3>Week by week</h3>
          {weeks.map(week => <article key={week.week} className="rp-progress-week"><div><h3>Week of {progressDate(week.week)}</h3><span>{week.sessions} {week.sessions === 1 ? 'workout' : 'workouts'} · {week.done}/{week.total} sets</span></div>{week.total > 0 && <progress className="rp-product-progress" max={week.total} value={week.done} aria-label={`Week of ${week.week}: completed ${week.done} of ${week.total} sets`} />}</article>)}
          <details className="rp-progress-advanced"><summary>Effort & training load</summary><div className="rp-stack"><div className="rp-compact-heading"><h3>How load is calculated</h3><MethodInfo id="load" /></div><p className="rp-muted text-sm">Session load is actual minutes × numeric effort (RPE, 0–10). A description such as “moderate” is useful feedback, but is not a numeric RPE.</p>{weeks.map(week => <div key={week.week}><h3>Week of {progressDate(week.week)}</h3><p className="rp-muted text-sm">Load: {week.load === null ? 'Not enough recorded duration and RPE data yet' : `${displayNumber(week.load)} AU`}</p><p className="rp-muted text-sm">Mean RPE: {week.rpe === null ? 'Not recorded for every workout' : `${displayNumber(week.rpe)}/10`}</p></div>)}</div></details>
          <h3>Recent workouts</h3>
          <div className="rp-product-entries">{sessions.map(session => <Link key={session.id} to={session.to} state={returnState}><span><strong>{session.name}</strong><small>{progressDate(session.date)} · {session.status === 'partial' ? 'Partial' : 'Completed'} · {session.done} {session.done === 1 ? 'set' : 'sets'} recorded{session.skipped > 0 ? ` · ${session.skipped} skipped` : ''}{session.effort ? ` · ${session.effort}` : ''}</small>{(session.duration !== null || session.rpe !== null) && <small>{[session.duration !== null && `${session.duration} min`, session.rpe !== null && `RPE ${session.rpe}/10`, session.load !== null && `${displayNumber(session.load)} AU`].filter(Boolean).join(' · ')}</small>}</span><ArrowRight size={18} /></Link>)}</div>
        </> : <div className="rp-progress-empty"><h3>Your next workout starts the story</h3><p>Save a workout to follow your weekly routine, completed sets and how each session felt.</p></div>}
        <Link className="rp-secondary" to="/experience/training">Go to training <ArrowRight size={16} /></Link>
      </section>}

      {(view === 'goals' || (view === 'trends' && params.has('metric'))) && <section className="rp-stack" aria-labelledby="individual-evidence">
        {view === 'goals' && <><h2>{member.goal || 'Agree your goal with your coach'}</h2><p>{member.goalWhy || 'Discuss what matters most to you with your coach.'}</p><div className="rp-compact-heading"><h3>Measurement targets</h3><MethodInfo id="target-distance" /></div>
          <p className="rp-muted text-sm">Targets for your current block. Review them with Ravi at your next checkpoint.</p>
          {comparisons.map(item => {
            const progress = targetProgress(item)
            const hasTarget = Boolean(performanceGoal(item.metric))
            return <article className="rp-progress-target" key={item.metric.id}><button type="button" onClick={() => setDetail(item.metric.id)}><span><strong>{item.metric.label}</strong><small>Now {displayNumber(item.current.value)} {item.metric.unit}{hasTarget ? ` → ${item.metric.higherIsBetter ? 'at least' : 'at most'} ${item.metric.target} ${item.metric.unit}` : ' · Target to agree with Ravi'}</small></span><ArrowRight size={18} aria-label="View result and reasoning" /></button>{progress !== null ? <><progress className="rp-product-progress" max={100} value={progress} aria-label={`${item.metric.label}: ${progress} percent of starting distance to target`} /><p>{progress}% of the starting gap closed</p></> : hasTarget && <p>{item.before ? 'Your starting result already met this target. Discuss the next step with Ravi.' : 'Your next checkpoint will add a progress comparison.'}</p>}</article>
          })}
        </>}
        <h2 id="individual-evidence" className="sr-only">Your measurements</h2>
        {view === 'trends' && selectedMetric && <label className="rp-field w-full">Measurement<select className="rp-input" value={selectedMetric.id} onChange={event => setParams({ view: 'trends', metric: event.target.value }, { state: location.state })}>{recordedEvidence.map(metric => <option key={metric.id} value={metric.id}>{metric.label}</option>)}</select></label>}
        {!hasBaseline ? <div className="rp-card rp-notice"><h3 className="font-semibold">Your starting assessment comes first</h3><p>Meet Ravi to record your baseline and agree meaningful targets.</p><Link className="rp-secondary" style={control} to={messagesPath} state={returnState}>Ask about your assessment</Link></div> :
          !recordedEvidence.length ? <p className="rp-card rp-empty">No evidence recorded yet. Your coach can help plan the first measurement.</p> :
            view === 'trends' && <div>{recordedEvidence.filter(metric => metric.id === selectedMetric.id).map(metric => {
              return <article className="rp-card rp-stack" key={metric.id}>
                <MeasurementResult metric={comparisons.some(item => item.metric.id === metric.id) ? comparisonMetric(comparisons.find(item => item.metric.id === metric.id)) : metric} today={today} formatDate={progressDate} />
                <Link className="rp-secondary" to={`/experience/evidence?metric=${encodeURIComponent(metric.id)}`} state={returnState}>History & measurement method</Link>
              </article>
            })}</div>}
        {hasBaseline && awaitingEvidence.length > 0 && <div className="rp-card rp-stack">
          <h3 className="font-semibold">Still awaiting assessment</h3>
          <ul>{awaitingEvidence.map(metric => <li key={metric.id}>{metric.label} · Awaiting assessment</li>)}</ul>
          <p className="rp-muted">Ravi will add these measures at your next assessment.</p>
        </div>}
      </section>}

      {view === 'goals' && <section className="rp-stack" aria-labelledby="milestones-title">
        <h2 id="milestones-title">Your milestones</h2>
        <ol className="rp-journey">{journey.map(item => <li key={item.id} data-status={item.status}>
          <span className="rp-journey-marker" aria-hidden="true">{item.status === 'complete' && <Check size={14} />}</span>
          <div><div className="rp-journey-heading"><strong>{item.label}</strong><span>{milestoneStatus[item.status]}</span></div>
            <p className="rp-muted text-xs">{item.timing}{item.date && <> · <time dateTime={item.date}>{progressDate(item.date)}</time></>}</p>
            <h3>{item.title}</h3><p className="rp-muted text-sm">{item.detail}</p>
            <Link className="rp-link text-sm" to={item.to} state={returnState}>{item.action}<ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
        </li>)}</ol>
        {(member.milestones || []).filter(item => !['baseline', 'routine', 'checkpoint'].includes(item.id)).map(item => <p key={item.id}><strong>{item.complete ? 'Complete' : 'In progress'} · {item.title}</strong><br />{item.detail}</p>)}
        <Link className="rp-secondary" to="/experience/progress/photos">Open photo check-ins</Link>
      </section>}

      {view === 'photos' && <section className="rp-stack">
        <p className="rp-muted text-sm">Compare matching views over time. Photos are optional—your measurements and milestones remain available without them.</p>
        <label className="rp-row" style={control}><input type="checkbox" checked={Boolean(preferences.photoCheckIns)} onChange={event => setPreference({ photoCheckIns: event.target.checked })} />Enable photo check-ins</label>
        {preferences.photoCheckIns ? <PhotoCheckIn key={member.id} member={member} dispatch={dispatch} today={today} /> : <p className="rp-empty">Check-ins are off. Turning them on lets you view or add images; turning them off does not delete anything.</p>}
        <Link className="rp-link" to="/experience/settings" state={returnState}>Privacy & preferences</Link>
      </section>}

      <DetailSheet open={detail !== null} onClose={() => setDetail(null)} title={detailMetric ? detailMetric.label : detail === 'coach' ? 'Ravi’s progress note' : 'Your goal & plan'}>{detailMetric ? <div className="rp-stack"><MeasurementResult metric={detailMetric} today={today} formatDate={progressDate} /><h3>Your recorded history</h3><ul className="rp-product-history">{performanceReadings(detailMetric, member.assessmentHistory || [], today).map(point => <li key={point.date}><time dateTime={point.date}>{progressDate(point.date)}</time><strong>{displayNumber(point.value)} {detailMetric.unit}</strong></li>)}</ul><p className="rp-muted text-sm">Compare the same test setup. Ravi can help put changes into context.</p><Link className="rp-secondary" to={`/experience/evidence?metric=${encodeURIComponent(detailMetric.id)}`} state={returnState}>Full measurement method & evidence</Link></div> : detail === 'coach' ? <><p>{member.coachReview?.note}</p><p className="rp-muted">Ravi · {progressDate(member.coachReview?.at)}</p>{member.reviewRequested && <p className="rp-notice">Your latest review request is still pending. This is Ravi’s earlier note.</p>}<Link className="rp-secondary" to={messagesPath} state={returnState}>Talk to Ravi</Link></> : <><h3>{member.goal || 'Your goal is taking shape'}</h3><p>{member.goalWhy || 'Discuss what matters most to you with your coach.'}</p>{member.hasPlan !== false && member.program ? <><h3>{member.program.name || 'Your program'}</h3><p>{member.program.phase}{Number.isFinite(member.program.week) && Number.isFinite(member.program.totalWeeks) ? ` · Week ${member.program.week} of ${member.program.totalWeeks}` : ''}</p><p>{member.program.why || 'Your coach will explain how this program supports your goal.'}</p></> : <p>Your coach has not assigned a training plan yet.</p>}</>}</DetailSheet>
    </div>
  )
}
