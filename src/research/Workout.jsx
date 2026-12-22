import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Info, PlayCircle } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import MethodInfo from './MethodInfo'
import { nextOpenSet, rirLabel, rirOptions, supportsRir } from './mobileTasks'
import { firstOpenSet, restNextSet, restPosition } from './workoutFlow'
import { exerciseLibrary } from './exerciseReferences'
import ExerciseReference from './ExerciseReference'
import { trainingSchedule, workoutRecord } from './trainingProduct'
import { clientJourneyState, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'
import TrainingNavigation from './TrainingNavigation'
import './workout.css'

const readinessFields = [
  ['sleep', 'Sleep', 'Poor', 'Restful'], ['energy', 'Energy', 'Low', 'High'],
  ['mood', 'Mood', 'Low', 'Positive'], ['stress', 'Stress', 'Very stressed', 'Calm'],
  ['soreness', 'Muscle comfort', 'Very sore', 'Comfortable'],
]
const timeLabel = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export default function Workout() {
  const { member, dispatch, today } = useResearch()
  return member ? <MemberWorkout key={`${member.id}:${today}`} member={member} today={today} dispatch={dispatch} /> : null
}

export function MemberWorkout({ member, today, dispatch }) {
  const { workout } = member
  const finished = ['completed', 'partial'].includes(workout.status)
  const active = workout.status === 'active'
  const program = workout.snapshot || (!finished ? member.program : null)
  const exercises = program?.exercises || []
  const index = Math.max(0, Math.min(workout.currentExercise || 0, (exercises.length || (finished ? Object.keys(workout.logs).length : 0)) - 1))
  const exercise = exercises[index]
  const draft = workout.draft
  const setIndex = Math.max(0, Math.min(draft.currentSet || 0, (exercise?.sets || 1) - 1))
  const log = workout.logs[exercise?.id]?.[setIndex] || { reps: '', load: '', done: false, skipped: false }
  const panel = draft.panel || 'log'
  const [about, setAbout] = useState(false)
  const editingRest = draft.editingRest || false
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const references = exerciseLibrary(program)
  const reference = references.find(item => item.key === `session:${exercise?.id}`)
  const guideKey = params.get('guide')
  const guide = references.find(item => item.key === guideKey)
  const [now, setNow] = useState(Date.now)
  const [error, setError] = useState('')
  const allSets = Object.values(workout.logs).flat()
  const done = allSets.filter(set => set.done && !set.skipped).length
  const skipped = allSets.filter(set => set.skipped).length
  const remaining = workout.restUntil ? Math.max(0, Math.ceil((workout.restUntil - now) / 1000)) : draft.pausedRest || 0
  const paused = !workout.restUntil && draft.pausedRest != null
  const resting = (remaining > 0 || paused) && !editingRest
  const hasRest = remaining > 0 || paused
  const origin = program ? restPosition(program, workout) : null
  const originExercise = exercises[origin?.index]
  const next = program ? hasRest ? restNextSet(program, workout) : nextOpenSet(program, workout.logs, index, setIndex) : null
  useEffect(() => {
    const main = document.getElementById('research-content')
    if (main) main.scrollTop = 0
    document.querySelector('.rp-log-body')?.scrollTo(0, 0)
  }, [panel, index, setIndex, resting, finished])

  function send(type, payload = {}) {
    try { dispatch({ type, memberId: member.id, ...payload }); setError(''); return true }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'This change could not be saved.'); return false }
  }
  const patch = update => send('SET_WORKOUT', { patch: update })
  const patchDraft = update => patch({ draft: { ...draft, ...update } })
  const setPanel = value => patchDraft({ panel: value })
  const setEditingRest = value => patchDraft({ editingRest: value })
  const updateLog = update => send('UPDATE_LOG', { exerciseId: exercise.id, setIndex, patch: update })
  function closeGuide() {
    if (location.state?.workoutGuide) navigate(-1)
    else setParams(current => { const next = new URLSearchParams(current); next.delete('guide'); return next }, { replace: true, state: location.state })
  }
  function openGuide() {
    const next = new URLSearchParams(params)
    next.set('guide', reference.key)
    navigate({ pathname: location.pathname, search: `?${next}` }, { state: { ...location.state, workoutGuide: true } })
  }
  function selectExercise(position) {
    patch({
      currentExercise: position,
      restOrigin: hasRest ? origin : null,
      draft: { ...draft, currentSet: firstOpenSet(exercises[position], workout.logs) },
    })
  }
  useEffect(() => {
    if (!workout.restUntil || finished) return undefined
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [workout.restUntil, finished])

  function startRest(seconds, restFrom = { index, set: setIndex }) {
    if (patch({
      restUntil: Date.now() + seconds * 1000,
      restOrigin: restFrom,
      draft: { ...draft, pausedRest: null, editingRest: false },
    })) setNow(Date.now())
  }
  function markDone() {
    if (!updateLog({ done: true, skipped: false })) return
    if (hasRest && origin.index === index && origin.set === setIndex) setEditingRest(false)
    else if (exercise.restSeconds > 0) startRest(exercise.restSeconds)
  }
  function advance() {
    patch({
      currentExercise: next ? next.index : index, restUntil: null, restOrigin: null,
      draft: { ...draft, currentSet: next ? next.set : setIndex, pausedRest: null, editingRest: false, panel: next ? 'log' : 'finish' },
    })
  }
  function finish(event) {
    event.preventDefault()
    send('FINISH_WORKOUT', { feedback: { effort: draft.effort, note: draft.note.trim(), discomfort: draft.discomfort } })
  }
  const progress = <div className="rp-session-meter"><progress className="rp-progress" max={Math.max(1, allSets.length)} value={done} aria-label={`${done} of ${allSets.length} sets done`} /><span>{done}/{allSets.length} done · {skipped} skipped</span></div>

  if (!finished && !active && (!member.hasPlan || member.restDay || !exercises.length || !trainingSchedule(member, today).some(item => item.date === today))) return <div className="rp-page rp-stack rp-task-page"><h1>{member.restDay ? 'Rest day' : !member.hasPlan ? 'Your first workout starts with Ravi' : 'Nothing scheduled for today'}</h1><p>{member.restDay ? 'Follow your agreed recovery plan. There is no workout to make up here.' : !member.hasPlan ? 'Meet Ravi to agree your first session and starting loads.' : 'Browse your plan and choose a date in your training calendar.'}</p><ClientBackLink fallback="/experience/training" /><Link className="rp-secondary" to="/experience/training/calendar" state={clientJourneyState(location)}>Training calendar</Link><Link className="rp-link" to={messagesPath} state={clientJourneyState(location)}>Message Ravi</Link><Link className="rp-secondary" to="/experience/training/library" state={clientJourneyState(location)}>Exercise library & videos</Link></div>

  return <div className={`rp-page rp-stack rp-task-page rp-workout rp-connected-workout${active && panel === 'log' ? resting ? ' is-resting' : ' is-logging' : ''}`}>
    <header className="rp-compact-heading rp-session-header"><div><ClientBackLink fallback="/experience/training" className="rp-session-return" /><h1>{program?.sessionName || 'Saved workout'}</h1><p className="rp-muted text-xs">{finished ? 'Saved training record' : `${program.duration} min planned · Week ${program.week} of ${program.totalWeeks}`}</p></div><div className="rp-workout-tools"><Link className="rp-link" to="/experience/training/library" state={clientJourneyState(location)}><BookOpen size={18} aria-hidden="true" /> Library</Link><button className="rp-icon-button" type="button" aria-label="Session plan and coach instructions" onClick={() => setAbout(true)}><Info size={20} /></button></div></header>
    <TrainingNavigation />
    {error && <p className="rp-error" role="alert">{error}</p>}
    {guideKey && !guide && <p className="rp-notice" role="status">This exercise guide is unavailable. Your workout is unchanged. <button className="rp-link" type="button" onClick={closeGuide}>Close guide</button></p>}
    {(active || finished) && progress}
    {!active && !finished && <form className="rp-stack" onSubmit={event => { event.preventDefault(); send('START_WORKOUT', { readiness: draft.readiness }) }}>
      <h2>Quick check-in</h2><p className="rp-muted text-xs">1 = lower comfort · 5 = feeling better. No load changes are made.</p>
      <div className="rp-readiness">{readinessFields.map(([key, label, low, high]) => <fieldset key={key}><legend>{label} <small>{low} → {high}</small></legend><div>{[1, 2, 3, 4, 5].map(value => <button key={value} type="button" aria-label={`${label}: ${value} of 5`} aria-pressed={draft.readiness[key] === value} onClick={() => patchDraft({ readiness: { ...draft.readiness, [key]: value } })}>{value}</button>)}</div></fieldset>)}</div>
      <button className="rp-button rp-task-action" type="submit">Continue to warm-up</button>
    </form>}
    {active && <>
      <nav className="rp-choice-row rp-workout-stages" aria-label="Workout tasks">{[['prepare', 'Warm-up'], ['log', 'Sets'], ['finish', 'Finish']].map(([id, label], position) => <button key={id} type="button" aria-pressed={panel === id} onClick={() => setPanel(id)}><span aria-hidden="true">{id === 'prepare' && workout.warmupDone ? <Check size={12} /> : position + 1}</span>{label}</button>)}</nav>
      {panel === 'prepare' && <section className="rp-stack rp-warmup-panel" aria-labelledby="warmup-title">
        <div className="rp-stage-heading"><p className="rp-workout-eyebrow">{done || skipped ? 'Your session warm-up' : 'Before your first set'}</p><h2 id="warmup-title">Ease into your workout</h2><p>Follow the warm-up Ravi has set for this session.</p></div>
        <ol className="rp-preparation-list">{program.warmup?.length ? program.warmup.map((step, position) => <li key={position}><span aria-hidden="true">{String(position + 1).padStart(2, '0')}</span><p>{step}</p></li>) : <li><p>No warm-up notes yet. Check your preparation with Ravi.</p></li>}</ol>
        {workout.warmupDone && <div className="rp-warmup-recorded"><span><Check size={15} aria-hidden="true" />Warm-up marked complete</span><button className="rp-link" type="button" onClick={() => patch({ warmupDone: false })}>Undo</button></div>}
        <div className="rp-warmup-next"><p className="rp-workout-eyebrow">{done || skipped || index || setIndex ? 'Back to your selected exercise' : 'First up when you’re ready'}</p><strong>{exercise.name}</strong><p>{exercise.sets} sets × {exercise.reps} reps · {exercise.unit === 'bodyweight' ? 'Bodyweight' : `${exercise.load} kg`} planned</p>{reference && <button type="button" className="rp-link" onClick={openGuide}><PlayCircle size={17} aria-hidden="true" />View exercise guide</button>}</div>
        <button type="button" className="rp-button" onClick={() => patch({ warmupDone: true, draft: { ...draft, panel: 'log' } })}>{workout.warmupDone ? 'Continue to sets' : 'Warm-up done · start sets'}<ArrowRight size={17} aria-hidden="true" /></button>
        <button type="button" className="rp-link rp-warmup-skip" onClick={() => setPanel('log')}>Go to sets without marking warm-up</button>
      </section>}
      {panel === 'log' && <>
        {resting ? <><section className="rp-rest-screen rp-stack" aria-label="Rest timer" tabIndex={0}>
          <p>Rest after {originExercise.name} · Set {origin.set + 1}</p>
          <strong className="rp-rest-clock" role="timer" aria-label={paused ? 'Rest paused' : 'Rest remaining'}>{timeLabel(remaining)}</strong>
          <p className="rp-muted">{paused ? 'Paused' : 'Time before your next set'}</p>
          <label className="rp-field rp-rest-next">Next exercise<select className="rp-input" value={index} onChange={event => selectExercise(Number(event.target.value))}>{exercises.map((item, position) => <option key={item.id} value={position}>{item.name}</option>)}</select></label>
          <p>{next ? `Next: ${exercises[next.index].name} · Set ${next.set + 1} of ${exercises[next.index].sets}` : 'No unfinished sets · ready to review'}</p>
          <div className="rp-resource-row">{paused ? <button className="rp-secondary" type="button" onClick={() => startRest(remaining, origin)}>Resume</button> : <button className="rp-secondary" type="button" onClick={() => patch({ restUntil: null, restOrigin: origin, draft: { ...draft, pausedRest: remaining } })}>Pause</button>}<button className="rp-secondary" type="button" onClick={() => patch({ currentExercise: origin.index, restOrigin: origin, draft: { ...draft, currentSet: origin.set, editingRest: true } })}>Edit resting set</button></div>
          {reference && <button className="rp-link" type="button" onClick={openGuide}><BookOpen size={18} /> Guide · {exercise.name}</button>}
        </section><footer className="rp-workout-footer"><button className="rp-button" type="button" onClick={advance}>{next ? 'End rest · start next set' : 'End rest · review session'}</button></footer></> : <>
          <div className="rp-log-body" role="region" aria-label="Set logging controls" tabIndex={0}>
          <label className="rp-field"><span className="sr-only">Exercise {index + 1} of {exercises.length}</span><select className="rp-input" value={index} onChange={event => selectExercise(Number(event.target.value))}>{exercises.map((item, position) => <option key={item.id} value={position}>{position + 1}. {item.name}</option>)}</select></label>
          <div className="rp-exercise-reference"><p>{exercise.sets} × {exercise.reps} · {exercise.unit === 'bodyweight' ? 'Bodyweight' : `${exercise.load} kg`} planned</p><button className="rp-link" type="button" aria-haspopup="dialog" onClick={openGuide}>{reference?.video.url ? <PlayCircle size={19} /> : <BookOpen size={19} />}{reference?.video.url ? 'Watch demo' : 'Technique'}</button></div>
          <div className="rp-set-tools"><nav className="rp-set-picker" aria-label="Choose a set">{Array.from({ length: exercise.sets }, (_, position) => { const saved = workout.logs[exercise.id]?.[position]; return <button key={position} type="button" aria-pressed={setIndex === position} aria-label={`Set ${position + 1}: ${saved?.done ? 'done' : saved?.skipped ? 'skipped' : 'not done'}`} onClick={() => patchDraft({ currentSet: position })}>{position + 1}{saved?.done ? ' ✓' : saved?.skipped ? ' –' : ''}</button> })}</nav><button type="button" className="rp-link" aria-label="Use planned values" onClick={() => updateLog({ reps: String(exercise.reps), load: String(exercise.load), done: false, skipped: false })}>Use plan</button></div>
          <fieldset className="rp-stack rp-current-set"><legend>Set {setIndex + 1} / {exercise.sets} · {log.done ? 'Done' : log.skipped ? 'Skipped' : 'Actual results'}</legend>
            <div className="rp-resource-row"><label className="rp-field">Actual reps<input className="rp-input" type="number" inputMode="numeric" min="1" max="500" step="1" value={log.reps} placeholder="--" onChange={event => updateLog({ reps: event.target.value, done: false, skipped: false })} /></label><label className="rp-field">Actual load (kg)<input className="rp-input" type="number" inputMode="decimal" min="0" max="500" step="any" value={log.load} placeholder="--" onChange={event => updateLog({ load: event.target.value, done: false, skipped: false })} /></label></div>
            {supportsRir(exercise) && <div className="rp-set-rir"><div className="rp-rir-row"><label className="rp-field">Reps left (RIR) · optional<select className="rp-input" aria-describedby="set-rir-hint" value={log.rir || ''} onChange={event => updateLog({ rir: event.target.value, done: false })}>{rirOptions.map(value => <option key={value} value={value}>{value === '' ? 'Not recorded' : value === 'unsure' ? 'Not sure' : value === '0' ? '0 · none left' : `${value} left`}</option>)}</select></label><MethodInfo id="rir" /></div><p id="set-rir-hint">How many more reps could you do with good form?</p></div>}
            <details className="rp-set-options"><summary><span>Set actions & notes</span><ChevronDown size={16} aria-hidden="true" /></summary><div className="rp-stack">
            <button type="button" className="rp-link rp-skip-set" aria-pressed={log.skipped} onClick={() => updateLog({ skipped: !log.skipped, done: false })}>{log.skipped ? 'Restore set' : 'Skip set'}</button>
            {log.done && <button className="rp-link text-sm" type="button" onClick={() => updateLog({ done: false })}>Reopen completed set</button>}
            <div className="rp-compact-heading"><button className="rp-link text-sm" type="button" onClick={() => startRest(exercise.restSeconds)} disabled={!exercise.restSeconds}>Rest {exercise.restSeconds}s</button>{hasRest && <button className="rp-link text-sm" type="button" onClick={() => setEditingRest(false)}>Timer {timeLabel(remaining)}</button>}</div>
            <p className="rp-muted text-sm">{exercise.instructions}</p><p className="rp-muted text-xs">Previous: {exercise.previous || 'No previous result recorded'}</p>
            </div></details>
          </fieldset>
          </div>
          <footer className="rp-workout-footer">{log.done || log.skipped ? <button type="button" className="rp-button" onClick={advance}>{next ? 'Next unfinished set' : 'Review session'}</button> : <button type="button" className="rp-button" onClick={markDone}>{hasRest && origin.index === index && origin.set === setIndex ? 'Save correction · return to rest' : exercise.restSeconds > 0 ? 'Save set & rest' : 'Save set'}</button>}</footer>
        </>}
      </>}
      {panel === 'finish' && <form className="rp-stack rp-finish-panel" onSubmit={finish}>
        <div className="rp-stage-heading"><p className="rp-workout-eyebrow">Close out your session</p><h2>How did that feel?</h2><p>Share a quick check-in for Ravi’s next review.</p></div><div className="rp-finish-totals"><div><strong>{done}<small>/{allSets.length}</small></strong><span>sets completed</span></div><div><strong>{skipped}</strong><span>sets skipped</span></div></div>{done !== allSets.length && <div className="rp-finish-partial"><p>{allSets.length - done - skipped} sets still unrecorded. Saving now will keep this as a partial workout.</p><button className="rp-link" type="button" onClick={() => setPanel('log')}>Return to sets<ArrowLeft size={15} aria-hidden="true" /></button></div>}
        <details className="rp-cooldown"><summary>Cool-down · {workout.cooldownDone ? 'complete' : 'optional'}<ChevronDown size={16} aria-hidden="true" /></summary><ol className="rp-preparation-list">{program.cooldown?.length ? program.cooldown.map((step, position) => <li key={position}><span aria-hidden="true">{position + 1}</span><p>{step}</p></li>) : <li><p>No cool-down notes yet. Follow the recovery guidance agreed with Ravi.</p></li>}</ol><label className="rp-row"><input type="checkbox" checked={workout.cooldownDone} onChange={event => patch({ cooldownDone: event.target.checked })} />Cool-down complete</label></details>
        <label className="rp-field">Session effort · required<select className="rp-input" value={draft.effort} required onChange={event => patchDraft({ effort: event.target.value })}><option value="">Choose effort</option><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option><option value="very-hard">Very hard</option></select></label>
        <details className="rp-finish-note"><summary>{draft.note ? 'Note for Ravi · added' : 'Add a note for Ravi'}<ChevronDown size={16} aria-hidden="true" /></summary><label className="rp-field">Note for my coach · optional<textarea className="rp-input" rows={2} maxLength={2000} value={draft.note} onChange={event => patchDraft({ note: event.target.value })} /></label></details>
        <label className="rp-row"><input type="checkbox" checked={draft.discomfort} onChange={event => patchDraft({ discomfort: event.target.checked })} /><span>I experienced pain or discomfort.</span></label>
        {draft.discomfort && <p className="rp-notice">Do not push through pain. Speak to your coach in person and seek appropriate help if you need it now.</p>}
        <p className="rp-muted text-xs">Saving ends this workout and sends your feedback for Ravi to review. Saved sets are read-only.</p><button className="rp-button rp-task-action" type="submit">Save {done === allSets.length ? 'completed' : 'partial'} workout</button>
      </form>}
    </>}
    {finished && <section className="rp-card rp-stack" aria-label="Saved workout summary"><h2>{workout.status === 'completed' ? 'Session complete' : 'Partial session saved'}</h2><p className="rp-muted text-sm">{workout.finishedAt ? new Date(workout.finishedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Recording time unavailable'} · Uses the saved prescription, not the next plan.</p><p>Warm-up: {workout.warmupDone ? 'Complete' : 'Not marked'} · Cool-down: {workout.cooldownDone ? 'Complete' : 'Not marked'}</p>
      <label className="rp-field">Saved exercise<select className="rp-input" value={index} onChange={event => patch({ currentExercise: Number(event.target.value) })}>{(exercises.length ? exercises : Object.keys(workout.logs).map(id => ({ id, name: `Exercise ${id}` }))).map((item, position) => <option key={item.id} value={position}>{item.name}</option>)}</select></label>
      {!program && <p className="rp-notice">Original prescription details are unavailable; saved entries are retained.</p>}
      {reference && <button className="rp-link" type="button" onClick={openGuide}><BookOpen size={18} /> Exercise guide · {exercise.name}</button>}
      <ul className="rp-saved-sets">{(workout.logs[exercise?.id || Object.keys(workout.logs)[index]] || []).map((set, position) => <li key={position}><strong>Set {position + 1}</strong><span>{set.reps || '—'} reps · {set.load === '' || set.load == null ? '—' : set.load} kg</span><small>{set.skipped ? 'Skipped' : set.done ? 'Done' : 'Not done'} · RIR: {rirLabel(set.rir)}</small></li>)}</ul>
      <details><summary>Feedback · {workout.feedback.status === 'reviewed' ? 'Reviewed' : 'Pending review'}</summary><p>Session effort: {workout.feedback.effort || 'Not recorded'}</p><p>{workout.feedback.note}</p>{workout.feedback.discomfort && <p>Discomfort flagged.</p>}</details><Link className="rp-button" to={`/experience/training/history/${encodeURIComponent(workoutRecord(member, today).id)}`} state={clientJourneyState(location)}>Review saved workout</Link><Link className="rp-secondary" to={messagesPath} state={clientJourneyState(location)}>Message Ravi</Link><Link className="rp-link" to="/experience/training/history" state={clientJourneyState(location)}>Workout history</Link><Link className="rp-link" to="/experience/training/library" state={clientJourneyState(location)}>Exercise library & videos</Link>
    </section>}
    <ExerciseReference entry={guide} onClose={closeGuide} context={guide?.inSession ? `${guide.key !== reference?.key ? 'Session exercise reference' : panel === 'prepare' ? 'Warm-up · exercise reference' : finished ? 'Saved session' : `Set ${setIndex + 1} of ${exercise?.sets}`}${hasRest ? ' · rest deadline retained' : ''}` : undefined} inWorkout returnLabel={finished ? 'Back to saved session' : panel === 'prepare' ? 'Back to warm-up' : panel === 'finish' ? 'Back to session review' : resting ? 'Back to rest' : 'Back to my set'} />
    <DetailSheet open={about} onClose={() => setAbout(false)} title="Plan & coach instructions"><h3>{program?.name || 'Saved workout'}</h3><p>{program?.why || 'Original plan details are unavailable.'}</p><p>{program?.coachNote}</p>{exercise && <><h3>{exercise.name}</h3><p>{exercise.instructions}</p><p>Previous: {exercise.previous || 'No previous log'}</p></>}<details><summary>Starting check-in</summary>{readinessFields.map(([key, label]) => <p key={key}>{label}: {workout.readiness?.[key] ?? 'Not recorded'}</p>)}</details><p>Actual entries are separate from planned values. Editing an entry reopens its set. No automatic progression or clinical advice is generated.</p></DetailSheet>
  </div>
}
