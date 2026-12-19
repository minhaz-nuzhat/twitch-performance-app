import test from 'node:test'
import assert from 'node:assert/strict'
import { createResearchState, researchReducer, isResearchState } from './model.js'
import { scienceMethods } from './scienceMethods.js'
import { scientificReferences } from '../data/scientificReferences.js'
import { measurementSummary, nextOpenSet, rirOptions, scienceGroups, supportsRir } from './mobileTasks.js'
import { firstOpenSet, restNextSet, restPosition } from './workoutFlow.js'
import { exerciseLibrary } from './exerciseReferences.js'
import { trainingAction, trainingPaths } from './trainingProduct.js'

const today = '2026-12-01'
const ready = { sleep: 4, energy: 3, mood: 4, stress: 3, soreness: 4 }
const update = (state, type, fields = {}, memberId = 'everyday') => researchReducer(state, { type, memberId, ...fields })
const start = () => update(createResearchState(today), 'START_WORKOUT', { readiness: ready })

test('six topic groups cover every method once and every cited paper', () => {
  assert.equal(scienceGroups.length, 6)
  const methods = scienceGroups.flatMap(group => group.methods)
  assert.equal(new Set(methods).size, methods.length)
  assert.deepEqual([...methods].sort(), scienceMethods.map(method => method.id).sort())
  const papers = new Set(scienceMethods.flatMap(method => method.referenceIds))
  assert.deepEqual([...papers].sort(), scientificReferences.map(paper => paper.id).sort())
})

test('measurement summaries guard dates, direction and undefined target distances', () => {
  const metric = { baseline: 10, current: 15, target: 20, baselineDate: '2026-11-01', date: today, higherIsBetter: true }
  assert.equal(measurementSummary(metric, today).percent, 50)
  assert.equal(measurementSummary({ ...metric, current: 30 }, today).percent, 100)
  assert.equal(measurementSummary({ ...metric, current: 5 }, today).percent, 0)
  assert.equal(measurementSummary({ ...metric, target: 10 }, today).percent, null)
  assert.equal(measurementSummary({ ...metric, date: '2027-01-01' }, today).percent, null)
  assert.equal(measurementSummary({ ...metric, date: '2026-10-01' }, today).change, null)
  assert.equal(measurementSummary({ ...metric, baseline: 20, target: 10, higherIsBetter: false }, today).percent, 50)
})

test('RIR remains optional and each supported value survives persistence and coach review', () => {
  for (const rir of rirOptions) {
    let state = start()
    const exercise = state.members.everyday.program.exercises[0]
    state = update(state, 'UPDATE_LOG', { exerciseId: exercise.id, setIndex: 0, patch: { reps: '8', load: '8', rir, done: true } })
    state = update(state, 'FINISH_WORKOUT', { feedback: { effort: 'moderate', note: '', discomfort: false } })
    state = JSON.parse(JSON.stringify(state))
    assert.ok(isResearchState(state))
    state = update(state, 'REVIEW_MEMBER', { note: 'Reviewed actual set entries.' })
    assert.equal(state.members.everyday.workout.logs[exercise.id][0].rir, rir)
    assert.equal(state.members.everyday.workout.feedback.status, 'reviewed')
  }
})

test('invalid RIR is rejected; throws and carries never receive resistance-set estimates', () => {
  let state = start()
  for (const rir of ['6', '-1', 0, 'easy', 'unknown']) assert.throws(() => update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { rir } }), /Choose RIR/)
  state = update(state, 'START_WORKOUT', { readiness: ready }, 'competitive')
  assert.throws(() => update(state, 'UPDATE_LOG', { exerciseId: 'throw', setIndex: 0, patch: { rir: '2' } }, 'competitive'), /resistance exercises/)
  assert.equal(supportsRir({ id: 'carry' }), false)
  assert.equal(supportsRir({ id: 'throw' }), false)
  assert.equal(supportsRir({ id: 'squat' }), true)
  const corrupted = start()
  corrupted.members.everyday.workout.logs.squat[0].rir = 'invalid'
  assert.equal(isResearchState(corrupted), false)
})

test('editing RIR reopens a completed set without changing the prescription or readiness', () => {
  let state = start()
  const before = structuredClone(state.members.everyday)
  state = update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { reps: '8', load: '8', rir: '2', done: true } })
  state = update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { rir: 'unsure' } })
  assert.equal(state.members.everyday.workout.logs.squat[0].done, false)
  assert.deepEqual(state.members.everyday.program, before.program)
  assert.deepEqual(state.members.everyday.workout.readiness, ready)
  assert.equal(state.members.everyday.completedSessions, before.completedSessions)
})

test('one-set navigation skips resolved sets, wraps to earlier omissions and preserves return position', () => {
  let state = start()
  const { program, workout } = state.members.everyday
  assert.deepEqual(nextOpenSet(program, workout.logs, 0, 0), { index: 0, set: 1, log: workout.logs.squat[1] })
  const resolved = structuredClone(workout.logs)
  Object.values(resolved).flat().forEach(log => { log.skipped = true })
  assert.equal(nextOpenSet(program, resolved, 0, 0), null)
  resolved.squat[0].skipped = false
  assert.equal(nextOpenSet(program, resolved, 2, 1).index, 0)
  const deadline = Date.now() + 60000
  state = update(state, 'SET_WORKOUT', { patch: { currentExercise: 1, restUntil: deadline, draft: { ...workout.draft, currentSet: 1 } } })
  const saved = JSON.parse(JSON.stringify(state))
  assert.ok(isResearchState(saved))
  assert.equal(saved.members.everyday.workout.currentExercise, 1)
  assert.equal(saved.members.everyday.workout.draft.currentSet, 1)
  assert.equal(saved.members.everyday.workout.restUntil, deadline)
})

test('new sessions begin in warm-up and task/rest-edit context survives restoration', () => {
  let state = start()
  assert.equal(state.members.everyday.workout.draft.panel, 'prepare')
  const workout = state.members.everyday.workout
  state = update(state, 'SET_WORKOUT', { patch: {
    restOrigin: { index: 0, set: 0 }, restUntil: 1900000000000,
    draft: { ...workout.draft, panel: 'log', editingRest: true, currentSet: 0 },
  } })
  const restored = JSON.parse(JSON.stringify(state))
  assert.ok(isResearchState(restored))
  assert.equal(restored.members.everyday.workout.draft.panel, 'log')
  assert.equal(restored.members.everyday.workout.draft.editingRest, true)
  assert.deepEqual(restored.members.everyday.workout.restOrigin, { index: 0, set: 0 })
  state = update(restored, 'SET_WORKOUT', { patch: { draft: { ...restored.members.everyday.workout.draft, panel: 'finish', note: 'Keep this finish draft.' } } })
  assert.equal(JSON.parse(JSON.stringify(state)).members.everyday.workout.draft.note, 'Keep this finish draft.')
})

test('legacy saved workouts without optional flow fields remain valid', () => {
  const state = start()
  for (const member of Object.values(state.members)) {
    delete member.workout.restOrigin
    delete member.workout.draft.panel
    delete member.workout.draft.editingRest
  }
  assert.ok(isResearchState(state))
  assert.deepEqual(restPosition(state.members.everyday.program, state.members.everyday.workout), { index: 0, set: 0 })
})

test('restoring an active workout retains unfinished inputs, preparation, timer and finish drafts', () => {
  let state = start()
  state = update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { reps: '8', load: '8', rir: '2', done: true } })
  state = update(state, 'UPDATE_LOG', { exerciseId: 'row', setIndex: 1, patch: { reps: '7', load: '6.5', rir: 'unsure' } })
  state = update(state, 'SET_WORKOUT', { patch: {
    warmupDone: true, cooldownDone: true, currentExercise: 1,
    restOrigin: { index: 0, set: 0 }, restUntil: Date.now() + 90000,
    draft: { ...state.members.everyday.workout.draft, panel: 'finish', currentSet: 1, effort: 'hard', note: 'Ask about my last row.', discomfort: true },
  } })
  const restored = JSON.parse(JSON.stringify(state))
  assert.ok(isResearchState(restored))
  assert.deepEqual(restored.members.everyday.workout, state.members.everyday.workout)
  assert.equal(trainingAction(restored.members.everyday, today).to, trainingPaths.session)
  state = update(restored, 'SET_WORKOUT', { patch: {
    restUntil: null, draft: { ...restored.members.everyday.workout.draft, panel: 'log', pausedRest: 42, editingRest: true },
  } })
  const paused = JSON.parse(JSON.stringify(state))
  assert.ok(isResearchState(paused))
  assert.deepEqual(paused.members.everyday.workout, state.members.everyday.workout)
  assert.equal(trainingAction(paused.members.everyday, today).label, 'Continue workout')
})

test('rest retains its completed-set origin and starts the selected unfinished set, not the one after it', () => {
  let state = start()
  state = update(state, 'UPDATE_LOG', { exerciseId: 'squat', setIndex: 0, patch: { reps: '8', load: '8', done: true } })
  const member = state.members.everyday
  state = update(state, 'SET_WORKOUT', { patch: {
    restOrigin: { index: 0, set: 0 }, restUntil: 1900000000000, currentExercise: 1,
    draft: { ...member.workout.draft, currentSet: 0, pausedRest: null },
  } })
  const { program, workout } = state.members.everyday
  assert.deepEqual(restPosition(program, workout), { index: 0, set: 0 })
  assert.equal(firstOpenSet(program.exercises[1], workout.logs), 0)
  assert.deepEqual(restNextSet(program, workout), { index: 1, set: 0, log: workout.logs.row[0] })
  workout.currentExercise = 0
  assert.deepEqual(restNextSet(program, workout), { index: 0, set: 1, log: workout.logs.squat[1] })
  workout.logs.squat[0].done = false
  assert.equal(restNextSet(program, workout).set, 0)
  Object.values(workout.logs).flat().forEach(set => { set.skipped = true })
  assert.equal(restNextSet(program, workout), null)
})

test('invalid rest/flow state is rejected and finishing clears paused rest', () => {
  let state = start()
  const workout = state.members.everyday.workout
  for (const restOrigin of [{ index: -1, set: 0 }, { index: 1, set: 99 }, { index: 99, set: 0 }]) {
    assert.throws(() => update(state, 'SET_WORKOUT', { patch: { restOrigin } }), /valid exercise and set/)
  }
  assert.throws(() => update(state, 'SET_WORKOUT', { patch: { draft: { ...workout.draft, panel: 'outside' } } }), /Warm-up/)
  assert.throws(() => update(state, 'SET_WORKOUT', { patch: { draft: { ...workout.draft, editingRest: 'yes' } } }), /timer/)
  state = update(state, 'SET_WORKOUT', { patch: { restOrigin: { index: 0, set: 0 }, draft: { ...workout.draft, pausedRest: 30, editingRest: true } } })
  state = update(state, 'FINISH_WORKOUT', { feedback: { effort: 'easy', note: '', discomfort: false } })
  assert.equal(state.members.everyday.workout.restOrigin, null)
  assert.equal(state.members.everyday.workout.draft.pausedRest, null)
  assert.equal(state.members.everyday.workout.draft.editingRest, false)
})

test('coach-attached video links reach the member and snapshots retain their original reference', () => {
  let state = createResearchState(today)
  const attached = 'https://www.youtube.com/watch?v=ultWZbUMPL8'
  const exercises = state.members.everyday.program.exercises.map(item => ({ ...item, videoUrl: attached }))
  state = update(state, 'UPDATE_PLAN', { patch: { exercises } })
  assert.equal(exerciseLibrary(state.members.everyday.program)[0].videoSource, 'Coach-attached YouTube reference')
  assert.equal(exerciseLibrary(state.members.everyday.program)[0].video.url, attached)
  state = update(state, 'START_WORKOUT', { readiness: ready })
  assert.throws(() => update(state, 'UPDATE_PLAN', { patch: { exercises } }), /active session/)
  state = update(state, 'FINISH_WORKOUT', { feedback: { effort: 'easy', note: '', discomfort: false } })
  state = update(state, 'UPDATE_PLAN', { patch: { exercises: exercises.map(item => ({ ...item, videoUrl: '' })) } })
  assert.equal(state.members.everyday.workout.snapshot.exercises[0].videoUrl, attached)
  assert.equal(state.members.everyday.program.exercises[0].videoUrl, '')
  const invalid = exercises.map(item => ({ ...item, videoUrl: 'https://www.youtube.com/@channel' }))
  assert.throws(() => update(state, 'UPDATE_PLAN', { patch: { exercises: invalid } }), /supported HTTPS YouTube/)
})
