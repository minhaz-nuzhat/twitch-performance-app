import { useEffect, useRef, useState } from 'react';
import { useResearch } from './ResearchContext';
import { Link } from 'react-router-dom';
import { rirLabel, supportsRir } from './mobileTasks';
import MeasurementResult from './MeasurementResult';
import BodyMeasurementForm from './BodyMeasurementForm';
import { referenceVideo } from './exerciseReferences';

const VIEWS = ['Review', 'Plans', 'Nutrition', 'Assessments', 'Messages', 'Profile'];
const controlClass = 'rp-input min-h-11 w-full text-sm';
const buttonClass = 'rp-button min-h-11 px-4 text-sm';
const secondaryClass = 'rp-secondary min-h-11 px-4 text-sm';

function attentionReasons(member) {
  return [
    member.workout?.feedback?.status === 'pending' && 'Feedback pending',
    member.reviewRequested && 'Review requested',
    !member.hasPlan && 'No assigned plan',
  ].filter(Boolean);
}

function display(value) {
  if (value === null || value === undefined || value === '') return 'Not recorded';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'object') {
    return Object.entries(value).map(([key, item]) => `${key}: ${display(item)}`).join('; ');
  }
  return String(value);
}

function readableKey(key) {
  return key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ');
}

function FeedbackStatus({ status }) {
  const labels = {
    pending: 'Pending coach review',
    reviewed: 'Reviewed by coach',
    'not-shared': 'Feedback not shared',
  };
  return <span className="rp-pill">{labels[status] || 'Feedback not shared'}</span>;
}

function PlanEditor({ member, act }) {
  const program = member.program || {};
  const activeSession = member.workout?.status === 'active';
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [planPart, setPlanPart] = useState('session');

  useEffect(() => {
    setEditing(false);
    setDraft(null);
    setError('');
  }, [member.id, member.program, member.hasPlan]);

  function beginEdit() {
    if (activeSession) return;
    setDraft({
      name: program.name || '',
      sessionName: program.sessionName || '',
      duration: program.duration ?? '',
      coachNote: program.coachNote || '',
      exercises: (program.exercises || []).map((exercise) => ({ ...exercise })),
    });
    setEditing(true);
    setError('');
  }

  function changeExercise(index, field, value) {
    setDraft((current) => ({
      ...current,
      exercises: current.exercises.map((exercise, exerciseIndex) =>
        exerciseIndex === index ? { ...exercise, [field]: value } : exercise),
    }));
  }

  function save(event) {
    event.preventDefault();
    if (activeSession) {
      setError('Finish or reset the active session with the member before editing the next prescription.');
      return;
    }
    if (!draft.name.trim() || !draft.sessionName.trim() || !draft.coachNote.trim()) {
      setError('Enter a program name, session name, and coach instructions explaining this prescription.');
      return;
    }
    const duration = Number(draft.duration);
    if (String(draft.duration).trim() === '' || !Number.isFinite(duration) || duration < 5 || duration > 180) {
      setError('Enter a duration between 5 and 180 minutes.');
      return;
    }
    if (!draft.exercises.length) {
      setError('This program has no exercise fixture to assign. Choose a populated program first.');
      return;
    }
    const exercises = [];
    for (const exercise of draft.exercises) {
      const sets = Number(exercise.sets);
      const load = Number(exercise.load);
      const reps = Number(exercise.reps);
      if (!Number.isInteger(sets) || sets < 1 || sets > 10) {
        setError(`${exercise.name}: sets must be a whole number between 1 and 10.`);
        return;
      }
      if (!Number.isInteger(reps) || reps < 1 || reps > 100) {
        setError(`${exercise.name}: reps must be a whole number between 1 and 100.`);
        return;
      }
      if (String(exercise.load ?? '').trim() === '' || !Number.isFinite(load) || load < 0 || load > 500) {
        setError(`${exercise.name}: enter a load from 0 to 500 kg. Use 0 for bodyweight.`);
        return;
      }
      if (referenceVideo(exercise.videoUrl).status === 'unsupported') {
        setError(`${exercise.name}: enter a supported HTTPS YouTube video URL, or leave it empty.`);
        return;
      }
      exercises.push({ ...exercise, sets, reps, load, videoUrl: exercise.videoUrl?.trim() || '' });
    }
    const saved = act(
      { type: 'UPDATE_PLAN', memberId: member.id, patch: { ...draft, name: draft.name.trim(), sessionName: draft.sessionName.trim(), duration, coachNote: draft.coachNote.trim(), exercises } },
      member.hasPlan ? `Prescription saved for ${member.name}.` : `Starter plan assigned to ${member.name}.`,
    );
    if (saved) {
      setError('');
      setEditing(false);
    }
  }

  return (
    <section className="rp-card rp-stack" aria-labelledby="plan-heading">
      <div className="rp-row flex flex-wrap items-center justify-between gap-3">
        <h3 id="plan-heading" className="text-lg font-semibold">Current prescription</h3>
        <span className="rp-pill">{member.hasPlan ? 'Assigned plan' : 'Not assigned — starter template'}</span>
      </div>
      {!member.hasPlan && <p className="rp-notice">No plan is assigned. Review this existing starter template, adjust the prescription, then save to assign it.</p>}
      {activeSession && <p className="rp-notice text-sm">Workout active. Finish or reset it with the member before editing.</p>}
      {['completed', 'partial'].includes(member.workout?.status) && <p className="rp-notice">Edits apply to the next prescription. The finished session and its logged sets are retained.</p>}
      {!editing ? (
        <>
          <div>
            <h4 className="font-semibold">{program.name || 'No program template available'}</h4>
            <p>{program.sessionName || 'Session not specified'}</p>
            <p className="rp-muted">
              {program.phase || 'Phase not specified'} · Week {display(program.week)} of {display(program.totalWeeks)} · {display(program.duration)} minutes
            </p>
          </div>
          <details><summary>Purpose & instructions</summary><p>{program.why || 'Not provided'}</p><p>{program.coachNote || 'Not provided'}</p></details>
          <label className="rp-field">Exercise<select className={controlClass} value={Math.min(exerciseIndex, (program.exercises?.length || 1) - 1)} onChange={event => setExerciseIndex(Number(event.target.value))}>{program.exercises?.map((item, index) => <option value={index} key={item.id}>{item.name}</option>)}</select></label>
          <div className="rp-grid grid gap-3 md:grid-cols-2">
            {(program.exercises || []).filter((_, index) => index === Math.min(exerciseIndex, program.exercises.length - 1)).map((exercise) => (
              <article className="rp-card rp-stack" key={exercise.id}>
                <h4 className="font-semibold">{exercise.name}</h4>
                <p>{exercise.sets} sets × {exercise.reps} reps · {display(exercise.load)} {exercise.unit}</p>
                <details><summary>Technique & previous session</summary><p>{member.hasBaseline ? `Previous: ${display(exercise.previous)} · ` : ''}Rest: {display(exercise.restSeconds)} seconds</p><p>{exercise.instructions || 'No additional instructions'}</p></details>
              </article>
            ))}
          </div>
          <details><summary>Warm-up & cool-down</summary><Items items={program.warmup} /><Items items={program.cooldown} /></details>
          <button type="button" className={buttonClass} onClick={beginEdit} disabled={activeSession}>
            {member.hasPlan ? 'Edit prescription' : 'Review and assign starter plan'}
          </button>
        </>
      ) : (
        <form className="rp-stack" onSubmit={save} noValidate>
          <nav className="rp-choice-row" aria-label="Prescription editor"><button type="button" aria-pressed={planPart === 'session'} onClick={() => setPlanPart('session')}>Session</button><button type="button" aria-pressed={planPart === 'exercises'} onClick={() => setPlanPart('exercises')}>Exercises</button></nav>
          {planPart === 'session' && <>
          <label className="rp-field">Program name<input className={controlClass} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
          <label className="rp-field">Session name<input className={controlClass} value={draft.sessionName} onChange={(event) => setDraft({ ...draft, sessionName: event.target.value })} /></label>
          <label className="rp-field">Duration (minutes)<input className={controlClass} type="number" min="5" max="180" value={draft.duration} onChange={(event) => setDraft({ ...draft, duration: event.target.value })} /></label>
          <label className="rp-field">Coach instructions<textarea className={controlClass} rows={3} value={draft.coachNote} onChange={(event) => setDraft({ ...draft, coachNote: event.target.value })} /></label>
          </>}
          {planPart === 'exercises' && <><label className="rp-field">Edit exercise<select className={controlClass} value={Math.min(exerciseIndex, draft.exercises.length - 1)} onChange={event => setExerciseIndex(Number(event.target.value))}>{draft.exercises.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}</select></label>
          {draft.exercises.map((exercise, index) => index === Math.min(exerciseIndex, draft.exercises.length - 1) && (
            <fieldset key={exercise.id} className="rp-card rp-stack">
              <legend className="font-semibold">{exercise.name}</legend>
              <p>{exercise.instructions}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="rp-field">Sets<input className={controlClass} type="number" min="1" max="10" step="1" value={exercise.sets ?? ''} onChange={(event) => changeExercise(index, 'sets', event.target.value)} /></label>
                <label className="rp-field">Reps<input className={controlClass} type="number" min="1" max="100" step="1" value={exercise.reps ?? ''} onChange={(event) => changeExercise(index, 'reps', event.target.value)} /></label>
                <label className="rp-field">Load (kg; 0 = bodyweight)<input className={controlClass} type="number" min="0" max="500" step="any" value={exercise.load ?? ''} onChange={(event) => changeExercise(index, 'load', event.target.value)} /></label>
              </div>
              <label className="rp-field">YouTube demo link · optional<input className={controlClass} type="url" value={exercise.videoUrl || ''} placeholder="https://www.youtube.com/watch?v=..." onChange={(event) => changeExercise(index, 'videoUrl', event.target.value)} /></label>
              <p className="rp-muted text-xs">Attach a video for this exact setup and variation. This is an external reference, not a coach-video upload. Blank uses an exact catalog match when available. Active and saved sessions retain their original reference.</p>
            </fieldset>
          ))}
          </>}
          <p className="rp-muted text-xs">External load in kg; 0 = bodyweight. Changes apply to the next prescription, not saved sets.</p>
          {error && <p className="rp-error" role="alert">{error}</p>}
          <div className="rp-row flex flex-wrap gap-3">
            <button type="submit" className={buttonClass} disabled={activeSession}>{member.hasPlan ? 'Save prescription' : 'Assign starter plan'}</button>
            <button type="button" className={secondaryClass} onClick={() => { setEditing(false); setError(''); }}>Cancel</button>
          </div>
        </form>
      )}
    </section>
  );
}

function Items({ items }) {
  return items?.length
    ? <ul className="list-disc space-y-1 pl-5">{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
    : <p className="rp-muted">Not provided</p>;
}

function NutritionEditor({ member, act }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const nutrition = member.nutrition || {};

  useEffect(() => {
    setEditing(false);
    setError('');
  }, [member.id, member.nutrition]);

  function beginEdit() {
    setTitle(nutrition.title || 'Coach nutrition guidance');
    setNote(nutrition.note || '');
    setError('');
    setEditing(true);
  }

  function save(event) {
    event.preventDefault();
    if (!title.trim() || !note.trim()) {
      setError('Enter a title and a nutrition note before saving.');
      return;
    }
    if (title.length > 2000 || note.length > 2000) {
      setError('The title and nutrition note must each be 2,000 characters or fewer.');
      return;
    }
    if (act(
      { type: 'UPDATE_NUTRITION', memberId: member.id, patch: { title: title.trim(), note: note.trim() } },
      `Nutrition note saved for ${member.name}.`,
    )) {
      setError('');
      setEditing(false);
    }
  }

  return (
    <section className="rp-card rp-stack" aria-labelledby="nutrition-heading">
      <h3 id="nutrition-heading" className="text-lg font-semibold">Nutrition guidance</h3>
      <p className="rp-muted">Practical coaching notes, not a medical diet or treatment plan. Discuss specialist dietary needs with a qualified nutrition professional.</p>
      {editing ? (
        <form className="rp-stack" onSubmit={save} noValidate>
          <label className="rp-field">Nutrition note title<input className={controlClass} value={title} onChange={(event) => setTitle(event.target.value)} /></label>
          <label className="rp-field">Coach nutrition note<textarea className={controlClass} rows={4} value={note} onChange={(event) => setNote(event.target.value)} /></label>
          <p className="rp-muted">Saving updates this member’s connected nutrition guidance. Existing sample meal ideas stay unchanged.</p>
          {error && <p role="alert" className="rp-error">{error}</p>}
          <div className="rp-row flex flex-wrap gap-3">
            <button type="submit" className={buttonClass}>Save nutrition note</button>
            <button type="button" className={secondaryClass} onClick={() => { setEditing(false); setError(''); }}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <h4 className="font-semibold">{nutrition.title || 'No nutrition guidance yet'}</h4>
          <p className="whitespace-pre-wrap">{nutrition.note || 'No coach nutrition note has been added.'}</p>
          {nutrition.meals?.length > 0 && (
            <details>
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">Existing sample meal ideas</summary>
              <p className="rp-muted">Optional examples to discuss with the member; not a prescribed meal plan.</p>
              <ul className="space-y-3">
                {nutrition.meals.map((meal, index) => (
                  <li className="rp-card" key={`${index}-${meal.name}`}>
                    <h5 className="font-semibold">{meal.name}</h5>
                    <p className="rp-muted">{meal.time}</p>
                    <p>{meal.items}</p>
                    <p>{meal.why}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <button type="button" className={buttonClass} onClick={beginEdit}>{nutrition.note ? 'Edit nutrition note' : 'Assign nutrition note'}</button>
        </>
      )}
    </section>
  );
}

function Evidence({ member, act, canRecord = false }) {
  const { today } = useResearch();
  const evidence = member.evidence || [];
  const hasRecordedResult = (item) => Boolean(member.hasBaseline) && item.recorded !== false;
  const history = !member.hasBaseline ? [] : (member.assessmentHistory || []).filter((entry) => {
    const metric = evidence.find((item) => item.id === entry.evidenceId);
    return !metric || hasRecordedResult(metric);
  });
  const [evidenceId, setEvidenceId] = useState(evidence[0]?.id || '');
  const [panel, setPanel] = useState('result');
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [category, setCategory] = useState('performance');
  const selected = evidence.find((item) => item.id === evidenceId) || evidence[0];

  function record(event) {
    event.preventDefault();
    const number = Number(value);
    if (!selected || !value.trim() || !Number.isFinite(number) || number < 0 || number > 10000) {
      setError('Select an existing assessment and enter a measurement from 0 to 10,000 in its displayed unit.');
      return;
    }
    if (!note.trim()) {
      setError('Add a factual measurement note, including any protocol variation. Do not enter an automated clinical interpretation.');
      return;
    }
    if (act({ type: 'RECORD_ASSESSMENT', memberId: member.id, evidenceId: selected.id, value: number, note: note.trim() }, `${selected.label} recorded for ${member.name}.`)) {
      setValue('');
      setNote('');
      setError('');
    }
  }

  return (
    <section className="rp-card rp-stack" aria-labelledby="evidence-heading">
      <h3 id="evidence-heading" className="sr-only">Goal evidence & assessments</h3>
      <nav className="rp-choice-row" aria-label="Assessment category">{[['performance', 'Performance'], ['body', 'Body measurements']].map(([id, label]) => <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)}>{label}</button>)}</nav>
      {category === 'body' ? <BodyMeasurementForm member={member} act={act} /> : <>
      {selected && <label className="rp-field">Assessment<select className={controlClass} value={selected.id} onChange={event => { setEvidenceId(event.target.value); setValue(''); setError(''); }}>{evidence.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>}
      <nav className="rp-choice-row" aria-label="Coach assessment task">{[['result', 'Result'], ...(canRecord ? [['record', 'Record']] : []), ['history', 'History']].map(([id, label]) => <button key={id} type="button" aria-pressed={panel === id} onClick={() => setPanel(id)}>{label}</button>)}</nav>
      {!member.hasBaseline && <p className="rp-notice">No starting measurements have been recorded. The protocols below are available for the first assessment; template results are not member measurements.</p>}
      {!evidence.length && <p className="rp-empty">No assessment protocol is available for this member.</p>}
      {panel === 'result' && <div>
        {evidence.filter(item => item.id === selected?.id).map((item) => (
          <article key={item.id} className="rp-stack" aria-label={item.label}>
            {hasRecordedResult(item) ? <MeasurementResult metric={item} today={today} /> : <p className="rp-muted">Awaiting a recorded baseline. Template values are not member results.</p>}
            <details><summary>Measurement protocol</summary><p>{item.protocol || 'Not specified'}</p></details>
          </article>
        ))}
      </div>}
      {panel === 'record' && canRecord && selected && (
        <form className="rp-stack" onSubmit={record} noValidate>
          <h4 className="font-semibold">Record a measurement</h4>
          <p className="rp-notice"><strong>Use this protocol:</strong> {selected.protocol || 'No protocol supplied; confirm the protocol before recording.'}</p>
          <label className="rp-field">Measured value ({selected.unit || 'unit not supplied'})<input className={controlClass} type="number" min="0" max="10000" step="any" value={value} onChange={(event) => setValue(event.target.value)} /></label>
          <label className="rp-field">Measurement note<textarea className={controlClass} rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Observed result, conditions, and any protocol variation" /></label>
          <p className="rp-muted">Records a result using the existing unit and protocol. No clinical interpretation is generated.</p>
          {error && <p className="rp-error" role="alert">{error}</p>}
          <button className={buttonClass} type="submit">Record measurement</button>
        </form>
      )}
      {panel === 'history' && <div className="rp-stack">
        <h4 className="font-semibold">Assessment history</h4>
        {history.some(entry => entry.evidenceId === selected?.id) ? (
          <ul className="space-y-3">
            {[...history].reverse().filter(entry => entry.evidenceId === selected?.id).map((entry) => (
              <li key={entry.id} className="rp-card">
                <p className="font-semibold">{entry.label || evidence.find((item) => item.id === entry.evidenceId)?.label || 'Assessment'}: {display(entry.value)} {entry.unit}</p>
                <p className="rp-muted">{display(entry.date)}</p>
                <p>{entry.note || 'No note recorded'}</p>
              </li>
            ))}
          </ul>
        ) : <p className="rp-muted">No historical measurements recorded yet.</p>}
      </div>}
      </>}
    </section>
  );
}

function WorkoutReview({ member, act }) {
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const workout = member.workout || {};
  const feedback = workout.feedback || {};
  const logs = Object.entries(workout.logs || {});
  const readiness = workout.readiness;
  const [panel, setPanel] = useState('feedback');
  const [loggedExercise, setLoggedExercise] = useState(logs[0]?.[0] || '');

  function review(event) {
    event.preventDefault();
    if (!note.trim()) {
      setError('Write an explicit review note before marking this member reviewed.');
      return;
    }
    if (act({ type: 'REVIEW_MEMBER', memberId: member.id, note: note.trim() }, `Review saved and sent to ${member.name}.`)) {
      setNote('');
      setError('');
    }
  }

  return (
    <section className="rp-card rp-stack" aria-labelledby="workout-heading">
      <div className="rp-row flex flex-wrap items-center justify-between gap-3">
        <h3 id="workout-heading" className="text-lg font-semibold">Session review</h3>
        <FeedbackStatus status={feedback.status} />
      </div>
      <p className="rp-muted text-sm">{readableKey(workout.status || 'not-started')}{workout.finishedAt ? ` · ${workout.finishedAt.slice(0, 10)}` : ''}</p>
      <nav className="rp-choice-row" aria-label="Workout review detail">{[['feedback', 'Feedback'], ['logs', 'Sets'], ['readiness', 'Readiness']].map(([id, label]) => <button key={id} type="button" aria-pressed={panel === id} onClick={() => setPanel(id)}>{label}</button>)}</nav>
      {panel === 'readiness' && <div>
        <h4 className="font-semibold">Member-reported readiness</h4>
        {readiness && Object.keys(readiness).length ? (
          <dl className="grid gap-3 sm:grid-cols-2">
            {Object.entries(readiness).map(([key, value]) => <div key={key}><dt className="rp-muted capitalize">{readableKey(key)}</dt><dd>{display(value)}</dd></div>)}
          </dl>
        ) : <p className="rp-muted">Readiness has not been shared.</p>}
      </div>}
      {panel === 'logs' && <div className="rp-stack">
        <h4 className="font-semibold">Actual logged sets</h4>
        <p className="rp-muted">These are member-entered results, separate from the current prescription.</p>
        {!logs.some(([, sets]) => sets?.length) && <p className="rp-empty">No sets logged yet.</p>}
        {logs.length > 0 && <label className="rp-field">Logged exercise<select className={controlClass} value={loggedExercise} onChange={event => setLoggedExercise(event.target.value)}>{logs.map(([id]) => <option key={id} value={id}>{(workout.snapshot || member.program)?.exercises.find(item => item.id === id)?.name || id}</option>)}</select></label>}
        {logs.filter(([id, sets]) => id === loggedExercise && sets?.length).map(([exerciseId, sets]) => {
          const exercise = (workout.snapshot || member.program)?.exercises?.find((item) => String(item.id) === exerciseId);
          return (
            <article key={exerciseId} className="rp-card rp-stack">
              <h5 className="font-semibold">{exercise?.name || `Exercise ${exerciseId}`}</h5>
              <ol className="space-y-2">
                {sets.map((set, index) => (
                  <li key={index} className="flex flex-wrap justify-between gap-2">
                    <span>Set {index + 1}: {display(set.reps)} reps · {display(set.load)} {exercise?.unit || ''}{supportsRir(exercise) ? ` · RIR: ${rirLabel(set.rir)}` : ''}</span>
                    <span className="rp-pill">{set.skipped ? 'Skipped' : set.done ? 'Completed' : 'Not completed'}</span>
                  </li>
                ))}
              </ol>
            </article>
          );
        })}
      </div>}
      {panel === 'feedback' && <><div className="rp-notice space-y-2">
        <h4 className="font-semibold">Feedback & concerns</h4>
        <p><strong>Effort:</strong> {display(feedback.effort)}</p>
        <p><strong>Member note:</strong> {feedback.note || 'No note shared'}</p>
        <p><strong>Discomfort reported:</strong> {display(feedback.discomfort)}</p>
        {feedback.discomfort && <p>Follow up with the member about their report and document your response. This workspace does not provide medical clearance or injury predictions.</p>}
        {member.reviewRequested && <p className="font-semibold">The member has requested a coach review.</p>}
      </div>
      {member.coachReview?.note && <details><summary>Latest coach review</summary><p>{member.coachReview.note}</p><p className="rp-muted">{display(member.coachReview.at)}</p></details>}
      <form className="rp-stack" onSubmit={review} noValidate>
        <label className="rp-field">Coach review note<textarea className={controlClass} rows={2} value={note} onChange={(event) => setNote(event.target.value)} placeholder="What you reviewed and the next step" /></label>
        <p className="rp-muted text-xs">Save to mark reviewed and send this note. A missing plan is not assigned.</p>
        {error && <p role="alert" className="rp-error">{error}</p>}
        <button type="submit" className={buttonClass}>Save review & send note</button>
      </form></>}
    </section>
  );
}

function Messages({ member, act }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  function send(event) {
    event.preventDefault();
    if (!text.trim()) {
      setError('Write a message before sending.');
      return;
    }
    if (act({ type: 'SEND_MESSAGE', memberId: member.id, text: text.trim(), sender: 'coach' }, `Message sent to ${member.name}.`)) {
      setText('');
      setError('');
    }
  }

  return (
    <section className="rp-card rp-stack rp-coach-messages" aria-labelledby="messages-heading">
      <h3 id="messages-heading" className="text-lg font-semibold">Messages with {member.name}</h3>
      {member.messages?.length ? (
        <ol className="rp-chat-log" aria-label="Conversation">
          {member.messages.map((message) => (
            <li className="rp-card" key={message.id}>
              <p className="font-semibold">{message.sender === 'coach' ? 'Coach' : member.name}</p>
              <p className="whitespace-pre-wrap break-words">{message.text}</p>
              <p className="rp-muted">{display(message.at)}</p>
            </li>
          ))}
        </ol>
      ) : <p className="rp-empty">No messages yet. Start a conversation about the member’s next steps.</p>}
      <form className="rp-stack" onSubmit={send} noValidate>
        <label className="rp-field">Message to {member.name}<textarea className={controlClass} rows={2} value={text} onChange={(event) => setText(event.target.value)} /></label>
        {error && <p role="alert" className="rp-error">{error}</p>}
        <button type="submit" className={buttonClass}>Send message</button>
      </form>
    </section>
  );
}

export default function CoachWorkspace() {
  const { members = [], dispatch, today } = useResearch();
  const [view, setView] = useState('Review');
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [mobileRosterOpen, setMobileRosterOpen] = useState(true);
  const rosterRef = useRef(null);
  const detailRef = useRef(null);
  const selected = members.find((member) => member.id === selectedId) || members[0];
  const showDailySummary = mobileRosterOpen;
  const needsAttention = members.filter((member) => attentionReasons(member).length > 0);
  const pendingCount = members.filter((member) => member.workout?.feedback?.status === 'pending').length;
  const requestCount = members.filter((member) => member.reviewRequested).length;
  const noPlanCount = members.filter((member) => !member.hasPlan).length;
  const visibleMembers = members.filter((member) => {
    return filter === 'all' || attentionReasons(member).length > 0;
  }).sort((a, b) => Number(attentionReasons(b).length > 0) - Number(attentionReasons(a).length > 0) || a.name.localeCompare(b.name));
  useEffect(() => {
    if (!window.matchMedia('(max-width: 1023px)').matches) return;
    const main = document.getElementById('research-content');
    if (main) main.scrollTop = 0;
    (mobileRosterOpen ? rosterRef : detailRef).current?.focus({ preventScroll: true });
  }, [mobileRosterOpen, selectedId, view]);

  function act(action, message) {
    setStatus('');
    setError('');
    try {
      dispatch(action);
      setStatus(message);
      return true;
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'The change could not be saved. Your entry has been kept; please try again.');
      return false;
    }
  }

  function selectMember(member) {
    setSelectedId(member.id);
    setStatus('');
    setError('');
    setMobileRosterOpen(false);
    focusOnMobile(detailRef);
  }

  function focusOnMobile(ref) {
    if (!window.matchMedia('(max-width: 1023px)').matches) return;
    ref.current?.focus({ preventScroll: true });
  }

  function changeView(nextView) {
    setView(nextView);
    setStatus('');
    setError('');
    setMobileRosterOpen(false);
    focusOnMobile(detailRef);
  }

  function reopenRoster() {
    setMobileRosterOpen(true);
    focusOnMobile(rosterRef);
  }

  return (
    <div className={`rp-page rp-stack rp-task-page rp-coach ${mobileRosterOpen ? 'rp-coach-roster-view' : 'rp-coach-task-view'} text-sm leading-relaxed md:text-base`}>
      <header className="rp-stack">
        <h1>{mobileRosterOpen ? 'Coach workspace' : selected?.name || 'Coach workspace'}</h1>
        <p className="rp-muted text-xs rp-coach-roster-meta">{display(today)} · {members.length} members · {needsAttention.length} need attention</p>
      </header>
      {showDailySummary && <details><summary>Daily action counts</summary><section className="rp-coach-counts" aria-label="Daily action counts">
        {[
          ['Members needing attention', needsAttention.length],
          ['Pending feedback', pendingCount],
          ['Review requests', requestCount],
          ['Without an assigned plan', noPlanCount],
        ].map(([label, count]) => <span className="rp-pill" key={label}>{count} {label}</span>)}
      </section></details>}
      <div className="rp-coach-task-controls"><label className="rp-field">Member task<select className={controlClass} value={view} onChange={event => changeView(event.target.value)}>{VIEWS.map(item => <option key={item}>{item}</option>)}</select></label><button type="button" className={`${secondaryClass} rp-back-roster`} aria-controls="coach-member-roster" onClick={reopenRoster}>Back to members</button></div>
      {!mobileRosterOpen && view === 'Assessments' && <nav className="rp-choice-row" aria-label="Assessment resources"><Link to="/coach/assessment">Full report & print</Link><Link to="/coach/studies">Studies & methods</Link></nav>}
      {status && <p role="status" className="rp-notice">{status}</p>}
      {error && <p role="alert" className="rp-error">{error}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(240px,320px)_minmax(0,1fr)]">
        <aside id="coach-member-roster" ref={rosterRef} tabIndex={-1} className={`${mobileRosterOpen ? 'block' : 'hidden'} min-w-0 scroll-mt-4 lg:block`} aria-labelledby="roster-heading">
          <div className="rp-card rp-stack">
          <h2 id="roster-heading" className="text-lg font-semibold">Choose a member</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Roster filter">
            <button type="button" className={filter === 'all' ? buttonClass : secondaryClass} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All ({members.length})</button>
            <button type="button" className={filter === 'review' ? buttonClass : secondaryClass} aria-pressed={filter === 'review'} onClick={() => setFilter('review')}>Needs review ({needsAttention.length})</button>
          </div>
          <p className="rp-muted">{visibleMembers.length} shown · Attention items first</p>
          {!visibleMembers.length && <p className="rp-empty">No members match this filter. Choose All to see the roster.</p>}
          <ul className="space-y-3">
            {visibleMembers.map((member) => (
              <li key={member.id}>
                <button type="button" className={`rp-member-row ${selected?.id === member.id ? 'selected' : ''}`} aria-pressed={selected?.id === member.id} onClick={() => selectMember(member)}>
                  <span className="block font-semibold">{member.name}</span>
                  <span className="rp-muted block">{member.sport} · {member.restDay ? 'Rest day' : 'Training day'}</span>
                  <small className="rp-muted">{attentionReasons(member).join(' · ') || 'No pending review'}</small>
                </button>
              </li>
            ))}
          </ul>
          </div>
        </aside>
        <div ref={detailRef} tabIndex={-1} role="region" aria-label="Selected member detail" className={`${mobileRosterOpen ? 'hidden lg:flex' : 'rp-stack'} min-w-0 scroll-mt-4`}>
          {!selected ? <section className="rp-card rp-empty"><h2 className="text-lg font-semibold">No members yet</h2><p>Your connected member roster will appear here.</p></section> : (
            <>
              <section className={`rp-card rp-stack ${view === 'Profile' ? '' : 'rp-member-summary'}`} aria-labelledby="selected-member-heading">
                <h2 id="selected-member-heading" className="text-xl font-semibold">{selected.name}</h2>
                <p className="rp-muted">{selected.title} · {selected.age} years · {selected.sport}</p>
                {!visibleMembers.some((member) => member.id === selected.id) && <p className="rp-notice">This selected member is outside the current roster filter. Select a roster card to change members.</p>}
                {view === 'Profile' && <><p><strong>Goal:</strong> {selected.goal || 'Not shared'}</p>
                <p><strong>Why it matters:</strong> {selected.goalWhy || 'Not shared'}</p>
                <section className="rp-stack" aria-labelledby="setup-heading">
                  <h3 id="setup-heading" className="font-semibold">Member setup · fictional research data</h3>
                  {selected.onboarding?.completed ? (
                    <dl className="space-y-2">
                      <div><dt className="rp-muted">Submitted setup goal</dt><dd className="whitespace-pre-wrap">{selected.onboarding.goal || 'Not shared'}</dd></div>
                      <div><dt className="rp-muted">Preferred schedule</dt><dd className="whitespace-pre-wrap">{selected.onboarding.schedule || 'Not shared'}</dd></div>
                      <div><dt className="rp-muted">Member-reported health notes</dt><dd className="whitespace-pre-wrap">{selected.onboarding.healthNotes || 'No health notes shared'}</dd></div>
                    </dl>
                  ) : <p className="rp-muted">Setup has not been submitted yet. No submitted health notes or schedule are available.</p>}
                </section>
                <p><strong>Next checkpoint:</strong> {display(selected.nextCheckpoint)}</p></>}
              </section>
              {view === 'Review' && <WorkoutReview key={`review-${selected.id}`} member={selected} act={act} />}
              {view === 'Plans' && <PlanEditor key={`plan-${selected.id}`} member={selected} act={act} />}
              {view === 'Nutrition' && <NutritionEditor key={`nutrition-${selected.id}`} member={selected} act={act} />}
              {view === 'Assessments' && <Evidence key={`evidence-${selected.id}`} member={selected} act={act} canRecord />}
              {view === 'Messages' && <Messages key={`messages-${selected.id}`} member={selected} act={act} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
