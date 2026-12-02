import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useResearch } from './ResearchContext';

const readinessFields = [
  ['sleep', 'Sleep', 'Poor', 'Restful'],
  ['energy', 'Energy', 'Low', 'High'],
  ['mood', 'Mood', 'Low', 'Positive'],
  ['stress', 'Stress', 'Very stressed', 'Calm'],
  ['soreness', 'Muscle comfort', 'Very sore', 'Comfortable'],
];

function validSet(log) {
  return Boolean(
    log &&
    String(log.reps).trim() !== '' &&
    String(log.load).trim() !== '' &&
    Number.isInteger(Number(log.reps)) &&
    Number(log.reps) > 0 &&
    Number(log.reps) <= 500 &&
    Number.isFinite(Number(log.load)) &&
    Number(log.load) >= 0 &&
    Number(log.load) <= 500
  );
}

function timeLabel(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function Workout() {
  const { member, dispatch, today } = useResearch();
  if (!member) return null;
  return <MemberWorkout key={`${member.id}:${today}`} member={member} dispatch={dispatch} />;
}

function MemberWorkout({ member, dispatch }) {
  const { workout } = member;
  const finished = workout.status === 'completed' || workout.status === 'partial';
  const program = workout.snapshot || (!finished ? member.program : null);
  const draft = workout.draft;
  const [now, setNow] = useState(Date.now);
  const [errors, setErrors] = useState({});
  const [confirmFinish, setConfirmFinish] = useState(false);
  const [actionError, setActionError] = useState('');
  const headingRef = useRef(null);
  const finishRef = useRef(null);
  const exercises = program?.exercises || [];
  const index = Math.max(0, Math.min(workout.currentExercise || 0, exercises.length - 1));
  const exercise = exercises[index];
  const active = workout.status === 'active';
  const savedExercises = Object.entries(workout.logs);
  const sessionSets = finished
    ? savedExercises.flatMap(([, logs]) => logs)
    : exercises.flatMap((item) => Array.from({ length: item.sets }, (_, setIndex) => workout.logs[item.id]?.[setIndex]));
  const total = sessionSets.length;
  const counts = sessionSets.reduce((result, log) => {
    if (log?.done && !log.skipped && validSet(log)) result.done += 1;
    else if (log?.skipped) result.skipped += 1;
    return result;
  }, { done: 0, skipped: 0 });
  const missing = total - counts.done - counts.skipped;
  const remaining = workout.restUntil
    ? Math.max(0, Math.ceil((workout.restUntil - now) / 1000))
    : draft.pausedRest;
  const paused = !workout.restUntil && draft.pausedRest != null;

  const send = (type, payload = {}) => {
    try {
      dispatch({ type, memberId: member.id, ...payload });
      setActionError('');
      return true;
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'This change could not be saved. Please try again.');
      return false;
    }
  };
  const patchWorkout = (patch) => send('SET_WORKOUT', { patch });
  const setDraft = (update) => patchWorkout({
    draft: typeof update === 'function' ? update(draft) : update,
  });

  useEffect(() => {
    if (!workout.restUntil || finished) return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [workout.restUntil, finished]);

  useEffect(() => {
    if (confirmFinish) finishRef.current?.focus();
  }, [confirmFinish]);

  function startRest(seconds) {
    if (!patchWorkout({ restUntil: Date.now() + seconds * 1000, draft: { ...draft, pausedRest: null } })) return;
    setNow(Date.now());
  }

  function clearRest() {
    if (!patchWorkout({ restUntil: null, draft: { ...draft, pausedRest: null } })) return false;
    return true;
  }

  function updateSet(item, setIndex, patch) {
    if (!send('UPDATE_LOG', { exerciseId: item.id, setIndex, patch })) return false;
    setConfirmFinish(false);
    return true;
  }

  function toggleDone(item, setIndex, log) {
    const errorKey = `${item.id}-${setIndex}`;
    if (log.done) {
      updateSet(item, setIndex, { done: false });
      return;
    }
    if (!validSet(log)) {
      setErrors((current) => ({ ...current, [errorKey]: 'Enter whole repetitions from 1 to 500 and a load from 0 to 500 kg before marking this set done.' }));
      return;
    }
    setErrors((current) => ({ ...current, [errorKey]: '' }));
    if (!updateSet(item, setIndex, { done: true, skipped: false })) return;
    if (item.restSeconds > 0) startRest(item.restSeconds);
  }

  function moveExercise(next) {
    if (!patchWorkout({ currentExercise: next })) return;
    setErrors({});
    requestAnimationFrame(() => headingRef.current?.focus());
  }

  function finishWorkout(event) {
    event.preventDefault();
    if (!draft.effort) return;
    const saved = send('FINISH_WORKOUT', {
      feedback: { effort: draft.effort, note: draft.note.trim(), discomfort: draft.discomfort },
    });
    if (!saved) return;
    setDraft((current) => ({ ...current, pausedRest: null }));
    setConfirmFinish(false);
  }

  if (!finished && (!member.hasPlan || member.restDay || !exercises.length)) {
    return (
      <div className="rp-page rp-stack">
        <p className="rp-eyebrow">Your training</p>
        <h1 className="text-3xl font-semibold">{member.restDay ? 'A day to recover' : 'Your next session is not ready yet'}</h1>
        <section className="rp-card rp-empty rp-stack">
          <h2 className="text-xl font-semibold">{member.restDay ? 'No workout scheduled today' : 'No workout to log today'}</h2>
          <p>{member.restDay ? 'There is no session to complete or make up here today. Your coach can help with questions about your schedule.' : 'Your coach needs to share a session before you can begin logging. Nothing is missing from your workout history.'}</p>
          <Link className="rp-button inline-flex min-h-11 items-center justify-center" to="/experience/coach">Message your coach</Link>
          <Link className="rp-secondary inline-flex min-h-11 items-center justify-center" to="/experience">Back to home</Link>
        </section>
        <p className="rp-muted text-sm">Fictional research prototype — not real coaching or medical advice.</p>
      </div>
    );
  }

  return (
    <div className="rp-page rp-stack text-base">
      <header className="rp-stack">
        <p className="rp-eyebrow">{finished ? 'Your saved training record' : `${program.name} · Week ${program.week} of ${program.totalWeeks}`}</p>
        <div className="rp-row flex-wrap justify-between gap-3">
          <h1 className="text-3xl font-semibold">{program?.sessionName || 'Saved workout'}</h1>
          <span className="rp-pill">{finished ? (workout.status === 'completed' ? 'Completed' : 'Partially completed') : active ? 'In progress' : 'Ready when you are'}</span>
        </div>
        {program && <>
          {finished && <p className="rp-muted">{program.name} · Week {program.week} of {program.totalWeeks}</p>}
          <p className="rp-muted">{program.phase} · {program.duration}{typeof program.duration === 'number' ? ' minutes' : ''}</p>
          {active ? <details>
            <summary className="min-h-11 cursor-pointer py-3 font-medium">Session purpose and coach note</summary>
            <div className="rp-stack">
              {program.why && <p>{program.why}</p>}
              {program.coachNote && <div className="rp-notice"><strong>From your coach</strong><p>{program.coachNote}</p></div>}
            </div>
          </details> : <>
            {program.why && <p>{program.why}</p>}
            {program.coachNote && <div className="rp-notice"><strong>From your coach</strong><p>{program.coachNote}</p></div>}
          </>}
        </>}
        {finished && workout.finishedAt && <p className="rp-muted">Saved at {workout.finishedAt}</p>}
      </header>

      {actionError && <p className="rp-error" role="alert">{actionError}</p>}

      {!active && !finished && (
        <form className="rp-card rp-stack" onSubmit={(event) => {
          event.preventDefault();
          send('START_WORKOUT', { readiness: draft.readiness });
        }}>
          <h2 className="text-xl font-semibold">How are you arriving today?</h2>
          <p className="rp-muted">All scales run from 1 to 5; higher means feeling better. This check-in adds context for your coach. It does not change your prescribed loads or provide medical advice.</p>
          <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
          {readinessFields.map(([key, label, low, high]) => (
            <label className="rp-field block min-w-0" key={key} htmlFor={`readiness-${key}`}>
              <span className="font-medium">{label}</span>
              <select id={`readiness-${key}`} className="rp-input min-h-11 w-full min-w-0 px-2 text-sm" required value={draft.readiness[key] ?? ''}
                onChange={(event) => setDraft((current) => ({ ...current, readiness: { ...current.readiness, [key]: event.target.value === '' ? '' : Number(event.target.value) } }))}>
                <option value="">Choose a rating</option>
                {[1, 2, 3, 4, 5].map((rating) => <option key={rating} value={rating}>{rating}{rating === 1 ? ` · ${low}` : rating === 5 ? ` · ${high}` : ''}</option>)}
              </select>
            </label>
          ))}
          </div>
          <button className="rp-button min-h-11" type="submit">Start workout</button>
          <Link className="rp-secondary inline-flex min-h-11 items-center justify-center" to="/experience/coach">Need support? Message your coach</Link>
        </form>
      )}

      {(active || finished) && (
        <section className="rp-card rp-stack" aria-label="Session progress">
          <div className="rp-row flex-wrap justify-between gap-2"><h2 className="text-xl font-semibold">Session progress</h2><strong>{counts.done} / {total} sets done</strong></div>
          <progress className="rp-progress h-3 w-full" value={counts.done} max={Math.max(1, total)} aria-label={`${counts.done} of ${total} sets completed`} />
          <p className="rp-muted text-sm">{counts.skipped} skipped · {missing} not done. Skipped sets make this a partial session.</p>
          {workout.readiness && <details><summary className="min-h-11 cursor-pointer py-3 font-medium">Your starting check-in</summary><ul className="rp-stack">{readinessFields.map(([key, label]) => <li key={key}>{label}: {workout.readiness[key]} / 5</li>)}</ul></details>}
        </section>
      )}

      {active && (
        <>
          <details className="rp-card">
            <summary className="min-h-11 cursor-pointer py-3 font-semibold">Warm-up · {workout.warmupDone ? 'Complete' : 'Not marked complete'} <span className="rp-muted text-sm font-normal">· Optional</span></summary>
            <div className="rp-stack">
            {program.warmup?.length > 0 ? <ul className="list-disc space-y-2 pl-5">{program.warmup.map((step, position) => <li key={position}>{step}</li>)}</ul> : <p className="rp-muted">No warm-up notes provided.</p>}
            <label className="flex min-h-11 cursor-pointer items-center gap-3"><input className="h-5 w-5" type="checkbox" checked={workout.warmupDone} onChange={(event) => patchWorkout({ warmupDone: event.target.checked })} />Warm-up complete</label>
            </div>
          </details>

          <section className="rp-card rp-stack" aria-label="Exercise log">
            <p className="rp-eyebrow">Exercise {index + 1} of {exercises.length}</p>
            <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold">{exercise.name}</h2>
            <p><strong>Prescribed:</strong> {exercise.sets} sets × {exercise.reps} reps · {exercise.unit === 'bodyweight' ? 'Bodyweight' : `${exercise.load} kg`}</p>
            <p className="rp-muted"><strong>Previous:</strong> {exercise.previous || 'No previous log yet'}</p>
            <details><summary className="min-h-11 cursor-pointer py-3 font-medium">Exercise instructions</summary><p className="whitespace-pre-line">{exercise.instructions || 'No additional instructions. Ask your coach if anything is unclear.'}</p></details>
            <p className="rp-muted text-sm">Record what you actually did. For bodyweight, use 0 kg unless recording added load. Editing a completed set reopens it; mark it done again when ready.</p>
            {Array.from({ length: exercise.sets }, (_, setIndex) => {
              const log = workout.logs[exercise.id]?.[setIndex] || { reps: '', load: '', done: false, skipped: false };
              const id = `${exercise.id}-${setIndex}`;
              const repsInvalid = log.reps !== '' && (!Number.isInteger(Number(log.reps)) || Number(log.reps) <= 0 || Number(log.reps) > 500);
              const loadInvalid = log.load !== '' && (!Number.isFinite(Number(log.load)) || Number(log.load) < 0 || Number(log.load) > 500);
              const error = errors[id] || (repsInvalid || loadInvalid ? 'Use whole repetitions from 1 to 500 and a load from 0 to 500 kg.' : '');
              return (
                <fieldset key={id} className="rounded-xl border border-current/20 p-4">
                  <legend className="px-2 font-semibold">Set {setIndex + 1} · {log.skipped ? 'Skipped' : log.done ? 'Done' : 'Not done'}</legend>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="rp-field" htmlFor={`${id}-reps`}>Actual reps
                      <input id={`${id}-reps`} className="rp-input min-h-11 w-full" type="number" inputMode="numeric" min="1" max="500" step="1" value={log.reps} placeholder={String(exercise.reps)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
                        onChange={(event) => { setErrors((current) => ({ ...current, [id]: '' })); updateSet(exercise, setIndex, { reps: event.target.value, done: false, skipped: false }); }} />
                    </label>
                    <label className="rp-field" htmlFor={`${id}-load`}>Actual load (kg)
                      <input id={`${id}-load`} className="rp-input min-h-11 w-full" type="number" inputMode="decimal" min="0" max="500" step="any" value={log.load} placeholder={String(exercise.load)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
                        onChange={(event) => { setErrors((current) => ({ ...current, [id]: '' })); updateSet(exercise, setIndex, { load: event.target.value, done: false, skipped: false }); }} />
                    </label>
                  </div>
                  {error && <p className="rp-error mt-2 text-sm" id={`${id}-error`} role="alert">{error}</p>}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button className="rp-button col-span-2 min-h-11 min-w-0 whitespace-normal" type="button" aria-pressed={log.done} onClick={() => toggleDone(exercise, setIndex, log)}>{log.done ? 'Undo done' : 'Mark set done'}</button>
                    <button className="rp-secondary min-h-11 min-w-0 whitespace-normal" type="button" onClick={() => { setErrors((current) => ({ ...current, [id]: '' })); updateSet(exercise, setIndex, { reps: String(exercise.reps), load: String(exercise.load), done: false, skipped: false }); }}>Use prescribed values</button>
                    <button className="rp-secondary min-h-11 min-w-0 whitespace-normal" type="button" aria-pressed={log.skipped} onClick={() => { setErrors((current) => ({ ...current, [id]: '' })); updateSet(exercise, setIndex, { skipped: !log.skipped, done: false }); }}>{log.skipped ? 'Restore set' : 'Skip set'}</button>
                  </div>
                </fieldset>
              );
            })}
            <nav className="grid grid-cols-2 gap-3" aria-label="Move between exercises">
              <button className="rp-secondary min-h-11 disabled:opacity-40" type="button" disabled={index === 0} onClick={() => moveExercise(index - 1)}>← Previous exercise</button>
              <button className="rp-secondary min-h-11 disabled:opacity-40" type="button" disabled={index === exercises.length - 1} onClick={() => moveExercise(index + 1)}>Next exercise →</button>
            </nav>
          </section>

          <section className="rp-card rp-stack" aria-label="Rest timer">
            <h2 className="text-xl font-semibold">Rest timer</h2>
            <p className="rp-muted">Suggested rest for {exercise.name}: {exercise.restSeconds} seconds. The timer is optional.</p>
            {(workout.restUntil || paused) ? (
              <>
                <p className="text-4xl font-semibold tabular-nums" role="timer" aria-label={paused ? 'Rest paused' : 'Rest remaining'}>{timeLabel(remaining || 0)} <span className="text-base font-normal">{paused ? 'paused' : remaining === 0 ? 'Rest finished' : 'remaining'}</span></p>
                <div className="grid grid-cols-2 gap-3">
                  {paused ? <button className="rp-secondary min-h-11" type="button" onClick={() => startRest(draft.pausedRest)}>Resume rest</button> : <button className="rp-secondary min-h-11" type="button" disabled={remaining === 0} onClick={() => {
                    const seconds = Math.max(0, Math.ceil((workout.restUntil - Date.now()) / 1000));
                    patchWorkout({ restUntil: null, draft: { ...draft, pausedRest: seconds } });
                  }}>Pause rest</button>}
                  <button className="rp-secondary min-h-11" type="button" onClick={clearRest}>{remaining === 0 ? 'Dismiss timer' : 'Skip rest'}</button>
                </div>
              </>
            ) : <button className="rp-secondary min-h-11" type="button" disabled={!exercise.restSeconds} onClick={() => startRest(exercise.restSeconds)}>Start {exercise.restSeconds}s rest</button>}
          </section>

          <details className="rp-card">
            <summary className="min-h-11 cursor-pointer py-3 font-semibold">Cool-down · {workout.cooldownDone ? 'Complete' : 'Not marked complete'} <span className="rp-muted text-sm font-normal">· Optional</span></summary>
            <div className="rp-stack">
            {program.cooldown?.length > 0 ? <ul className="list-disc space-y-2 pl-5">{program.cooldown.map((step, position) => <li key={position}>{step}</li>)}</ul> : <p className="rp-muted">No cool-down notes provided.</p>}
            <label className="flex min-h-11 cursor-pointer items-center gap-3"><input className="h-5 w-5" type="checkbox" checked={workout.cooldownDone} onChange={(event) => patchWorkout({ cooldownDone: event.target.checked })} />Cool-down complete</label>
            </div>
          </details>

          {!confirmFinish ? <button className="rp-button min-h-11" type="button" onClick={() => setConfirmFinish(true)}>Review &amp; finish session</button> : (
            <form className="rp-card rp-stack" onSubmit={finishWorkout}>
              <h2 ref={finishRef} tabIndex={-1} className="text-xl font-semibold">Review before finishing</h2>
              <p>{counts.done} of {total} sets done · {counts.skipped} skipped · {missing} not done.</p>
              <p className="rp-notice">{counts.done === total ? 'All sets are done. Confirm to save this as a completed session.' : 'This will be saved as a partial session, not a fully completed workout. Your existing logs will be kept.'} Review your entries before confirming; finished sessions are read-only.</p>
              <label className="rp-field" htmlFor="workout-effort">How did this session feel? <span className="rp-muted">(required)</span>
                <select id="workout-effort" className="rp-input min-h-11 w-full" required value={draft.effort} onChange={(event) => setDraft((current) => ({ ...current, effort: event.target.value }))}>
                  <option value="">Choose an effort level</option><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option><option value="very-hard">Very hard</option>
                </select>
              </label>
              <label className="rp-field" htmlFor="workout-note">Anything your coach should know? <span className="rp-muted">(optional)</span>
                <textarea id="workout-note" className="rp-input min-h-28 w-full" rows="4" maxLength="2000" value={draft.note} onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))} placeholder="What went well, adjustments you made, or questions…" />
              </label>
              <label className="flex min-h-11 cursor-pointer items-center gap-3"><input className="h-5 w-5 shrink-0" type="checkbox" checked={draft.discomfort} onChange={(event) => setDraft((current) => ({ ...current, discomfort: event.target.checked }))} />I experienced pain or discomfort and want to flag it.</label>
              {draft.discomfort && <p className="rp-notice">Do not push through pain. Feedback here is not monitored for urgent concerns and is not medical advice. Contact an appropriate healthcare professional for health concerns.</p>}
              <p className="rp-muted text-sm">Feedback will be pending until the simulated coach reviews it. This is not a live coaching service.</p>
              <button className="rp-button min-h-11" type="submit">Confirm {counts.done === total ? 'completed' : 'partial'} session &amp; share feedback</button>
              <button className="rp-secondary min-h-11" type="button" onClick={() => setConfirmFinish(false)}>Keep editing</button>
            </form>
          )}
        </>
      )}

      {finished && (
        <section className="rp-card rp-stack" aria-label="Saved workout summary">
          <h2 className="text-2xl font-semibold">{workout.status === 'completed' ? 'Session complete' : 'Partial session saved'}</h2>
          <p>Your logged sets are saved. {workout.warmupDone ? 'Warm-up marked complete.' : 'Warm-up not marked complete.'} {workout.cooldownDone ? 'Cool-down marked complete.' : 'Cool-down not marked complete.'}</p>
          <p className="rp-muted text-sm">This summary uses your saved session and set entries, not your next prescription.</p>
          {savedExercises.map(([exerciseId, logs], savedIndex) => {
            const savedExercise = program?.exercises.find((item) => item.id === exerciseId);
            return <details key={exerciseId}>
            <summary className="min-h-11 cursor-pointer py-3 font-medium">{savedExercise?.name || `Exercise ${savedIndex + 1}`} — view saved sets</summary>
            {savedExercise ? <p className="rp-muted text-sm">Prescribed: {savedExercise.sets} sets × {savedExercise.reps} reps · {savedExercise.unit === 'bodyweight' ? 'Bodyweight' : `${savedExercise.load} kg`}</p> : <p className="rp-muted text-sm">Original exercise details are unavailable for this saved record.</p>}
            <ul className="space-y-2 py-3">{logs.map((log, position) => {
              return <li key={position}>Set {position + 1}: {log?.reps || '—'} reps · {log?.load === '' || log?.load == null ? '—' : log.load} kg · {log?.skipped ? 'Skipped' : log?.done ? 'Done' : 'Not done'}</li>;
            })}</ul>
          </details>;
          })}
          <div className="rp-notice">
            <h3 className="font-semibold">Coach feedback: {workout.feedback?.status === 'reviewed' ? 'Reviewed by simulated coach' : workout.feedback?.status === 'pending' ? 'Pending simulated coach review' : 'Not shared'}</h3>
            {workout.feedback?.effort && <p>Effort: {workout.feedback.effort.replaceAll('-', ' ')}</p>}
            {workout.feedback?.note && <p className="whitespace-pre-wrap break-words">{workout.feedback.note}</p>}
            {workout.feedback?.discomfort && <p>Pain or discomfort flagged.</p>}
            <p className="text-sm">Saving a session does not mean a coach has reviewed it.</p>
          </div>
          <p className="rp-muted text-sm">This finished session is read-only. Message your coach if a saved entry needs correction.</p>
          <Link className="rp-button inline-flex min-h-11 items-center justify-center" to="/experience">Back to home</Link>
        </section>
      )}
      <footer className="rp-stack">
        <Link className="rp-secondary inline-flex min-h-11 items-center justify-center" to="/experience/coach">Message your coach</Link>
        <p className="rp-muted text-sm">Fictional local research prototype — not real coaching. Set entries save as you type; finishing a session requires confirmation.</p>
      </footer>
    </div>
  );
}
