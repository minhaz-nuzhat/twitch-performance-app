import { useEffect, useRef, useState } from 'react';
import { useResearch } from './ResearchContext';

const VIEWS = ['Today', 'Roster', 'Plans', 'Assessments', 'Messages'];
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
      exercises.push({ ...exercise, sets, reps, load });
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
      {activeSession && <p className="rp-notice">A workout is active. Finish or reset that session with the member before changing the next prescription.</p>}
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
          <p><strong>Why this plan:</strong> {program.why || 'Not provided'}</p>
          <p><strong>Coach instructions:</strong> {program.coachNote || 'Not provided'}</p>
          <div><h4 className="font-semibold">Warm-up</h4><Items items={program.warmup} /></div>
          <div className="rp-grid grid gap-3 md:grid-cols-2">
            {(program.exercises || []).map((exercise) => (
              <article className="rp-card rp-stack" key={exercise.id}>
                <h4 className="font-semibold">{exercise.name}</h4>
                <p>{exercise.sets} sets × {exercise.reps} reps · {display(exercise.load)} {exercise.unit}</p>
                <p className="rp-muted">{member.hasBaseline ? `Previous: ${display(exercise.previous)} · ` : ''}Rest: {display(exercise.restSeconds)} seconds</p>
                <p>{exercise.instructions || 'No additional instructions'}</p>
              </article>
            ))}
          </div>
          <div><h4 className="font-semibold">Cool-down</h4><Items items={program.cooldown} /></div>
          <button type="button" className={buttonClass} onClick={beginEdit} disabled={activeSession}>
            {member.hasPlan ? 'Edit prescription' : 'Review and assign starter plan'}
          </button>
        </>
      ) : (
        <form className="rp-stack" onSubmit={save} noValidate>
          <label className="rp-field">Program name<input className={controlClass} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
          <label className="rp-field">Session name<input className={controlClass} value={draft.sessionName} onChange={(event) => setDraft({ ...draft, sessionName: event.target.value })} /></label>
          <label className="rp-field">Duration (minutes)<input className={controlClass} type="number" min="5" max="180" value={draft.duration} onChange={(event) => setDraft({ ...draft, duration: event.target.value })} /></label>
          <label className="rp-field">Coach instructions<textarea className={controlClass} rows={3} value={draft.coachNote} onChange={(event) => setDraft({ ...draft, coachNote: event.target.value })} /></label>
          {draft.exercises.map((exercise, index) => (
            <fieldset key={exercise.id} className="rp-card rp-stack">
              <legend className="font-semibold">{exercise.name}</legend>
              <p>{exercise.instructions}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="rp-field">Sets<input className={controlClass} type="number" min="1" max="10" step="1" value={exercise.sets ?? ''} onChange={(event) => changeExercise(index, 'sets', event.target.value)} /></label>
                <label className="rp-field">Reps<input className={controlClass} type="number" min="1" max="100" step="1" value={exercise.reps ?? ''} onChange={(event) => changeExercise(index, 'reps', event.target.value)} /></label>
                <label className="rp-field">Load (kg; 0 = bodyweight)<input className={controlClass} type="number" min="0" max="500" step="any" value={exercise.load ?? ''} onChange={(event) => changeExercise(index, 'load', event.target.value)} /></label>
              </div>
            </fieldset>
          ))}
          <p className="rp-muted">Enter external load in kg, or 0 for bodyweight. Changes apply to the next prescription, not previously logged sets.</p>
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
  const evidence = member.evidence || [];
  const hasRecordedResult = (item) => Boolean(member.hasBaseline) && item.recorded !== false;
  const history = !member.hasBaseline ? [] : (member.assessmentHistory || []).filter((entry) => {
    const metric = evidence.find((item) => item.id === entry.evidenceId);
    return !metric || hasRecordedResult(metric);
  });
  const [evidenceId, setEvidenceId] = useState(evidence[0]?.id || '');
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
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
      <h3 id="evidence-heading" className="text-lg font-semibold">Goal evidence & assessments</h3>
      {!member.hasBaseline && <p className="rp-notice">No starting measurements have been recorded. The protocols below are available for the first assessment; template results are not member measurements.</p>}
      {!evidence.length && <p className="rp-empty">No assessment protocol is available for this member.</p>}
      <div className="rp-grid grid gap-3 md:grid-cols-2">
        {evidence.map((item) => (
          <article key={item.id} className="rp-card rp-stack">
            <div className="rp-row flex flex-wrap justify-between gap-2"><h4 className="font-semibold">{item.label}</h4><span className="rp-pill">{item.source}</span></div>
            {hasRecordedResult(item) ? <dl className="space-y-2">
              <div><dt className="rp-muted">Baseline · {display(item.baselineDate)}</dt><dd>{display(item.baseline)} {item.unit}</dd></div>
              <div><dt className="rp-muted">Current · {display(item.date)}</dt><dd className="font-semibold">{display(item.current)} {item.unit}</dd></div>
              <div><dt className="rp-muted">Target</dt><dd>{display(item.target)} {item.unit} · {item.higherIsBetter ? 'Higher is the goal' : 'Lower is the goal'}</dd></div>
            </dl> : <p className="rp-muted"><strong>Awaiting measurement.</strong> Starting point and current result not recorded. Record the first assessment before making comparisons.</p>}
            <p><strong>Protocol:</strong> {item.protocol || 'Not specified'}</p>
            {hasRecordedResult(item) && <p><strong>Recorded interpretation / note:</strong> {item.interpretation || 'None recorded'}</p>}
            {hasRecordedResult(item) && <p><strong>Coach action:</strong> {item.coachAction || 'None recorded'}</p>}
          </article>
        ))}
      </div>
      {canRecord && selected && (
        <form className="rp-stack" onSubmit={record} noValidate>
          <h4 className="font-semibold">Record a measurement</h4>
          <label className="rp-field">Existing assessment
            <select className={controlClass} value={selected.id} onChange={(event) => { setEvidenceId(event.target.value); setValue(''); setError(''); }}>
              {evidence.map((item) => <option key={item.id} value={item.id}>{item.label} ({item.unit})</option>)}
            </select>
          </label>
          <p className="rp-notice"><strong>Use this protocol:</strong> {selected.protocol || 'No protocol supplied; confirm the protocol before recording.'}</p>
          <label className="rp-field">Measured value ({selected.unit || 'unit not supplied'})<input className={controlClass} type="number" min="0" max="10000" step="any" value={value} onChange={(event) => setValue(event.target.value)} /></label>
          <label className="rp-field">Measurement note<textarea className={controlClass} rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Observed result, conditions, and any protocol variation" /></label>
          <p className="rp-muted">Records a result using the existing unit and protocol. No clinical interpretation is generated.</p>
          {error && <p className="rp-error" role="alert">{error}</p>}
          <button className={buttonClass} type="submit">Record measurement</button>
        </form>
      )}
      <div className="rp-stack">
        <h4 className="font-semibold">Assessment history</h4>
        {history.length ? (
          <ul className="space-y-3">
            {[...history].reverse().map((entry) => (
              <li key={entry.id} className="rp-card">
                <p className="font-semibold">{entry.label || evidence.find((item) => item.id === entry.evidenceId)?.label || 'Assessment'}: {display(entry.value)} {entry.unit}</p>
                <p className="rp-muted">{display(entry.date)}</p>
                <p>{entry.note || 'No note recorded'}</p>
              </li>
            ))}
          </ul>
        ) : <p className="rp-muted">No historical measurements recorded yet.</p>}
      </div>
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
        <h3 id="workout-heading" className="text-lg font-semibold">Readiness, actual workout & review</h3>
        <FeedbackStatus status={feedback.status} />
      </div>
      <p><strong>Workout:</strong> {readableKey(workout.status || 'not-started')}{workout.finishedAt ? ` · Finished ${workout.finishedAt}` : ''}</p>
      <div>
        <h4 className="font-semibold">Member-reported readiness</h4>
        {readiness && Object.keys(readiness).length ? (
          <dl className="grid gap-3 sm:grid-cols-2">
            {Object.entries(readiness).map(([key, value]) => <div key={key}><dt className="rp-muted capitalize">{readableKey(key)}</dt><dd>{display(value)}</dd></div>)}
          </dl>
        ) : <p className="rp-muted">Readiness has not been shared.</p>}
      </div>
      <div className="rp-stack">
        <h4 className="font-semibold">Actual logged sets</h4>
        <p className="rp-muted">These are member-entered results, separate from the current prescription.</p>
        {!logs.some(([, sets]) => sets?.length) && <p className="rp-empty">No sets logged yet.</p>}
        {logs.filter(([, sets]) => sets?.length).map(([exerciseId, sets]) => {
          const exercise = (workout.snapshot || member.program)?.exercises?.find((item) => String(item.id) === exerciseId);
          return (
            <article key={exerciseId} className="rp-card rp-stack">
              <h5 className="font-semibold">{exercise?.name || `Exercise ${exerciseId}`}</h5>
              <ol className="space-y-2">
                {sets.map((set, index) => (
                  <li key={index} className="flex flex-wrap justify-between gap-2">
                    <span>Set {index + 1}: {display(set.reps)} reps · {display(set.load)} {exercise?.unit || ''}</span>
                    <span className="rp-pill">{set.skipped ? 'Skipped' : set.done ? 'Completed' : 'Not completed'}</span>
                  </li>
                ))}
              </ol>
            </article>
          );
        })}
      </div>
      <div className="rp-notice space-y-2">
        <h4 className="font-semibold">Feedback & concerns</h4>
        <p><strong>Effort:</strong> {display(feedback.effort)}</p>
        <p><strong>Member note:</strong> {feedback.note || 'No note shared'}</p>
        <p><strong>Discomfort reported:</strong> {display(feedback.discomfort)}</p>
        {feedback.discomfort && <p>Follow up with the member about their report and document your response. This workspace does not provide medical clearance or injury predictions.</p>}
        {member.reviewRequested && <p className="font-semibold">The member has requested a coach review.</p>}
      </div>
      {member.coachReview?.note && <div className="rp-card"><h4 className="font-semibold">Latest coach review</h4><p>{member.coachReview.note}</p><p className="rp-muted">{display(member.coachReview.at)}</p></div>}
      <form className="rp-stack" onSubmit={review} noValidate>
        <label className="rp-field">Coach review note<textarea className={controlClass} rows={4} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Summarize what you reviewed and the follow-up for this member" /></label>
        <p className="rp-muted">Saving marks shared feedback reviewed, resolves the review request, and sends this note to the member. It does not assign a missing plan.</p>
        {error && <p role="alert" className="rp-error">{error}</p>}
        <button type="submit" className={buttonClass}>Save review & send note</button>
      </form>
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
    <section className="rp-card rp-stack" aria-labelledby="messages-heading">
      <h3 id="messages-heading" className="text-lg font-semibold">Messages with {member.name}</h3>
      {member.messages?.length ? (
        <ol className="space-y-3" aria-label="Conversation">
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
        <label className="rp-field">Message to {member.name}<textarea className={controlClass} rows={4} value={text} onChange={(event) => setText(event.target.value)} /></label>
        {error && <p role="alert" className="rp-error">{error}</p>}
        <button type="submit" className={buttonClass}>Send message</button>
      </form>
    </section>
  );
}

export default function CoachWorkspace() {
  const { members = [], dispatch, today } = useResearch();
  const [view, setView] = useState('Today');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [mobileRosterOpen, setMobileRosterOpen] = useState(true);
  const rosterRef = useRef(null);
  const detailRef = useRef(null);
  const selected = members.find((member) => member.id === selectedId) || members[0];
  const showDailySummary = view === 'Today' || view === 'Roster';
  const needsAttention = members.filter((member) => attentionReasons(member).length > 0);
  const pendingCount = members.filter((member) => member.workout?.feedback?.status === 'pending').length;
  const requestCount = members.filter((member) => member.reviewRequested).length;
  const noPlanCount = members.filter((member) => !member.hasPlan).length;
  const visibleMembers = members.filter((member) => {
    const matchesSearch = [member.name, member.title, member.sport, member.goal].filter(Boolean).join(' ').toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (filter === 'all' || attentionReasons(member).length > 0);
  }).sort((a, b) => Number(attentionReasons(b).length > 0) - Number(attentionReasons(a).length > 0) || a.name.localeCompare(b.name));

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
    window.requestAnimationFrame(() => {
      ref.current?.focus({ preventScroll: true });
      ref.current?.scrollIntoView({ block: 'start' });
    });
  }

  function changeView(nextView) {
    setView(nextView);
    const showRoster = nextView === 'Today' || nextView === 'Roster';
    setMobileRosterOpen(showRoster);
    if (!showRoster) focusOnMobile(detailRef);
  }

  function reopenRoster() {
    setMobileRosterOpen(true);
    focusOnMobile(rosterRef);
  }

  return (
    <div className="rp-page rp-stack text-sm leading-relaxed md:text-base">
      <header className="rp-stack">
        <p className="rp-eyebrow">Coach workspace</p>
        <h1 className="text-2xl font-semibold md:text-3xl">Turn member updates into next steps</h1>
        <p className="rp-muted">Today · {display(today)}. Review actual sessions, respond to concerns, and keep prescriptions connected to member goals.</p>
      </header>
      {showDailySummary && <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Daily action counts">
        {[
          ['Members needing attention', needsAttention.length],
          ['Pending feedback', pendingCount],
          ['Review requests', requestCount],
          ['Without an assigned plan', noPlanCount],
        ].map(([label, count]) => <div className="rp-card" key={label}><p className="text-2xl font-semibold">{count}</p><p>{label}</p></div>)}
      </section>}
      {showDailySummary && <p className="rp-muted">Attention counts are unique members; one member may appear in multiple action categories.</p>}
      <nav className="rp-tabs flex flex-wrap gap-2" aria-label="Coach views">
        {VIEWS.map((item) => <button key={item} type="button" aria-pressed={view === item} className={view === item ? buttonClass : secondaryClass} onClick={() => changeView(item)}>{item}</button>)}
      </nav>
      {status && <p role="status" className="rp-notice">{status}</p>}
      {error && <p role="alert" className="rp-error">{error}</p>}
      <button
        type="button"
        className={`${secondaryClass} lg:hidden`}
        aria-expanded={mobileRosterOpen}
        aria-controls="coach-member-roster"
        onClick={() => {
          if (mobileRosterOpen) {
            setMobileRosterOpen(false);
            focusOnMobile(detailRef);
          } else {
            reopenRoster();
          }
        }}
      >
        {mobileRosterOpen ? 'Hide member roster' : 'Show member roster'}{selected ? ` · ${selected.name}` : ''}
      </button>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(240px,320px)_minmax(0,1fr)]">
        <aside id="coach-member-roster" ref={rosterRef} tabIndex={-1} className={`${mobileRosterOpen ? 'block' : 'hidden'} min-w-0 scroll-mt-4 lg:block`} aria-labelledby="roster-heading">
          <div className="rp-card rp-stack">
          <h2 id="roster-heading" className="text-lg font-semibold">{view === 'Today' ? 'Daily actionable roster' : 'Member roster'}</h2>
          <label className="rp-field">Search members<input className={controlClass} type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, sport, or goal" /></label>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Roster filter">
            <button type="button" className={filter === 'all' ? buttonClass : secondaryClass} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All ({members.length})</button>
            <button type="button" className={filter === 'review' ? buttonClass : secondaryClass} aria-pressed={filter === 'review'} onClick={() => setFilter('review')}>Needs review ({needsAttention.length})</button>
          </div>
          <p className="rp-muted">{visibleMembers.length} shown · Attention items first</p>
          {!visibleMembers.length && <p className="rp-empty">No members match these filters. Try another search or choose All.</p>}
          <ul className="space-y-3">
            {visibleMembers.map((member) => (
              <li key={member.id}>
                <button type="button" className={`rp-card min-h-11 w-full space-y-2 text-left ${selected?.id === member.id ? 'ring-2 ring-violet-500' : ''}`} aria-pressed={selected?.id === member.id} onClick={() => selectMember(member)}>
                  <span className="block font-semibold">{member.name}</span>
                  <span className="rp-muted block">{member.sport} · {member.restDay ? 'Rest day' : 'Training day'}</span>
                  <span className="block">{member.completedSessions} / {member.plannedSessions} sessions attended/recorded · Four-week block (includes partial sessions)</span>
                  <span className="block">Checkpoint: {display(member.nextCheckpoint)}{member.nextCheckpoint && today && member.nextCheckpoint < today ? ' · Past date' : member.nextCheckpoint === today ? ' · Today' : ''}</span>
                  <span className="flex flex-wrap gap-2">
                    {attentionReasons(member).map((reason) => <span className="rp-pill" key={reason}>{reason}</span>)}
                    {!attentionReasons(member).length && <span className="rp-muted">No pending review actions</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          </div>
        </aside>
        <div ref={detailRef} tabIndex={-1} role="region" aria-label="Selected member detail" className="rp-stack min-w-0 scroll-mt-4">
          {!selected ? <section className="rp-card rp-empty"><h2 className="text-lg font-semibold">No members yet</h2><p>Your connected member roster will appear here.</p></section> : (
            <>
              <section className="rp-card rp-stack" aria-labelledby="selected-member-heading">
                <p className="rp-eyebrow">{view} · Selected member</p>
                <h2 id="selected-member-heading" className="text-xl font-semibold">{selected.name}</h2>
                {!mobileRosterOpen && <button type="button" className={`${secondaryClass} lg:hidden`} aria-expanded={false} aria-controls="coach-member-roster" onClick={reopenRoster}>Change selected member</button>}
                <p className="rp-muted">{selected.title} · {selected.age} years · {selected.sport}</p>
                {!visibleMembers.some((member) => member.id === selected.id) && <p className="rp-notice">This selected member is outside the current roster filter. Select a roster card to change members.</p>}
                <p><strong>Goal:</strong> {selected.goal || 'Not shared'}</p>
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
                <p><strong>Next checkpoint:</strong> {display(selected.nextCheckpoint)}</p>
                <div className="flex flex-wrap gap-2"><span className="rp-pill">{selected.restDay ? 'Rest day' : 'Training day'}</span><FeedbackStatus status={selected.workout?.feedback?.status} />{selected.reviewRequested && <span className="rp-pill">Member requested review</span>}</div>
              </section>
              {(view === 'Today' || view === 'Roster') && <WorkoutReview key={`review-${selected.id}`} member={selected} act={act} />}
              {(view === 'Today' || view === 'Roster' || view === 'Plans') && <PlanEditor key={`plan-${selected.id}`} member={selected} act={act} />}
              {(view === 'Today' || view === 'Roster' || view === 'Plans') && <NutritionEditor key={`nutrition-${selected.id}`} member={selected} act={act} />}
              {(view === 'Roster' || view === 'Assessments') && <Evidence key={`evidence-${selected.id}`} member={selected} act={act} canRecord={view === 'Assessments'} />}
              {view === 'Messages' && <Messages key={`messages-${selected.id}`} member={selected} act={act} />}
              {view === 'Today' && <div className="rp-row flex flex-wrap gap-3"><button type="button" className={secondaryClass} onClick={() => changeView('Assessments')}>View goal evidence & record measurement</button><button type="button" className={secondaryClass} onClick={() => changeView('Messages')}>Message {selected.name}</button></div>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
