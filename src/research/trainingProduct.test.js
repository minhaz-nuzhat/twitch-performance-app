import test from 'node:test'
import assert from 'node:assert/strict'
import { createResearchState, researchReducer, isResearchState } from './model.js'
import { calendarDays, calendarSelection, isTrainingScheduledToday, planWeeks, trainingAction, trainingSchedule, validTrainingSchedule, validWorkoutHistory, workoutRecords } from './trainingProduct.js'

const today = '2026-12-01'
const ready = { sleep: 4, energy: 3, mood: 4, stress: 3, soreness: 4 }
const update = (state, type, fields = {}) => researchReducer(state, { type, memberId: 'everyday', ...fields })
const finish = state => update(state, 'FINISH_WORKOUT', { feedback: { effort: 'Moderate', note: 'Fictional workout note', discomfort: false }, at: `${state.today}T12:00:00Z` })

test('calendar URLs retain selected month and date across contextual navigation', () => {
  assert.deepEqual(calendarSelection(new URLSearchParams(), today), { date: today, month: '2026-12', invalid: false })
  assert.deepEqual(calendarSelection(new URLSearchParams('date=2027-01-08'), today), { date: '2027-01-08', month: '2027-01', invalid: false })
  assert.deepEqual(calendarSelection(new URLSearchParams('month=2027-02'), today), { date: '2027-02-01', month: '2027-02', invalid: false })
  const query = 'month=2027-02&date=2027-02-15'
  assert.deepEqual(calendarSelection(new URLSearchParams(query), today), { date: '2027-02-15', month: '2027-02', invalid: false })
  for (const invalid of ['date=2026-02-30', 'month=2026-13', 'date=', 'date=2027-01-08&month=2027-02']) {
    assert.deepEqual(calendarSelection(new URLSearchParams(invalid), today), { date: today, month: '2026-12', invalid: true })
  }
})

test('all personas retain their own prescription and no fabricated detailed history', () => {
  const state = createResearchState(today)
  for (const member of Object.values(state.members)) {
    assert.deepEqual(trainingSchedule(member, today).map(item => item.date), [today, '2026-12-03'])
    assert.deepEqual(workoutRecords(member, today), [])
    assert.equal(planWeeks(member.program).length, 6)
    assert.equal(planWeeks(member.program).filter(item => item.current).length, 1)
    assert.match(planWeeks(member.program)[0].status, /not shared/)
    assert.equal(trainingAction(member, today).label, 'Start today’s workout')
  }
})

test('calendar placement, move and removal are immutable and never create attendance or logs', () => {
  const original = createResearchState(today)
  let state = update(original, 'PLACE_TRAINING', { date: '2026-12-08' })
  assert.equal(original.members.everyday.trainingSchedule, undefined)
  const id = state.members.everyday.trainingSchedule.at(-1).id
  state = update(state, 'MOVE_TRAINING', { scheduleId: id, date: '2026-12-09' })
  assert.equal(state.members.everyday.trainingSchedule.at(-1).date, '2026-12-09')
  assert.throws(() => update(state, 'MOVE_TRAINING', { scheduleId: id, date: today }), /already placed/)
  assert.throws(() => update(state, 'PLACE_TRAINING', { date: '2026-02-30' }), /real calendar/)
  assert.throws(() => update(state, 'PLACE_TRAINING', { date: '2026-11-30' }), /after today/)
  assert.throws(() => update(state, 'REMOVE_TRAINING', { scheduleId: 'missing' }), /existing/)
  state = update(state, 'REMOVE_TRAINING', { scheduleId: id })
  assert.equal(state.members.everyday.completedSessions, original.members.everyday.completedSessions)
  assert.deepEqual(state.members.everyday.workout, original.members.everyday.workout)
  assert.deepEqual(state.members.everyday.program, original.members.everyday.program)
  assert.deepEqual(workoutRecords(state.members.everyday, today), [])
  assert.equal(isResearchState(JSON.parse(JSON.stringify(state))), true)
})

test('unscheduling today blocks start; future placement never authorizes future-date logging', () => {
  let state = createResearchState(today)
  state = update(state, 'REMOVE_TRAINING', { scheduleId: `prescribed-${today}` })
  assert.equal(trainingAction(state.members.everyday, today), null)
  assert.throws(() => update(state, 'START_WORKOUT', { readiness: ready }), /prescribed/)
  state = update(state, 'PLACE_TRAINING', { date: today })
  assert.throws(() => update(state, 'START_WORKOUT', { readiness: ready, date: '2026-12-03' }), /Only today/)
  state = update(state, 'START_WORKOUT', { readiness: ready })
  const id = state.members.everyday.trainingSchedule.find(item => item.date === today).id
  assert.throws(() => update(state, 'REMOVE_TRAINING', { scheduleId: id }), /started or saved/)
  assert.equal(trainingAction(state.members.everyday, today).label, 'Continue workout')
  assert.throws(() => update(state, 'START_WORKOUT', { readiness: ready }), /already been started/)
})

test('shared scheduled eligibility respects empty or moved dates without hiding active and saved actions', () => {
  const initial = createResearchState(today)
  assert.equal(isTrainingScheduledToday(initial.members.everyday, today), true)
  for (const trainingSchedule of [[], [{ id: 'moved', date: '2026-12-02' }]]) {
    const state = structuredClone(initial)
    state.members.everyday.trainingSchedule = trainingSchedule
    assert.equal(isTrainingScheduledToday(state.members.everyday, today), false)
    assert.equal(trainingAction(state.members.everyday, today), null)
    assert.throws(() => update(state, 'START_WORKOUT', { readiness: ready }), /prescribed/)
    const active = update(initial, 'START_WORKOUT', { readiness: ready })
    active.members.everyday.trainingSchedule = trainingSchedule
    assert.equal(trainingAction(active.members.everyday, today).label, 'Continue workout')
    const saved = finish(active)
    assert.equal(trainingAction(saved.members.everyday, today).label, 'Review saved workout')
  }
})

test('completed and partial archives survive successive sessions, plan edits, review and refresh', () => {
  let state = update(createResearchState(today), 'START_WORKOUT', { readiness: ready })
  state = update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { reps: '8', load: '8', rir: '2', done: true } })
  state = finish(state)
  assert.equal(state.members.everyday.workout.status, 'partial')
  assert.equal(state.members.everyday.completedSessions, 9)
  assert.equal(state.members.everyday.workoutHistory.length, 1)
  const first = structuredClone(state.members.everyday.workoutHistory[0])
  assert.equal(first.workout.logs.squat[0].rir, '2')
  assert.equal(first.workout.readiness.sleep, 4)
  assert.equal(trainingAction(state.members.everyday, today).label, 'Review saved workout')
  assert.throws(() => update(state, 'NEW_WORKOUT'), /already saved/)
  assert.throws(() => update(state, 'SET_WORKOUT', { patch: { logs: {} } }), /read-only/)
  assert.throws(() => update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { reps: '7' } }), /Start the session/)
  state = update(state, 'REVIEW_MEMBER', { note: 'Fictional explicit coach review', at: `${today}T13:00:00Z` })
  assert.equal(state.members.everyday.workoutHistory[0].coachReview.status, 'reviewed')
  assert.deepEqual(state.members.everyday.workoutHistory[0].workout, first.workout)
  state = update(state, 'UPDATE_PLAN', { patch: { exercises: state.members.everyday.program.exercises.map(exercise => ({ ...exercise, id: `next-${exercise.id}`, load: exercise.load + 1 })) } })
  assert.deepEqual(state.members.everyday.workoutHistory[0].workout.snapshot, first.workout.snapshot)
  state = { ...state, today: '2026-12-03' }
  state = update(state, 'NEW_WORKOUT')
  assert.equal(state.members.everyday.workout.status, 'not-started')
  state = update(state, 'START_WORKOUT', { readiness: ready })
  for (const exercise of state.members.everyday.program.exercises) {
    for (let setIndex = 0; setIndex < exercise.sets; setIndex++) {
      state = update(state, 'UPDATE_LOG', { exerciseId: exercise.id, setIndex, patch: { reps: String(exercise.reps), load: String(exercise.load), done: true } })
    }
  }
  state = finish(state)
  assert.equal(state.members.everyday.workout.status, 'completed')
  assert.equal(state.members.everyday.workoutHistory.length, 2)
  assert.equal(state.members.everyday.completedSessions, 10)
  assert.deepEqual(state.members.everyday.workoutHistory[0].workout, first.workout)
  assert.equal(validWorkoutHistory(state.members.everyday.workoutHistory), true)
  const restored = JSON.parse(JSON.stringify(state))
  assert.equal(isResearchState(restored), true)
  assert.equal(workoutRecords(restored.members.everyday, restored.today).length, 2)
})

test('old v1 save stays accepted and importing its actual saved workout preserves all other data', () => {
  let state = update(createResearchState(today), 'RESET_MEMBER', { scenario: 'completed' })
  const original = structuredClone(state)
  assert.equal(state.members.everyday.workoutHistory, undefined)
  assert.equal(isResearchState(state), true)
  assert.equal(workoutRecords(state.members.everyday, today).length, 1)
  state = { ...state, today: '2026-12-03' }
  state = update(state, 'NEW_WORKOUT')
  assert.equal(state.members.everyday.workoutHistory.length, 1)
  assert.deepEqual(state.members.everyday.workoutHistory[0].workout, original.members.everyday.workout)
  for (const key of ['messages', 'photos', 'evidence', 'assessmentHistory', 'preferences', 'completedSessions']) assert.deepEqual(state.members.everyday[key], original.members.everyday[key])
  assert.deepEqual(state.members.longevity, original.members.longevity)
})

test('strict schedule/history validation rejects malformed optional fields without requiring them on old saves', () => {
  assert.equal(validTrainingSchedule([]), true)
  for (const schedule of [[{ id: '', date: today }], [{ id: 'one', date: '2026-02-30' }], [{ id: 'one', date: today }, { id: 'two', date: today }], [{ id: 'one', date: today, fake: true }]]) assert.equal(validTrainingSchedule(schedule), false)
  const state = finish(update(createResearchState(today), 'START_WORKOUT', { readiness: ready }))
  for (const change of [
    record => { record.date = 'invalid' },
    record => { record.workout.logs.squat[0].rir = '10' },
    record => { record.workout.snapshot.exercises[0].sets = -1 },
    record => { record.coachReview.status = 'automatic' },
    record => { record.workout.readiness.sleep = 8 },
  ]) {
    const invalid = structuredClone(state)
    change(invalid.members.everyday.workoutHistory[0])
    assert.equal(Boolean(isResearchState(invalid)), false)
  }
})

test('calendar includes all dates including leap day and starts its grid on Monday', () => {
  const dates = calendarDays('2028-02')
  assert.equal(dates.length, 42)
  assert.equal(new Date(`${dates[0]}T12:00:00`).getDay(), 1)
  assert.ok(dates.includes('2028-02-29'))
  assert.deepEqual(calendarDays('2026-13'), [])
})

test('legacy missing optional saved detail fields do not prevent later workouts', () => {
  let state = update(createResearchState(today), 'RESET_MEMBER', { scenario: 'completed' })
  delete state.members.everyday.workout.snapshot
  delete state.members.everyday.workout.feedback.note
  delete state.members.everyday.workout.feedback.discomfort
  for (const sets of Object.values(state.members.everyday.workout.logs)) for (const set of sets) delete set.skipped
  assert.equal(isResearchState(state), true)
  const originalLogs = structuredClone(state.members.everyday.workout.logs)
  state = update({ ...state, today: '2026-12-03' }, 'NEW_WORKOUT')
  state = update(state, 'START_WORKOUT', { readiness: ready })
  state = finish(state)
  assert.equal(isResearchState(JSON.parse(JSON.stringify(state))), true)
  assert.equal(state.members.everyday.workoutHistory[0].workout.snapshot, null)
  assert.deepEqual(state.members.everyday.workoutHistory[0].workout.logs, originalLogs)
})

test('explicit review updates only the current archive metadata and UTC midnight does not change its training date', () => {
  let state = update(createResearchState(today), 'START_WORKOUT', { readiness: ready })
  state = update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { reps: '8', load: '8', rir: '2', done: true } })
  state = update(state, 'FINISH_WORKOUT', { feedback: { effort: 'Moderate', note: 'First fictional workout', discomfort: false }, at: '2026-12-02T01:00:00Z' })
  const first = structuredClone(state.members.everyday.workoutHistory[0])
  assert.equal(first.date, today)
  assert.equal(first.workout.date, today)
  assert.equal(first.workout.finishedAt.slice(0, 10), '2026-12-02')
  assert.equal(workoutRecords(state.members.everyday, today)[0].date, today)
  state = update({ ...state, today: '2026-12-03' }, 'NEW_WORKOUT')
  state = update(state, 'START_WORKOUT', { readiness: ready })
  state = update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { reps: '7', load: '8', rir: '3', done: true } })
  state = update(state, 'FINISH_WORKOUT', { feedback: { effort: 'Hard', note: 'Second fictional workout', discomfort: true }, at: '2026-12-04T01:00:00Z' })
  const secondWorkout = structuredClone(state.members.everyday.workoutHistory[1].workout)
  state = update(state, 'REVIEW_MEMBER', { note: 'Explicit review of the latest saved workout only', at: '2026-12-04T03:00:00Z' })
  assert.deepEqual(state.members.everyday.workoutHistory[0], first)
  assert.equal(state.members.everyday.workoutHistory[0].coachReview.status, 'pending')
  assert.deepEqual(state.members.everyday.workoutHistory[1].workout, secondWorkout)
  assert.deepEqual(state.members.everyday.workoutHistory[1].coachReview, {
    status: 'reviewed', note: 'Explicit review of the latest saved workout only', at: '2026-12-04T03:00:00Z',
  })
  assert.equal(state.members.everyday.workoutHistory[1].date, '2026-12-03')
  assert.equal(state.members.everyday.workout.feedback.status, 'reviewed')
  assert.equal(state.members.everyday.reviewRequested, false)
  assert.equal(isResearchState(JSON.parse(JSON.stringify(state))), true)
})
