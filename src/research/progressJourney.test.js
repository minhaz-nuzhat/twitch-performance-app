import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScenario, createResearchState, researchReducer } from './model.js'
import { comparisonDates, comparisonMetric, photoCheckIns, photoComparisonSelection, progressComparisons, progressSummary, progressView, recordedTraining, targetProgress, trainingJourney, trainingWeeks } from './progressJourney.js'

const today = '2026-12-01'
const members = createResearchState(today).members

test('before/after tiles use every persona own dated values, not original shared progress samples', () => {
  for (const member of Object.values(members)) {
    const comparisons = progressComparisons(member, today)
    assert.equal(comparisons.length, member.evidence.length)
    comparisons.forEach(({ metric, current, before }) => {
      assert.equal(current.value, metric.current)
      assert.equal(current.date, metric.date)
      assert.equal(before.value, metric.baseline)
      assert.equal(before.date, metric.baselineDate)
    })
  }
})

test('before means earliest dated observation, not the most recent history point', () => {
  const member = structuredClone(members.everyday)
  const metric = member.evidence[0]
  member.assessmentHistory.push({ evidenceId: metric.id, value: metric.baseline + 1, date: '2026-11-20' })
  const result = progressComparisons(member, today)[0]
  assert.equal(result.before.value, metric.baseline)
  assert.equal(result.current.value, metric.current)
})

test('undated, future, unrecorded and awaiting-baseline numbers are not personal progress', () => {
  const member = structuredClone(members.everyday)
  member.evidence[0].date = '2026-12-02'
  member.evidence[1].recorded = false
  member.evidence[2].date = '2026-02-30'
  assert.deepEqual(progressComparisons(member, today), [])
  assert.deepEqual(progressComparisons(applyScenario(members.everyday, 'new', today), today), [])
})

test('one dated reading never fabricates a before value', () => {
  const member = structuredClone(members.everyday)
  member.evidence.forEach(metric => { metric.baselineDate = metric.date })
  assert.ok(progressComparisons(member, today).every(item => item.before === null))
})

test('coach cycle uses assigned phase, actual baseline and planned checkpoint without invented foundation completion', () => {
  for (const member of Object.values(members)) {
    const journey = trainingJourney(member, today)
    assert.deepEqual(journey.map(item => item.status), ['complete', 'current', 'upcoming'])
    assert.equal(journey[0].date, member.evidence[0].baselineDate)
    assert.equal(journey[1].title, member.program.phase)
    assert.equal(journey[1].timing, `Week ${member.program.week} of ${member.program.totalWeeks}`)
    assert.equal(journey[2].date, member.nextCheckpoint)
  }
})

test('new and no-plan states offer coach actions instead of template training milestones', () => {
  const fresh = trainingJourney(applyScenario(members.everyday, 'new', today), today)
  assert.equal(fresh[0].status, 'upcoming')
  assert.equal(fresh[0].date, null)
  assert.equal(fresh[1].timing, 'Awaiting plan')
  assert.equal(fresh[1].to, '/experience/messages')
  const noPlan = trainingJourney(applyScenario(members.everyday, 'no-plan', today), today)
  assert.equal(noPlan[0].status, 'complete')
  assert.equal(noPlan[1].status, 'upcoming')
})

test('overdue and invalid checkpoint dates never count as completed reassessment', () => {
  const member = structuredClone(members.everyday)
  member.nextCheckpoint = '2026-11-30'
  assert.equal(trainingJourney(member, today)[2].status, 'due')
  member.nextCheckpoint = '2026-02-30'
  assert.equal(trainingJourney(member, today)[2].date, null)
  assert.equal(trainingJourney(member, today)[2].timing, 'Date to agree')
})

test('canonical product routes take priority and old trends/milestones bookmarks still work', () => {
  assert.equal(progressView('/experience/progress', null), 'overview')
  assert.equal(progressView('/experience/progress', 'trends'), 'trends')
  assert.equal(progressView('/experience/progress', 'milestones'), 'goals')
  assert.equal(progressView('/experience/progress/goals', 'trends'), 'goals')
  assert.equal(progressView('/experience/progress/photos/', 'milestones'), 'photos')
  assert.equal(progressView('/experience/progress/trends', null), 'trends')
})

test('comparison dates are shared once only when every measure uses the same pair', () => {
  const comparisons = progressComparisons(members.everyday, today)
  assert.deepEqual(comparisonDates(comparisons), { before: comparisons[0].before.date, current: comparisons[0].current.date })
  comparisons[1].before.date = '2026-10-01'
  assert.equal(comparisonDates(comparisons), null)
  assert.equal(comparisonDates([]), null)
})

test('goal progress is directional target distance, capped and never invented without a baseline', () => {
  const metric = { target: 10, higherIsBetter: true }
  assert.equal(targetProgress({ metric, before: { value: 0 }, current: { value: 5 } }), 50)
  assert.equal(targetProgress({ metric, before: { value: 0 }, current: { value: 12 } }), 100)
  assert.equal(targetProgress({ metric, before: { value: 0 }, current: { value: -2 } }), 0)
  assert.equal(targetProgress({ metric, before: null, current: { value: 5 } }), null)
  assert.equal(targetProgress({ metric, before: { value: 12 }, current: { value: 13 } }), null)
  assert.equal(targetProgress({ metric: { target: 5, higherIsBetter: false }, before: { value: 10 }, current: { value: 8 } }), 40)
})

test('overview summary respects lower-is-better goals, missing baselines and results needing coach attention', () => {
  for (const member of Object.values(members)) {
    const comparisons = progressComparisons(member, today)
    const original = structuredClone(comparisons)
    const summary = progressSummary(comparisons)
    assert.equal(summary.toward, comparisons.length)
    assert.equal(summary.away, 0)
    assert.equal(summary.compared, comparisons.length)
    assert.deepEqual(comparisons, original)
  }
  const comparisons = progressComparisons(members.everyday, today)
  comparisons[1].current.value = comparisons[1].before.value - 1
  const summary = progressSummary(comparisons)
  assert.equal(summary.toward, 2)
  assert.equal(summary.away, 1)
  assert.equal(summary.next.metric.id, comparisons[1].metric.id)
  comparisons.forEach(item => { item.before = null })
  assert.equal(progressSummary(comparisons).toward, 0)
  assert.equal(progressSummary(comparisons).compared, 0)
  assert.deepEqual(progressSummary([]), { toward: 0, away: 0, compared: 0, next: null })
})

test('result drilldown uses the same earliest dated observation as its summary without mutating evidence', () => {
  const member = structuredClone(members.everyday)
  const metric = member.evidence[0]
  const original = structuredClone(metric)
  member.assessmentHistory.push({ evidenceId: metric.id, value: 4, date: '2026-10-01' })
  const item = progressComparisons(member, today)[0]
  assert.equal(comparisonMetric(item).baseline, 4)
  assert.equal(comparisonMetric(item).baselineDate, '2026-10-01')
  assert.equal(comparisonMetric(item).current, item.current.value)
  assert.deepEqual(metric, original)
  item.before = null
  assert.equal(comparisonMetric(item).baseline, null)
  assert.equal(comparisonMetric(item).baselineDate, '')
})

test('photo comparison URL retains only available same-view dates in chronological order', () => {
  const photos = [
    { id: 'f1', pose: 'front', checkInDate: '2026-11-01' },
    { id: 'f2', pose: 'front', checkInDate: today },
    { id: 's1', pose: 'side', checkInDate: today },
  ]
  const { sets } = photoCheckIns(photos, today)
  assert.deepEqual(photoComparisonSelection(sets, new URLSearchParams(`pose=front&before=2026-11-01&after=${today}`)), { pose: 'front', before: '2026-11-01', after: today, invalid: false })
  assert.deepEqual(photoComparisonSelection(sets, new URLSearchParams(`pose=side&before=2026-11-01&after=${today}`)), { pose: 'side', before: '', after: '', invalid: true })
  assert.deepEqual(photoComparisonSelection(sets, new URLSearchParams(`before=${today}&after=2026-11-01`)), { pose: 'front', before: '', after: '', invalid: true })
  assert.equal(photoComparisonSelection(sets, new URLSearchParams('pose=invalid')).invalid, true)
  assert.equal(photoComparisonSelection(sets, new URLSearchParams('before=2026-02-30')).invalid, true)
  assert.equal(photoComparisonSelection([], new URLSearchParams()).invalid, false)
  assert.equal(photoComparisonSelection([], new URLSearchParams(`after=${today}`)).invalid, true)
})

test('photo sets preserve generic photos, incomplete sets and all duplicates without mutation', () => {
  const photos = [
    { id: 'old', at: today },
    ...['front', 'side', 'back'].map(pose => ({ id: pose, pose, checkInDate: today })),
    { id: 'earlier-front', pose: 'front', checkInDate: '2026-11-01' },
    { id: 'another-front', pose: 'front', checkInDate: today },
    { id: 'future', pose: 'front', checkInDate: '2026-12-02' },
    { id: 'invalid', pose: 'side', checkInDate: '2026-02-30' },
  ]
  const original = structuredClone(photos)
  const result = photoCheckIns(photos, today)
  assert.deepEqual(result.sets.map(set => set.date), [today, '2026-11-01'])
  assert.equal(result.sets[0].front.length, 2)
  assert.equal(result.sets[1].back.length, 0)
  assert.deepEqual(result.generic.map(photo => photo.id), ['old', 'future', 'invalid'])
  assert.deepEqual(photos, original)
})

test('training history excludes fixture totals and undated/future records, and never converts categorical effort to RPE', () => {
  const member = structuredClone(members.everyday)
  assert.deepEqual(recordedTraining(member, today), [])
  member.workout = { status: 'completed', finishedAt: `${today}T12:00:00Z`, logs: { squat: [{ done: true }, { skipped: true }] }, feedback: { effort: 'manageable' } }
  member.workoutHistory = [
    { status: 'completed', finishedAt: '2026-12-02T12:00:00Z' },
    { status: 'completed', finishedAt: 'not-a-date' },
    { status: 'completed', finishedAt: '2026-12-01invalid-time' },
    { status: 'active', finishedAt: `${today}T12:00:00Z` },
  ]
  const sessions = recordedTraining(member, today)
  assert.equal(sessions.length, 1)
  assert.equal(sessions[0].rpe, null)
  assert.equal(sessions[0].duration, null)
  assert.equal(sessions[0].load, null)
  assert.equal(sessions[0].done, 1)
  assert.equal(sessions[0].skipped, 1)
  assert.equal(trainingWeeks(sessions)[0].week, '2026-11-30')
})

test('session AU requires numeric recorded RPE and duration, and incomplete weeks do not publish complete load totals', () => {
  const member = structuredClone(members.everyday)
  member.workout = { status: 'partial', finishedAt: `${today}T12:00:00Z`, durationMinutes: 30, sessionRpe: 5, logs: {} }
  assert.equal(recordedTraining(member, today)[0].load, 150)
  member.workoutHistory = [{ status: 'completed', finishedAt: '2026-11-30T12:00:00Z', durationMinutes: 40, sessionRpe: 'hard', logs: {} }]
  const week = trainingWeeks(recordedTraining(member, today))[0]
  assert.equal(week.sessions, 2)
  assert.equal(week.load, null)
  assert.equal(week.rpe, null)
  member.workout.sessionRpe = 0
  assert.equal(recordedTraining(member, today)[0].load, 0)
  member.workout.sessionRpe = 11
  assert.equal(recordedTraining(member, today)[0].load, null)
})

test('durable training-product archives are retained and current saved workout is counted once', () => {
  const member = structuredClone(members.everyday)
  member.workout = { id: 'saved-1', status: 'completed', finishedAt: `${today}T12:00:00Z`, snapshot: { sessionName: 'Original saved prescription' }, logs: { squat: [{ done: true }] }, feedback: { effort: 'Moderate' } }
  member.workoutHistory = [
    { id: 'saved-1', date: today, workout: structuredClone(member.workout) },
    { id: 'older-1', date: '2026-11-24', workout: { status: 'partial', finishedAt: '2026-11-24T12:00:00Z', logs: {} } },
  ]
  const sessions = recordedTraining(member, today)
  assert.equal(sessions.length, 2)
  assert.equal(sessions[0].name, 'Original saved prescription')
  assert.equal(sessions[1].name, 'Recorded workout')
  assert.equal(sessions[0].to, '/experience/training/history/saved-1')
})

test('weekly analytics use explicitly recorded workout date rather than a later finish date', () => {
  const member = structuredClone(members.everyday)
  member.workout = { id: 'overnight', date: '2026-11-29', status: 'completed', finishedAt: '2026-11-30T00:15:00Z', logs: {} }
  member.workoutHistory = [{ id: 'overnight', date: '2026-11-29', workout: structuredClone(member.workout) }]
  const sessions = recordedTraining(member, today)
  assert.equal(sessions.length, 1)
  assert.equal(sessions[0].date, '2026-11-29')
  assert.equal(trainingWeeks(sessions)[0].week, '2026-11-23')
})

test('transactional single-view check-in saves build matched sets and preserve legacy photos', () => {
  const dispatch = (state, type, payload) => researchReducer(state, { type, memberId: 'everyday', ...payload })
  let state = createResearchState(today)
  state = dispatch(state, 'SET_PREFERENCES', { patch: { photoCheckIns: true } })
  const legacy = { id: 'legacy', dataUrl: 'data:image/png;base64,abc', caption: 'Existing fictional image', at: today }
  state = dispatch(state, 'ADD_PHOTO', { photo: legacy })
  for (const pose of ['front', 'side', 'back']) {
    state = dispatch(state, 'ADD_PHOTO_SET', { photos: [{
      id: `check-in-${pose}`, dataUrl: 'data:image/png;base64,abc',
      caption: `Fictional ${pose} check-in`, at: today, pose, checkInDate: today,
    }] })
  }
  const { sets, generic } = photoCheckIns(state.members.everyday.photos, today)
  assert.equal(sets.length, 1)
  assert.ok(['front', 'side', 'back'].every(pose => sets[0][pose].length === 1))
  assert.deepEqual(generic, [legacy])
  const unchanged = structuredClone(state)
  assert.throws(() => dispatch(state, 'ADD_PHOTO_SET', { photos: [
    { id: 'valid-new', dataUrl: 'data:image/png;base64,abc', caption: 'Fictional front', pose: 'front', checkInDate: today },
    { id: 'invalid-new', dataUrl: 'data:image/png;base64,abc', caption: 'Fictional back', pose: 'back', checkInDate: '2026-12-02' },
  ] }), /date/)
  assert.deepEqual(state, unchanged)
})
