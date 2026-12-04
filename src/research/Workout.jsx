import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Info } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import MethodInfo from './MethodInfo'
import { nextOpenSet, rirLabel, rirOptions, supportsRir } from './mobileTasks'

const readinessFields = [
  ['sleep', 'Sleep', 'Poor', 'Restful'], ['energy', 'Energy', 'Low', 'High'],
  ['mood', 'Mood', 'Low', 'Positive'], ['stress', 'Stress', 'Very stressed', 'Calm'],
  ['soreness', 'Muscle comfort', 'Very sore', 'Comfortable'],
]
const timeLabel = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export default function Workout() {
  const { member, dispatch, today } = useResearch()
  return member ? <MemberWorkout key={`${member.id}:${today}`} member={member} dispatch={dispatch} /> : null
}

function MemberWorkout({ member, dispatch }) {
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
  const [panel, setPanel] = useState('log')
  const [about, setAbout] = useState(false)
  const [editingRest, setEditingRest] = useState(false)
  const [now, setNow] = useState(Date.now)
  const [error, setError] = useState('')
  const allSets = Object.values(workout.logs).flat()
  const done = allSets.filter(set => set.done && !set.skipped).length
  const skipped = allSets.filter(set => set.skipped).length
  const remaining = workout.restUntil ? Math.max(0, Math.ceil((workout.restUntil - now) / 1000)) : draft.pausedRest || 0
  const paused = !workout.restUntil && draft.pausedRest != null
  const resting = (remaining > 0 || paused) && !editingRest
  const next = program ? nextOpenSet(program, workout.logs, index, setIndex) : null
  useEffect(() => {
    const main = document.getElementById('research-content')
    if (main) main.scrollTop = 0
  }, [panel, index, setIndex, resting, finished])

  function send(type, payload = {}) {
    try { dispatch({ type, memberId: member.id, ...payload }); setError(''); return true }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'This change could not be saved.'); return false }
  }
  const patch = update => send('SET_WORKOUT', { patch: update })
  const patchDraft = update => patch({ draft: { ...draft, ...update } })
  const updateLog = update => send('UPDATE_LOG', { exerciseId: exercise.id, setIndex, patch: update })
  useEffect(() => {
    if (!workout.restUntil || finished) return undefined
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [workout.restUntil, finished])

  function startRest(seconds) {
    if (patch({ restUntil: Date.now() + seconds * 1000, draft: { ...draft, pausedRest: null } })) { setNow(Date.now()); setEditingRest(false) }
  }
  function markDone() {
    if (updateLog({ done: true, skipped: false }) && exercise.restSeconds > 0) startRest(exercise.restSeconds)
  }
  function advance() {
    if (!next) { if (patch({ restUntil: null, draft: { ...draft, pausedRest: null } })) setPanel('finish'); return }
    if (patch({ currentExercise: next.index, restUntil: null, draft: { ...draft, currentSet: next.set, pausedRest: null } })) setEditingRest(false)
  }
  function finish(event) {
    event.preventDefault()
    send('FINISH_WORKOUT', { feedback: { effort: draft.effort, note: draft.note.trim(), discomfort: draft.discomfort } })
  }
  const progress = <div className="rp-session-meter"><progress className="rp-progress" max={Math.max(1, allSets.length)} value={done} aria-label={`${done} of ${allSets.length} sets done`} /><span>{done}/{allSets.length} done · {skipped} skipped</span></div>

  if (!finished && (!member.hasPlan || member.restDay || !exercises.length)) return <div className="rp-page rp-stack rp-task-page"><h1>{member.restDay ? 'Rest day' : 'Plan not assigned'}</h1><p>{member.restDay ? 'Follow your agreed recovery plan. There is no workout to make up here.' : 'Your coach needs to share a session before logging can begin.'}</p><Link className="rp-button" to="/experience/coach">Message my coach</Link><Link className="rp-secondary" to="/experience/training/library">Exercise library & videos</Link></div>

  return <div className="rp-page rp-stack rp-task-page rp-workout">
    <header className="rp-compact-heading"><div><p className="rp-muted text-xs">{finished ? 'Saved training record' : `${program.duration} min · Week ${program.week}/${program.totalWeeks}`}</p><h1>{program?.sessionName || 'Saved workout'}</h1></div><button className="rp-icon-button" type="button" aria-label="Session plan and coach instructions" onClick={() => setAbout(true)}><Info size={20} /></button></header>
    {error && <p className="rp-error" role="alert">{error}</p>}
    {(active || finished) && progress}
    {!active && !finished && <form className="rp-stack" onSubmit={event => { event.preventDefault(); send('START_WORKOUT', { readiness: draft.readiness }) }}>
      <h2>Quick check-in</h2><p className="rp-muted text-xs">1 = lower comfort · 5 = feeling better. No load changes are made.</p>
      <div className="rp-readiness">{readinessFields.map(([key, label, low, high]) => <fieldset key={key}><legend>{label} <small>{low} → {high}</small></legend><div>{[1, 2, 3, 4, 5].map(value => <button key={value} type="button" aria-label={`${label}: ${value} of 5`} aria-pressed={draft.readiness[key] === value} onClick={() => patchDraft({ readiness: { ...draft.readiness, [key]: value } })}>{value}</button>)}</div></fieldset>)}</div>
      <button className="rp-button rp-task-action" type="submit">Start workout</button>
      <Link className="rp-link text-sm" to="/experience/training/library">Exercise library & videos</Link>
    </form>}
    {active && <>
      <nav className="rp-choice-row" aria-label="Workout tasks">{[['prepare', 'Prepare'], ['log', 'Workout'], ['finish', 'Finish']].map(([id, label]) => <button key={id} type="button" aria-pressed={panel === id} onClick={() => setPanel(id)}>{label}</button>)}</nav>
      {panel === 'prepare' && <section className="rp-card rp-stack"><h2>Warm-up</h2><ul className="rp-stack">{program.warmup?.length ? program.warmup.map((step, position) => <li key={position}>{step}</li>) : <li>No notes provided.</li>}</ul><label className="rp-row"><input type="checkbox" checked={workout.warmupDone} onChange={event => patch({ warmupDone: event.target.checked })} />Warm-up complete (optional)</label><button type="button" className="rp-button" onClick={() => setPanel('log')}>Go to workout</button></section>}
      {panel === 'log' && <>
        <label className="rp-field">Exercise {index + 1} of {exercises.length}<select className="rp-input" value={index} onChange={event => { patch({ currentExercise: Number(event.target.value), draft: { ...draft, currentSet: 0 } }); setError('') }}>{exercises.map((item, position) => <option key={item.id} value={position}>{item.name}</option>)}</select></label>
        {resting ? <section className="rp-rest-screen rp-stack" aria-label="Rest timer"><p>Rest · {exercise.name}</p><strong className="rp-rest-clock" role="timer" aria-label={paused ? 'Rest paused' : 'Rest remaining'}>{timeLabel(remaining)}</strong><p className="rp-muted">{paused ? 'Paused' : 'Time before your next set'}</p><div className="rp-resource-row">{paused ? <button className="rp-secondary" type="button" onClick={() => startRest(remaining)}>Resume</button> : <button className="rp-secondary" type="button" onClick={() => patch({ restUntil: null, draft: { ...draft, pausedRest: remaining } })}>Pause</button>}<button className="rp-secondary" type="button" onClick={() => setEditingRest(true)}>Edit / view set</button></div><button className="rp-button rp-task-action" type="button" onClick={advance}>{next ? 'End rest & next set' : 'End rest & review'}</button><Link className="rp-link" to={`/experience/training/library?exercise=${encodeURIComponent(`session:${exercise.id}`)}`}>Demo & technique</Link></section> : <>
          <div className="rp-compact-heading"><p className="text-sm">{exercise.sets} × {exercise.reps} · {exercise.unit === 'bodyweight' ? 'Bodyweight' : `${exercise.load} kg`} planned</p><Link className="rp-link text-sm" to={`/experience/training/library?exercise=${encodeURIComponent(`session:${exercise.id}`)}`}>Demo & technique</Link></div>
          <nav className="rp-set-picker" aria-label="Choose a set">{Array.from({ length: exercise.sets }, (_, position) => { const saved = workout.logs[exercise.id]?.[position]; return <button key={position} type="button" aria-pressed={setIndex === position} aria-label={`Set ${position + 1}: ${saved?.done ? 'done' : saved?.skipped ? 'skipped' : 'not done'}`} onClick={() => patchDraft({ currentSet: position })}>{position + 1}{saved?.done ? ' ✓' : saved?.skipped ? ' –' : ''}</button> })}</nav>
          <fieldset className="rp-stack rp-current-set"><legend>Set {setIndex + 1} / {exercise.sets} · {log.done ? 'Done' : log.skipped ? 'Skipped' : 'Actual results'}</legend>
            <div className="rp-resource-row"><label className="rp-field">Actual reps<input className="rp-input" type="number" inputMode="numeric" min="1" max="500" step="1" value={log.reps} placeholder={String(exercise.reps)} onChange={event => updateLog({ reps: event.target.value, done: false, skipped: false })} /></label><label className="rp-field">Actual load (kg)<input className="rp-input" type="number" inputMode="decimal" min="0" max="500" step="any" value={log.load} placeholder={String(exercise.load)} onChange={event => updateLog({ load: event.target.value, done: false, skipped: false })} /></label></div>
            {supportsRir(exercise) && <div className="rp-rir-row"><label className="rp-field">Reps in reserve · optional<select className="rp-input" value={log.rir || ''} onChange={event => updateLog({ rir: event.target.value, done: false })}>{rirOptions.map(value => <option key={value} value={value}>{value === '' ? 'Not recorded' : value === 'unsure' ? 'Not sure' : value === '0' ? '0 · none left' : `${value} left`}</option>)}</select></label><MethodInfo id="rir" /></div>}
            <div className="rp-resource-row"><button type="button" className="rp-secondary" onClick={() => updateLog({ reps: String(exercise.reps), load: String(exercise.load), done: false, skipped: false })}>Use planned values</button><button type="button" className="rp-secondary rp-tertiary" aria-pressed={log.skipped} onClick={() => updateLog({ skipped: !log.skipped, done: false })}>{log.skipped ? 'Restore set' : 'Skip set'}</button></div>
            {log.done || log.skipped ? <button type="button" className="rp-button rp-task-action" onClick={advance}>{next ? 'Next unfinished set' : 'Review session'}</button> : <button type="button" className="rp-button rp-task-action" onClick={markDone}>Mark set done</button>}
            {log.done && <button className="rp-link text-sm" type="button" onClick={() => updateLog({ done: false })}>Reopen completed set</button>}
          </fieldset>
          <div className="rp-compact-heading"><button className="rp-link text-sm" type="button" onClick={() => startRest(exercise.restSeconds)} disabled={!exercise.restSeconds}>Rest {exercise.restSeconds}s</button>{(remaining > 0 || paused) && <button className="rp-link text-sm" type="button" onClick={() => setEditingRest(false)}>Timer {timeLabel(remaining)}</button>}<button className="rp-link text-sm" type="button" onClick={() => setAbout(true)}>Instructions</button></div>
        </>}
      </>}
      {panel === 'finish' && <form className="rp-stack" onSubmit={finish}>
        <h2>Review & finish</h2><p className="rp-notice text-sm">{done === allSets.length ? 'All sets recorded.' : `${allSets.length - done} sets not completed. This will be saved as partial.`} Saved sessions are read-only.</p>
        <details><summary>Cool-down · optional</summary><ul>{program.cooldown?.map((step, position) => <li key={position}>{step}</li>)}</ul><label className="rp-row"><input type="checkbox" checked={workout.cooldownDone} onChange={event => patch({ cooldownDone: event.target.checked })} />Cool-down complete</label></details>
        <label className="rp-field">Session effort · required<select className="rp-input" value={draft.effort} required onChange={event => patchDraft({ effort: event.target.value })}><option value="">Choose effort</option><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option><option value="very-hard">Very hard</option></select></label>
        <label className="rp-field">Note for my coach · optional<textarea className="rp-input" rows={2} maxLength={2000} value={draft.note} onChange={event => patchDraft({ note: event.target.value })} /></label>
        <label className="rp-row"><input type="checkbox" checked={draft.discomfort} onChange={event => patchDraft({ discomfort: event.target.checked })} /><span>I experienced pain or discomfort.</span></label>
        {draft.discomfort && <p className="rp-notice">Do not push through pain. This demo is not monitored for urgent concerns; seek appropriate professional help.</p>}
        <p className="rp-muted text-xs">Feedback stays pending until the simulated coach reviews it.</p><button className="rp-button rp-task-action" type="submit">Save {done === allSets.length ? 'completed' : 'partial'} session & share</button>
      </form>}
    </>}
    {finished && <section className="rp-card rp-stack" aria-label="Saved workout summary"><h2>{workout.status === 'completed' ? 'Session complete' : 'Partial session saved'}</h2><p className="rp-muted text-sm">{workout.finishedAt} · Uses the saved prescription, not the next plan.</p><p>Warm-up: {workout.warmupDone ? 'Complete' : 'Not marked'} · Cool-down: {workout.cooldownDone ? 'Complete' : 'Not marked'}</p>
      <label className="rp-field">Saved exercise<select className="rp-input" value={index} onChange={event => patch({ currentExercise: Number(event.target.value) })}>{(exercises.length ? exercises : Object.keys(workout.logs).map(id => ({ id, name: `Exercise ${id}` }))).map((item, position) => <option key={item.id} value={position}>{item.name}</option>)}</select></label>
      {!program && <p className="rp-notice">Original prescription details are unavailable; saved entries are retained.</p>}
      <ul className="rp-saved-sets">{(workout.logs[exercise?.id || Object.keys(workout.logs)[index]] || []).map((set, position) => <li key={position}><strong>Set {position + 1}</strong><span>{set.reps || '—'} reps · {set.load === '' || set.load == null ? '—' : set.load} kg</span><small>{set.skipped ? 'Skipped' : set.done ? 'Done' : 'Not done'} · RIR: {rirLabel(set.rir)}</small></li>)}</ul>
      <details><summary>Feedback · {workout.feedback.status === 'reviewed' ? 'Reviewed' : 'Pending review'}</summary><p>Session effort: {workout.feedback.effort || 'Not recorded'}</p><p>{workout.feedback.note}</p>{workout.feedback.discomfort && <p>Discomfort flagged.</p>}</details><Link className="rp-button" to="/experience/coach">Message my coach</Link><Link className="rp-link" to="/experience/training/library">Exercise library & videos</Link>
    </section>}
    <DetailSheet open={about} onClose={() => setAbout(false)} title="Plan & coach instructions"><h3>{program?.name || 'Saved workout'}</h3><p>{program?.why || 'Original plan details are unavailable.'}</p><p>{program?.coachNote}</p>{exercise && <><h3>{exercise.name}</h3><p>{exercise.instructions}</p><p>Previous: {exercise.previous || 'No previous log'}</p></>}<details><summary>Starting check-in</summary>{readinessFields.map(([key, label]) => <p key={key}>{label}: {workout.readiness?.[key] ?? 'Not recorded'}</p>)}</details><p>Actual entries are separate from planned values. Editing an entry reopens its set. No automatic progression or clinical advice is generated.</p></DetailSheet>
  </div>
}
