import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScenario, createMember, createResearchState, isResearchState, researchReducer, SCENARIOS } from './model.js'

const today = '2026-12-01'
const ready = { sleep: 4, energy: 3, mood: 4, stress: 3, soreness: 4 }
const update = (state, type, fields = {}, memberId = 'everyday') => researchReducer(state, { type, memberId, ...fields })
const start = () => update(createResearchState(today), 'START_WORKOUT', { readiness: ready })

test('all five personas have distinct goals, programs, evidence and valid persisted state', () => {
  const state = createResearchState(today)
  const members = Object.values(state.members)
  assert.equal(members.length, 5)
  assert.equal(new Set(members.map((member) => member.goal)).size, 5)
  assert.equal(new Set(members.map((member) => member.program.sessionName)).size, 5)
  assert.equal(isResearchState(JSON.parse(JSON.stringify(state))), true)
  for (const member of members) {
    assert.equal(member.preferences.researchConsent, false)
    for (const metric of member.evidence) {
      assert.ok(metric.date <= today)
      assert.ok(metric.baselineDate < metric.date)
      assert.ok(metric.protocol.length > 10)
      assert.ok(member.workout.logs[member.program.exercises[0].id])
    }
  }
})

test('all scenario starts are repeatable and do not mutate their input', () => {
  const original = createMember('everyday', today)
  for (const { id } of SCENARIOS) {
    assert.deepEqual(applyScenario(original, id, today), applyScenario(original, id, today))
  }
  assert.equal(original.scenario, 'today')
  assert.equal(original.workout.status, 'not-started')
})

test('new joiners have no invented baseline or assigned plan', () => {
  const member = applyScenario(createMember('everyday', today), 'new', today)
  assert.equal(member.hasPlan, false)
  assert.equal(member.hasBaseline, false)
  assert.equal(member.onboarding.completed, false)
  assert.equal(member.completedSessions, 0)
  assert.equal(member.program.week, 1)
  assert.ok(member.program.exercises.every((exercise) => !exercise.previous))
  assert.ok(member.evidence.every((metric) => metric.recorded === false))
  assert.equal(member.assessmentHistory.length, 0)
})

test('research reset is limited to the selected persona', () => {
  let state = createResearchState(today)
  state = update(state, 'SEND_MESSAGE', { sender: 'member', text: 'Keep my check-in' }, 'longevity')
  state = update(state, 'RESET_MEMBER', { scenario: 'new' })
  assert.equal(state.members.longevity.messages.at(-1).text, 'Keep my check-in')
  assert.equal(state.members.everyday.hasPlan, false)
})

test('onboarding consent is explicit and answers persist as a draft', () => {
  let state = update(createResearchState(today), 'RESET_MEMBER', { scenario: 'new' })
  assert.throws(() => update(state, 'COMPLETE_ONBOARDING'), /consent/)
  state = update(state, 'SET_ONBOARDING', { patch: { step: 5, goal: 'Build a habit', coachingConsent: true } })
  assert.equal(JSON.parse(JSON.stringify(state)).members.everyday.onboarding.step, 5)
  state = update(state, 'COMPLETE_ONBOARDING')
  assert.equal(state.members.everyday.goal, 'Build a habit')
  assert.equal(state.members.everyday.reviewRequested, true)
  assert.equal(state.members.everyday.preferences.researchConsent, false)
  assert.equal(state.members.everyday.hasPlan, false)
})

test('readiness requires all five valid ratings and does not invent coach responses', () => {
  const state = createResearchState(today)
  assert.throws(() => update(state, 'START_WORKOUT', { readiness: { sleep: 4 } }), /five/)
  const next = update(state, 'START_WORKOUT', { readiness: ready })
  assert.equal(next.members.everyday.workout.status, 'active')
  assert.equal(next.members.everyday.messages.length, state.members.everyday.messages.length)
  assert.equal(state.members.everyday.workout.status, 'not-started')
})

test('a rest day or missing plan cannot start a workout', () => {
  for (const scenario of ['rest', 'no-plan', 'new']) {
    const state = update(createResearchState(today), 'RESET_MEMBER', { scenario })
    assert.throws(() => update(state, 'START_WORKOUT', { readiness: ready }), /prescribed/)
  }
})

test('per-set logging rejects invalid done values and supports corrections', () => {
  let state = start()
  const exerciseId = state.members.everyday.program.exercises[0].id
  for (const patch of [{ reps: '', load: '8', done: true }, { reps: '1.5', load: '8', done: true }, { reps: '8', load: '-1', done: true }, { reps: '8', load: 'Infinity', done: true }]) {
    assert.throws(() => update(state, 'UPDATE_LOG', { exerciseId, setIndex: 0, patch }), /repetitions/)
  }
  state = update(state, 'UPDATE_LOG', { exerciseId, setIndex: 0, patch: { reps: '8', load: '8', done: true } })
  state = update(state, 'UPDATE_LOG', { exerciseId, setIndex: 0, patch: { reps: '7', done: false } })
  assert.equal(state.members.everyday.workout.logs[exerciseId][0].reps, '7')
  assert.equal(state.members.everyday.workout.logs[exerciseId][0].done, false)
})

test('partial completion stays partial and only a coach review acknowledges feedback', () => {
  let state = start()
  state = update(state, 'FINISH_WORKOUT', { feedback: { effort: 'Hard', note: 'Please check my technique', discomfort: true } })
  const member = state.members.everyday
  assert.equal(member.workout.status, 'partial')
  assert.equal(member.workout.feedback.status, 'pending')
  assert.equal(member.reviewRequested, true)
  assert.equal(member.completedSessions, 8)
  state = update(state, 'SEND_MESSAGE', { sender: 'coach', text: 'I will take a look.' })
  assert.equal(state.members.everyday.workout.feedback.status, 'pending')
  state = update(state, 'REVIEW_MEMBER', { note: 'Reviewed together; keep the same load for now.' })
  assert.equal(state.members.everyday.workout.feedback.status, 'reviewed')
  assert.equal(state.members.everyday.reviewRequested, false)
  assert.equal(state.members.everyday.messages.at(-1).sender, 'coach')
})

test('all completed sets produce a completed session, counted exactly once', () => {
  let state = start()
  for (const exercise of state.members.everyday.program.exercises) {
    for (let setIndex = 0; setIndex < exercise.sets; setIndex++) {
      state = update(state, 'UPDATE_LOG', { exerciseId: exercise.id, setIndex, patch: { reps: String(exercise.reps), load: String(exercise.load), done: true } })
    }
  }
  state = update(state, 'FINISH_WORKOUT', { feedback: { effort: 'Manageable', note: '', discomfort: false } })
  assert.equal(state.members.everyday.workout.status, 'completed')
  assert.equal(state.members.everyday.completedSessions, 9)
  assert.throws(() => update(state, 'FINISH_WORKOUT', { feedback: { effort: 'Manageable' } }), /active/)
})

test('plan edits validate prescription and preserve completed logs', () => {
  assert.throws(() => update(start(), 'UPDATE_PLAN', { patch: { duration: 45 } }), /active session/)
  let state = update(createResearchState(today), 'RESET_MEMBER', { scenario: 'completed' })
  const logs = structuredClone(state.members.everyday.workout.logs)
  state = update(state, 'UPDATE_PLAN', { patch: { duration: 45, coachNote: 'Keep the current load next time.' } })
  assert.deepEqual(state.members.everyday.workout.logs, logs)
  assert.equal(state.members.everyday.program.duration, 45)
  assert.throws(() => update(state, 'UPDATE_PLAN', { patch: { duration: 0 } }), /duration/)
})

test('first recorded measurement establishes only its own baseline', () => {
  let state = update(createResearchState(today), 'RESET_MEMBER', { scenario: 'new' })
  const id = state.members.everyday.evidence[0].id
  state = update(state, 'RECORD_ASSESSMENT', { evidenceId: id, value: 5, note: 'Agreed starting setup.' })
  const member = state.members.everyday
  assert.equal(member.evidence[0].baseline, 5)
  assert.equal(member.evidence[0].current, 5)
  assert.equal(member.evidence[0].date, today)
  assert.equal(member.evidence.filter((metric) => metric.recorded).length, 1)
  assert.equal(member.assessmentHistory.length, 1)
})

test('assigning a starter plan begins the fictional attendance block without inventing attendance', () => {
  let state = update(createResearchState(today), 'RESET_MEMBER', { scenario: 'new' })
  state = update(state, 'UPDATE_PLAN', { patch: { coachNote: 'Practice the starting loads together.' } })
  assert.equal(state.members.everyday.hasPlan, true)
  assert.equal(state.members.everyday.program.week, 1)
  assert.equal(state.members.everyday.completedSessions, 0)
  assert.ok(state.members.everyday.plannedSessions > 0)
  assert.equal(state.members.everyday.hasBaseline, false)
})

test('workout snapshot preserves historical prescriptions and names after plan edits', () => {
  let state = start()
  const snapshot = structuredClone(state.members.everyday.workout.snapshot)
  assert.deepEqual(snapshot, state.members.everyday.program)
  state = update(state, 'FINISH_WORKOUT', { feedback: { effort: 'Moderate', note: '', discomfort: false } })
  const exercises = state.members.everyday.program.exercises.map((exercise) => ({ ...exercise, name: `Next ${exercise.name}`, load: exercise.load + 1 }))
  state = update(state, 'UPDATE_PLAN', { patch: { exercises } })
  assert.deepEqual(state.members.everyday.workout.snapshot, snapshot)
  assert.notDeepEqual(state.members.everyday.program.exercises, snapshot.exercises)
  assert.equal(isResearchState(JSON.parse(JSON.stringify(state))), true)
})

test('readiness and feedback drafts persist but reset with a fresh scenario', () => {
  let state = createResearchState(today)
  const draft = { ...state.members.everyday.workout.draft, readiness: { sleep: 4 }, note: 'Keep this draft', pausedRest: 42 }
  state = update(state, 'SET_WORKOUT', { patch: { draft } })
  assert.equal(JSON.parse(JSON.stringify(state)).members.everyday.workout.draft.note, 'Keep this draft')
  assert.equal(isResearchState(JSON.parse(JSON.stringify(state))), true)
  state = update(state, 'RESET_MEMBER', { scenario: 'today' })
  assert.deepEqual(state.members.everyday.workout.draft.readiness, {})
  assert.equal(state.members.everyday.workout.draft.note, '')
  assert.equal(state.members.everyday.workout.draft.pausedRest, null)
})

test('nutrition changes appear in the member plan and conversation', () => {
  const state = update(createResearchState(today), 'UPDATE_NUTRITION', { patch: { note: 'Use familiar vegetarian choices around your evening session.' } })
  assert.match(state.members.everyday.nutrition.note, /vegetarian/)
  assert.match(state.members.everyday.messages.at(-1).text, /Nutrition guidance/)
})

test('optional image check-ins require explicit preference and have a size bound', () => {
  const photo = { id: 'sample', dataUrl: 'data:image/png;base64,abc', caption: 'Fictional milestone' }
  const state = createResearchState(today)
  assert.throws(() => update(state, 'ADD_PHOTO', { photo }), /Enable/)
  let next = update(state, 'SET_PREFERENCES', { patch: { photoCheckIns: true } })
  assert.throws(() => update(next, 'ADD_PHOTO', { photo: { ...photo, dataUrl: 'data:image/png;base64,' + 'a'.repeat(1400000) } }), /smaller/)
  next = update(next, 'ADD_PHOTO', { photo })
  assert.equal(next.members.everyday.photos.length, 1)
  next = update(next, 'REMOVE_PHOTO', { photoId: 'sample' })
  assert.equal(next.members.everyday.photos.length, 0)
})

test('unsupported saved state is rejected rather than crashing a view', () => {
  assert.equal(Boolean(isResearchState(null)), false)
  const state = createResearchState(today)
  state.members.everyday.workout = {}
  assert.equal(Boolean(isResearchState(state)), false)
})

test('unknown personas and actions are surfaced explicitly', () => {
  assert.throws(() => createMember('unknown', today), /known/)
  assert.throws(() => update(createResearchState(today), 'UNKNOWN'), /not supported/)
  assert.throws(() => applyScenario(createMember('everyday', today), 'unknown', today), /known/)
})

test('full profile drafts use optional string maps and onboarding preserves notification preferences', () => {
  let state = update(createResearchState(today), 'RESET_MEMBER', { scenario: 'new' })
  state = update(state, 'SET_PREFERENCES', { patch: { notifications: { workoutReminders: false, coachMessages: true } } })
  state = update(state, 'SET_ONBOARDING', { patch: { fullProfile: { occupation: 'Fictional desk work', preferredDays: 'Monday and Thursday' }, coachingConsent: true } })
  state = update(state, 'COMPLETE_ONBOARDING')
  assert.deepEqual(state.members.everyday.preferences.notifications, { workoutReminders: false, coachMessages: true })
  assert.equal(state.members.everyday.onboarding.fullProfile.occupation, 'Fictional desk work')
  assert.equal(isResearchState(JSON.parse(JSON.stringify(state))), true)
  assert.throws(() => update(state, 'SET_ONBOARDING', { patch: { fullProfile: { occupation: 42 } } }), /string map/)
})

test('photo sets save transactionally with unique IDs, captions, dates and poses', () => {
  let state = createResearchState(today)
  const photos = ['front', 'side', 'back'].map(pose => ({ id: `fictional-${pose}`, caption: `Fictional ${pose} illustration`, dataUrl: 'data:image/png;base64,abc', checkInDate: today, pose }))
  assert.throws(() => update(state, 'ADD_PHOTO_SET', { photos }), /Enable/)
  state = update(state, 'SET_PREFERENCES', { patch: { photoCheckIns: true } })
  for (const invalid of [[], [...photos, photos[0]], [photos[0], photos[0]], [photos[0], { ...photos[1], pose: 'unknown' }], [{ ...photos[0], checkInDate: '2026-12-02' }], [{ ...photos[0], caption: '' }]]) {
    assert.throws(() => update(state, 'ADD_PHOTO_SET', { photos: invalid }))
    assert.equal(state.members.everyday.photos.length, 0)
  }
  const next = update(state, 'ADD_PHOTO_SET', { photos })
  assert.equal(next.members.everyday.photos.length, 3)
  assert.equal(state.members.everyday.photos.length, 0)
  assert.throws(() => update(next, 'ADD_PHOTO_SET', { photos: [photos[0]] }), /unique/)
  assert.equal(isResearchState(JSON.parse(JSON.stringify(next))), true)
  assert.deepEqual(next.members.everyday.photos.map(photo => photo.pose), ['front', 'side', 'back'])
})
