import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock3, Dumbbell, History, Info, MessageCircle, Target } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { rirLabel } from './mobileTasks'
import { exerciseLibrary } from './exerciseReferences'
import ExerciseReference from './ExerciseReference'
import { DetailSheet } from './Visuals'
import ProductNavigation from './TrainingNavigation'
import { calendarDays, calendarSelection, isSavedWorkout, isTrainingScheduledToday, planWeeks, trainingAction, trainingPaths as paths, trainingSchedule, workoutRecords } from './trainingProduct'
import { clientJourneyState, clientPageOrigin, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'
import './trainingProduct.css'

const dateLabel = date => new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const prescriptionLabel = exercise => `${exercise.sets} × ${exercise.reps} · ${exercise.unit === 'bodyweight' ? 'Bodyweight' : `${exercise.load} kg`} · ${exercise.restSeconds || 0}s rest`
const recordedSetsLabel = workout => {
  const count = Object.values(workout.logs).flat().filter(set => set.done).length
  return `${count} ${count === 1 ? 'set' : 'sets'} recorded`
}

function TrainingHeader({ title, children, contextualBack = true }) {
  const location = useLocation()
  return <>{contextualBack && <ClientBackLink optional />}<header className="tp-product-header"><div><h1>{title}</h1>{children}</div><Link className="rp-link tp-library-link" to={paths.library} state={clientJourneyState(location)}><BookOpen size={18} aria-hidden="true" /> Library</Link></header></>
}

function CoachLink({ children = 'Message Ravi', className = 'rp-link' }) {
  const location = useLocation()
  return <Link className={className} to={messagesPath} state={clientJourneyState(location)}>{children}</Link>
}

function BackToTraining() {
  return <Link className="rp-link" to={paths.home}><ArrowLeft size={17} /> Back to Training</Link>
}

function MissingPlan() {
  return <section className="rp-card rp-stack"><h2>Your plan starts with Ravi</h2><p>Meet your coach to agree your first workout and starting loads. In the meantime, you can get familiar with the exercises.</p><CoachLink className="rp-button">Ask about my first workout</CoachLink><Link className="rp-link" to={paths.library}>Browse exercise library</Link></section>
}

export function TrainingHome() {
  const { member, today, dispatch } = useResearch()
  const location = useLocation()
  const [error, setError] = useState('')
  const [reason, setReason] = useState(null)
  const navigate = useNavigate()
  if (!member) return null
  const action = trainingAction(member, today)
  const records = workoutRecords(member, today)
  const schedule = trainingSchedule(member, today)
  const nextDate = schedule.filter(item => item.date > today).map(item => item.date).sort()[0]
  const hasSavedToday = records.some(item => item.date === today)
  const displayedProgram = (member.workout.status === 'active' || hasSavedToday) && member.workout.snapshot || member.program
  const canPrepare = isSavedWorkout(member.workout) && !hasSavedToday && isTrainingScheduledToday(member, today)
  const reasonProgram = reason === 'workout' ? displayedProgram : member.program
  function prepare() {
    try { dispatch({ type: 'NEW_WORKOUT', memberId: member.id }); setError(''); navigate(paths.session, { state: clientJourneyState(location) }) }
    catch (failure) { setError(failure.message) }
  }
  return <div className="rp-page rp-stack tp-training tp-home">
    <TrainingHeader title="Training"><p>{member.name.split(' ')[0]} · Coach Ravi</p></TrainingHeader>
    <ProductNavigation />
    {error && <p className="rp-error" role="alert">{error}</p>}
    {!member.hasPlan && member.workout.status !== 'active' && !isSavedWorkout(member.workout) ? <MissingPlan /> : <>
      <section className="rp-stack tp-today">
        <div className="tp-session-topline"><p className="tp-workout-status" data-status={member.workout.status}><span aria-hidden="true" />{member.workout.status === 'active' ? 'In progress' : hasSavedToday ? member.workout.status === 'partial' ? 'Partial workout saved' : 'Workout saved' : member.restDay ? 'Rest & recovery' : schedule.some(item => item.date === today) ? 'Today’s workout' : 'Current prescription'}</p><time dateTime={today}>{dateLabel(today)}</time></div>
        <div className="tp-session-title"><h2>{displayedProgram.sessionName}</h2><button className="rp-icon-button" type="button" aria-label="Why this workout?" onClick={() => setReason('workout')}><Info size={18} aria-hidden="true" /></button></div>
        <div className="tp-session-facts"><span><Clock3 size={15} aria-hidden="true" />{displayedProgram.duration} min planned</span><span><Dumbbell size={15} aria-hidden="true" />{displayedProgram.exercises.length} exercises</span></div>
        {(member.restDay || !schedule.some(item => item.date === today)) && member.workout.status !== 'active' && !hasSavedToday && <p>{member.restDay ? 'Follow your recovery plan today. Your next session is below.' : 'Nothing scheduled for today. Choose a date in your training calendar.'}</p>}
        {action && !canPrepare && <Link className="rp-button" to={action.to} state={clientJourneyState(location)}>{action.label}<ArrowRight size={17} /></Link>}
        {canPrepare && <button className="rp-button" type="button" onClick={prepare}>Start today’s workout<ArrowRight size={17} aria-hidden="true" /></button>}
        {!action && <Link className="rp-secondary" to={paths.calendar}>Plan my next session<CalendarDays size={16} aria-hidden="true" /></Link>}
        <details className="tp-session-preview"><summary><span>Preview the exercises</span><ChevronDown size={17} aria-hidden="true" /></summary><ol>{displayedProgram.exercises.map((exercise, index) => <li key={exercise.id}><span className="tp-exercise-order" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><strong>{exercise.name}</strong><small>{prescriptionLabel(exercise)}</small></div></li>)}</ol><Link className="rp-link" to={paths.plan}>Open my training plan<ArrowRight size={16} aria-hidden="true" /></Link></details>
      </section>
      {(member.hasPlan || member.workout.status === 'active' || hasSavedToday) && <section className="tp-home-coach" aria-labelledby="training-coach-title"><div className="tp-home-coach-heading"><span className="tp-coach-avatar" aria-hidden="true">R</span><div><p className="tp-home-eyebrow">On the gym floor</p><h2 id="training-coach-title">Ravi’s guidance</h2></div><CoachLink className="rp-icon-button"><MessageCircle size={20} aria-hidden="true" /><span className="sr-only">Message Ravi about training</span></CoachLink></div><p className="tp-home-coach-note">{displayedProgram.coachNote}</p></section>}
      {member.hasPlan && <section className="tp-home-program" aria-labelledby="training-block-title"><div className="tp-program-heading"><p className="tp-home-eyebrow"><Target size={14} aria-hidden="true" />Your training block</p><button className="rp-icon-button" type="button" aria-label="Why this plan?" onClick={() => setReason('plan')}><Info size={18} aria-hidden="true" /></button></div><Link className="tp-program-link" to={paths.plan}><span><h2 id="training-block-title">{member.program.name}</h2><small>{member.program.phase} · Week {member.program.week} of {member.program.totalWeeks}</small></span><ChevronRight size={18} aria-hidden="true" /></Link><div className="tp-program-weeks" aria-hidden="true">{planWeeks(member.program).map(item => <span key={item.week} data-current={item.current} />)}</div><p className="tp-program-caption">Current week highlighted · Open your plan for the details</p></section>}
      <section className="tp-home-next" aria-labelledby="training-next-title"><h2 id="training-next-title" className="tp-home-eyebrow">Up next</h2><Link className="tp-next-entry" to={nextDate ? `${paths.calendar}?month=${nextDate.slice(0, 7)}&date=${nextDate}` : paths.calendar}><span className="tp-next-date" aria-hidden="true">{nextDate ? <><strong>{Number(nextDate.slice(-2))}</strong><small>{new Date(`${nextDate}T12:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</small></> : <CalendarDays size={23} />}</span><span><strong>{nextDate ? member.program.sessionName : 'Make room for your next session'}</strong><small>{nextDate ? dateLabel(nextDate) : 'Choose a day that fits your routine'}</small><span className="tp-next-calendar">View calendar</span></span><ChevronRight size={18} aria-hidden="true" /></Link></section>
    </>}
    <Link className="tp-history-entry" to={paths.history}><span className="tp-home-history-icon"><History size={20} aria-hidden="true" /></span><span><strong>Workout history</strong><small>{records.length ? `${records.length} saved ${records.length === 1 ? 'workout' : 'workouts'} · sets, feedback & coach reviews` : 'Your saved sets and feedback will appear here'}</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
    <DetailSheet open={reason !== null} onClose={() => setReason(null)} title={reason === 'workout' ? 'Why this workout?' : 'Why this plan?'}><div className="rp-stack"><h3>{reason === 'workout' ? reasonProgram.sessionName : reasonProgram.name}</h3><p>{reasonProgram.why}</p><h3>What you’re working towards</h3><p>{member.goal}</p>{reason === 'workout' && member.workout.snapshot && (member.workout.status === 'active' || hasSavedToday) && <p className="rp-muted text-sm">This is the prescription saved with this workout. Your current training plan may have changed since then.</p>}<CoachLink className="rp-secondary">Discuss my training with Ravi</CoachLink></div></DetailSheet>
  </div>
}

export function TrainingPlan() {
  const { member } = useResearch()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  if (!member) return null
  const program = member.program
  const selected = Number(params.get('week') || program.week)
  const validWeek = Number.isInteger(selected) && selected >= 1 && selected <= program.totalWeeks
  const current = validWeek && selected === program.week
  const guide = member.hasPlan ? exerciseLibrary(program).find(item => item.key === params.get('guide')) : null
  function closeGuide() {
    setParams(currentParams => { const next = new URLSearchParams(currentParams); next.delete('guide'); return next }, { replace: true, state: location.state })
  }
  return <div className="rp-page rp-stack tp-training"><TrainingHeader title="My training plan"><p>{program.phase} · Coach Ravi</p></TrainingHeader><ProductNavigation />
    {!member.hasPlan ? <MissingPlan /> : <>
      <section className="rp-card rp-stack"><h2>{program.name}</h2><p>{program.why}</p><p className="rp-muted text-sm">Week {program.week} of {program.totalWeeks} · {member.goal}</p>
        <nav className="tp-week-nav" aria-label="Program weeks">{planWeeks(program).map(item => <button key={item.week} type="button" aria-pressed={selected === item.week} onClick={() => setParams({ week: String(item.week) }, { state: location.state })}>{item.week}<span className="sr-only">{item.current ? ' current week' : ' week'}</span></button>)}</nav>
      </section>
      {!validWeek ? <p className="rp-notice" role="status">That week is outside your program. Choose any of the weeks above.</p> : !current && <section className="rp-card rp-stack"><h2>Week {selected}{selected > program.week ? ' · coming up' : ''}</h2><p>{selected > program.week ? 'Ravi will set your next prescription after reviewing how this block is going.' : 'Review your saved workouts for the exercises and loads you recorded.'}</p><Link className="rp-link" to={selected > program.week ? '/experience/guidance' : paths.history} state={clientJourneyState(location)}>{selected > program.week ? 'Coach guidance' : 'View saved workouts'}</Link><button className="rp-secondary" type="button" onClick={() => setParams({ week: String(program.week) }, { state: location.state })}>Return to current week</button></section>}
      {current && <><section className="rp-card rp-stack"><h2>{program.sessionName}</h2><p>{program.duration} minutes · {program.exercises.length} exercises · {program.exercises.reduce((sum, exercise) => sum + exercise.sets, 0)} sets</p><p className="tp-coach-note"><strong>Ravi’s instructions</strong>{program.coachNote}</p><details><summary>Warm-up & cool-down</summary><h3>Warm-up</h3><ul>{program.warmup?.map((step, index) => <li key={index}>{step}</li>)}</ul><h3>Cool-down</h3><ul>{program.cooldown?.map((step, index) => <li key={index}>{step}</li>)}</ul></details></section>
      <div className="rp-stack">{program.exercises.map((exercise, index) => <article className="rp-card rp-stack" key={exercise.id}><h3>{index + 1}. {exercise.name}</h3><strong>{prescriptionLabel(exercise)}</strong><p>{exercise.instructions}</p><p className="rp-muted text-sm">Previous reference: {exercise.previous || 'No previous reference shared'}</p><button className="rp-link" type="button" onClick={() => setParams(currentParams => { const next = new URLSearchParams(currentParams); next.set('guide', `session:${exercise.id}`); return next }, { state: location.state })}>Exercise technique & video</button></article>)}</div>
      </>}
      <CoachLink className="rp-secondary">Ask Ravi about this plan</CoachLink>
    </>}
    {params.get('guide') && !guide && <p className="rp-notice" role="status">This exercise guide is unavailable. <button className="rp-link" type="button" onClick={closeGuide}>Close guide</button></p>}
    <ExerciseReference entry={guide} onClose={closeGuide} context="Current prescribed template · no changes to your workout" returnLabel="Back to my plan" />
  </div>
}

export function TrainingCalendar() {
  const { member, today, dispatch } = useResearch()
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const { month, date: selected, invalid } = calendarSelection(params, today)
  const [moveDate, setMoveDate] = useState(selected)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => { setMoveDate(selected) }, [selected])
  if (!member) return null
  const schedule = trainingSchedule(member, today)
  const records = workoutRecords(member, today)
  const placed = schedule.find(item => item.date === selected)
  const dayRecords = records.filter(item => item.date === selected)
  const locked = selected < today || (selected === (member.workout.date || member.workout.finishedAt?.slice(0, 10) || today) && member.workout.status !== 'not-started')
  function chooseDate(date) {
    setParams({ month: date.slice(0, 7), date }, { state: location.state })
    setMoveDate(date)
    setError('')
    setNotice('')
  }
  function send(type, payload) {
    try { dispatch({ type, memberId: member.id, ...payload }); setError(''); setNotice(type === 'REMOVE_TRAINING' ? 'Workout removed from your calendar. Saved workouts are unchanged.' : 'Your training calendar is updated.') }
    catch (failure) { setError(failure.message); setNotice('') }
  }
  function changeMonth(direction) {
    const date = new Date(`${month}-01T12:00:00`)
    date.setMonth(date.getMonth() + direction)
    chooseDate(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-01`)
  }
  return <div className="rp-page rp-stack tp-training"><TrainingHeader title="Training calendar"><p>Plan your gym days around your routine.</p></TrainingHeader><ProductNavigation />
    {invalid && <p className="rp-notice" role="status">That calendar date is not available. Showing today; choose a date below.</p>}
    {error && <p className="rp-error" role="alert">{error}</p>}{notice && <p className="rp-notice" role="status">{notice}</p>}
    <section className="rp-card rp-stack"><div className="tp-calendar-heading"><button className="rp-icon-button" type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}><ChevronLeft size={20} /></button><h2>{new Date(`${month}-01T12:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h2><button className="rp-icon-button" type="button" aria-label="Next month" onClick={() => changeMonth(1)}><ChevronRight size={20} /></button></div>
      <button type="button" className="rp-link" onClick={() => chooseDate(today)}>Go to today</button>
      <div className="tp-calendar-weekdays" aria-hidden="true">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <span key={index}>{day}</span>)}</div>
      <div className="tp-calendar-grid" role="group" aria-label="Choose a calendar date">{calendarDays(month).map(date => {
        const scheduled = schedule.some(item => item.date === date)
        const recorded = records.some(item => item.date === date)
        return <button key={date} type="button" className={`${date.slice(0, 7) !== month ? 'tp-other-month ' : ''}${date === today ? 'tp-calendar-today' : ''}`} aria-pressed={selected === date} aria-label={`${dateLabel(date)}${date === today ? ', today' : ''}${scheduled ? ', workout scheduled' : ''}${recorded ? ', saved workout' : ''}`} onClick={() => chooseDate(date)}><span>{Number(date.slice(-2))}</span><small aria-hidden="true">{recorded ? '✓' : scheduled ? '●' : ' '}</small></button>
      })}</div><p className="rp-muted text-xs">● Scheduled · ✓ Saved workout</p>
    </section>
    <section className="rp-card rp-stack"><h2>{dateLabel(selected)}{selected === today ? ' · today' : ''}</h2>
      {placed ? <><strong>{member.program.sessionName}</strong><p className="rp-muted text-sm">{member.program.duration} min · Your current prescription</p><Link className="rp-link" to={paths.plan} state={clientJourneyState(location)}>View exercises & coach instructions</Link></> : <p>No workout scheduled.</p>}
      {selected < today && <p className="rp-muted text-sm">Past dates are read-only.</p>}
      {member.hasPlan && !locked && <>{placed ? <><label className="rp-field">Reschedule to<input className="rp-input" type="date" min={today} value={moveDate} onChange={event => setMoveDate(event.target.value)} /></label><button className="rp-secondary" type="button" disabled={moveDate === selected} onClick={() => send('MOVE_TRAINING', { scheduleId: placed.id, date: moveDate })}>Reschedule workout</button><button className="rp-link" type="button" onClick={() => send('REMOVE_TRAINING', { scheduleId: placed.id })}>Remove from calendar</button></> : <button className="rp-secondary" type="button" onClick={() => send('PLACE_TRAINING', { date: selected })}>Schedule this workout</button>}</>}
      {selected > today && <p className="rp-muted text-sm">Schedule your current workout here. Ravi can adjust the prescription as your next session approaches.</p>}
      {selected === today && !dayRecords.length && trainingAction(member, today) && <Link className="rp-button" to={isSavedWorkout(member.workout) ? paths.home : trainingAction(member, today).to} state={clientJourneyState(location)}>{isSavedWorkout(member.workout) ? 'Go to today’s training' : trainingAction(member, today).label}</Link>}
      {dayRecords.map(record => <Link className="rp-secondary" key={record.id} to={`${paths.history}/${encodeURIComponent(record.id)}`} state={clientJourneyState(location)}>Review saved workout · {record.workout.status === 'partial' ? 'Partial' : 'Completed'}</Link>)}
      {!member.hasPlan && <CoachLink>Ask Ravi for a plan</CoachLink>}
    </section>
    <section className="rp-card rp-stack"><h2>Upcoming workouts</h2>{schedule.filter(item => item.date >= today).length ? <ul className="tp-placement-list">{schedule.filter(item => item.date >= today).sort((a, b) => a.date.localeCompare(b.date)).map(item => <li key={item.id}><button className="rp-link" type="button" onClick={() => chooseDate(item.date)}><span>{dateLabel(item.date)}<small>{member.program.sessionName}</small></span><ChevronRight size={17} /></button></li>)}</ul> : <p>No upcoming workouts scheduled.</p>}</section>
  </div>
}

export function WorkoutHistory() {
  const { member, today } = useResearch()
  const location = useLocation()
  const { sessionId } = useParams()
  const [params, setParams] = useSearchParams()
  const filter = ['all', 'completed', 'partial'].includes(params.get('filter')) ? params.get('filter') : 'all'
  function closeGuide() {
    setParams(current => { const next = new URLSearchParams(current); next.delete('guide'); return next }, { replace: true, state: location.state })
  }
  if (!member) return null
  const records = workoutRecords(member, today).slice().sort((a, b) => b.date.localeCompare(a.date) || b.workout.finishedAt.localeCompare(a.workout.finishedAt))
  const record = records.find(item => item.id === sessionId)
  const guide = record ? exerciseLibrary(record.workout.snapshot).find(item => item.key === params.get('guide')) : null
  if (sessionId && !record) return <div className="rp-page rp-stack"><BackToTraining /><h1>Workout not found</h1><p>This workout is not in your saved history. Your other records are unchanged.</p><Link className="rp-button" to={paths.history}>View workout history</Link></div>
  if (!record) return <div className="rp-page rp-stack tp-training"><TrainingHeader title="Workout history"><p>Your sets, feedback & coach reviews.</p></TrainingHeader><ProductNavigation />
    {params.has('filter') && !['all', 'completed', 'partial'].includes(params.get('filter')) && <p className="rp-notice" role="status">That filter is not available. Showing all workouts.</p>}
    <label className="rp-field">Show saved workouts<select className="rp-input" value={filter} onChange={event => setParams({ filter: event.target.value }, { state: location.state })}><option value="all">All workouts</option><option value="completed">Completed</option><option value="partial">Partial</option></select></label>
    {!records.length && <section className="rp-card rp-stack"><h2>Your next workout starts your history</h2><p>Save a workout to revisit your sets, how it felt and Ravi’s feedback.</p><Link className="rp-secondary" to={paths.home}>Go to today’s training</Link></section>}
    {records.filter(item => filter === 'all' || item.workout.status === filter).map(item => <Link className="rp-card tp-history-row" key={item.id} to={`${paths.history}/${encodeURIComponent(item.id)}?filter=${filter}`} state={clientJourneyState(location)}><div><strong>{item.workout.snapshot?.sessionName || 'Saved workout'}</strong><p>{dateLabel(item.date)} · {item.workout.status === 'completed' ? 'Completed' : 'Partial'}</p><small>{recordedSetsLabel(item.workout)} · {item.coachReview.status === 'reviewed' ? 'Reviewed by Ravi' : 'Awaiting Ravi’s review'}</small></div><ChevronRight size={20} /></Link>)}
    {!!records.length && !records.some(item => filter === 'all' || item.workout.status === filter) && <p role="status" className="rp-empty">No saved workouts match this filter.</p>}
  </div>
  const { workout, coachReview } = record
  const program = workout.snapshot
  const exercises = program?.exercises || Object.keys(workout.logs).map(id => ({ id, name: `Exercise ${id}` }))
  const back = clientPageOrigin(location.state?.returnTo, location.pathname, `${paths.history}?filter=${filter}`)
  return <div className="rp-page rp-stack tp-training"><Link className="rp-link" to={back.path} state={{ ...location.state?.returnState, restoreScroll: true }}><ArrowLeft size={17} />Back to {back.label}</Link><TrainingHeader title={program?.sessionName || 'Saved workout'} contextualBack={false}><p>{dateLabel(record.date)} · {workout.status === 'completed' ? 'Completed' : 'Partial'}{program ? ` · Week ${program.week}` : ''}</p></TrainingHeader>
    {program ? <section className="rp-card rp-stack"><h2>Prescription at the time</h2><strong>{program.name}</strong><p>{program.phase} · {program.duration} min</p><p>{program.why}</p><p>{program.coachNote}</p></section> : <p className="rp-notice">This older save has no original prescription snapshot. Its actual entries are retained, without borrowing the current plan.</p>}
    <details className="rp-card"><summary>Starting readiness & preparation</summary>{Object.entries(workout.readiness || {}).map(([key, value]) => <p key={key}>{key[0].toUpperCase() + key.slice(1)}: {value}/5</p>)}<p>Warm-up: {workout.warmupDone ? 'Recorded complete' : 'Not marked'} · Cool-down: {workout.cooldownDone ? 'Recorded complete' : 'Not marked'}</p></details>
    {exercises.map(exercise => <section className="rp-card rp-stack" key={exercise.id}><h2>{exercise.name}</h2>{program && <><p>Planned: {prescriptionLabel(exercise)}</p><p className="rp-muted text-sm">{exercise.instructions}</p><button className="rp-link" type="button" onClick={() => setParams(current => { const next = new URLSearchParams(current); next.set('guide', `session:${exercise.id}`); return next }, { state: location.state })}>Exercise guide from this workout</button></>}<ul className="rp-saved-sets">{(workout.logs[exercise.id] || []).map((set, index) => <li key={index}><strong>Set {index + 1}</strong><span>{set.reps || '—'} reps · {set.load === '' ? '—' : set.load} kg</span><small>{set.skipped ? 'Skipped' : set.done ? 'Done' : 'Not done'} · RIR: {rirLabel(set.rir)}</small></li>)}</ul></section>)}
    <section className="rp-card rp-stack"><h2>Feedback & coach review</h2><p>Effort: {workout.feedback.effort}</p><p>{workout.feedback.note || 'No additional note recorded.'}</p>{workout.feedback.discomfort && <p className="rp-notice">You flagged discomfort. Speak to Ravi in person before progressing; do not wait for a message if you need help now.</p>}<strong>{coachReview.status === 'reviewed' ? 'Reviewed by Ravi' : 'Awaiting Ravi’s review'}</strong>{coachReview.status === 'reviewed' ? <p>{coachReview.note}</p> : <p>Your feedback is saved for Ravi to review at your next check-in.</p>}<CoachLink className="rp-secondary">Discuss this workout with Ravi</CoachLink></section>
    {params.get('guide') && !guide && <p className="rp-notice" role="status">This saved exercise guide is unavailable. <button className="rp-link" type="button" onClick={closeGuide}>Close guide</button></p>}
    <ExerciseReference entry={guide} onClose={closeGuide} context="Your prescription at the time of this workout" returnLabel="Back to saved workout" />
  </div>
}
