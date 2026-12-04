import test from 'node:test'
import assert from 'node:assert/strict'
import { createResearchState, researchReducer, isResearchState } from './model.js'
import { scienceMethods } from './scienceMethods.js'
import { scientificReferences } from '../data/scientificReferences.js'
import { measurementSummary, nextOpenSet, rirOptions, scienceGroups, supportsRir } from './mobileTasks.js'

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
