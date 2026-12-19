import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScenario, createResearchState, isResearchState, researchReducer } from './model.js'
import { bodySummary, bodyTimeline, calculateBmi, formatBodyChange, formatBodyValue, normalizeBodyGoal, normalizeBodyValues, validMeasurementDate } from './bodyMeasurements.js'
import { formatGoal, measurementChange, performanceGoal, performanceReadings } from './measurementChanges.js'

const today = '2026-12-01'
const record = (state, values = { weightKg: '74.2', heightCm: '178' }, fields = {}) => researchReducer(state, {
  type: 'RECORD_BODY_MEASUREMENTS', memberId: 'everyday', date: today, values,
  note: 'Same gym scale, shoes off, before training.', at: `${today}T12:00:00Z`, ...fields,
})

test('new and existing scenarios never acquire invented body measurements', () => {
  const state = createResearchState(today)
  for (const member of Object.values(state.members)) {
    assert.deepEqual(member.bodyMeasurements, [])
    assert.deepEqual(applyScenario(member, 'new', today).bodyMeasurements, [])
    assert.equal(bodySummary(member.bodyMeasurements, 'bmi', today).latest, null)
  }
})

test('BMI uses finite positive weight and centimetre height, without diagnostic categories', () => {
  assert.ok(Math.abs(calculateBmi(74.2, 178) - 23.4187602575) < 0.00001)
  assert.equal(formatBodyValue(calculateBmi(74.2, 178)), '23.42')
  for (const [weight, height] of [[0, 178], [74.2, 0], [null, 178], [74.2, null], [NaN, 178], [Infinity, 178], [74.2, '178'], [74.2, 1.78], [501, 178]]) assert.equal(calculateBmi(weight, height), null)
})

test('blank fields remain missing and invalid body values fail explicitly', () => {
  assert.deepEqual(normalizeBodyValues({ weightKg: '74.2', heightCm: ' ', bodyFatPercent: '' }), { weightKg: 74.2, heightCm: null, bodyFatPercent: null })
  for (const input of [{}, { weightKg: ' ' }, { weightKg: false }, { weightKg: 0 }, { weightKg: -1 }, { weightKg: Infinity }, { heightCm: 1.78 }, { heightCm: 301 }, { bodyFatPercent: 0 }, { bodyFatPercent: 100 }, { bodyFatPercent: 'unknown' }]) assert.throws(() => normalizeBodyValues(input))
})

test('recording is immutable, member-scoped, dated, and independent of performance baselines', () => {
  const state = createResearchState(today)
  const initial = structuredClone(state)
  const next = record(state)
  assert.deepEqual(state, initial)
  assert.equal(next.members.everyday.bodyMeasurements.length, 1)
  assert.equal(next.members.everyday.bodyMeasurements[0].source, 'Coach-recorded')
  assert.equal(next.members.everyday.bodyMeasurements[0].date, today)
  assert.equal(next.members.everyday.bodyMeasurements[0].bodyFatPercent, null)
  assert.deepEqual(next.members.competitive, state.members.competitive)
  assert.deepEqual(next.members.everyday.evidence, state.members.everyday.evidence)
  assert.deepEqual(next.members.everyday.workout, state.members.everyday.workout)
  assert.equal(isResearchState(JSON.parse(JSON.stringify(next))), true)
  const joined = createResearchState(today)
  joined.members.everyday = applyScenario(joined.members.everyday, 'new', today)
  assert.equal(record(joined).members.everyday.hasBaseline, false)
})

test('measurement dates and conditions must be real and not future-dated', () => {
  assert.equal(validMeasurementDate('2024-02-29'), true)
  for (const date of ['2026-02-29', '2026-11-31', '2026-12-01T12:00:00Z', '2026-13-01', '1899-12-31', null]) {
    assert.equal(validMeasurementDate(date), false)
    assert.throws(() => record(createResearchState(today), { weightKg: 74 }, { date }))
  }
  assert.throws(() => record(createResearchState(today), { weightKg: 74 }, { date: '2026-12-02' }), /on or before today/)
  assert.throws(() => record(createResearchState(today), { weightKg: 74 }, { note: ' ' }), /note is required/)
})

test('older saved states remain valid and gain body records without losing any saved work', () => {
  const state = createResearchState(today)
  for (const member of Object.values(state.members)) delete member.bodyMeasurements
  assert.equal(isResearchState(state), true)
  assert.equal(bodySummary(undefined, 'weightKg', today).latest, null)
  const next = record(state)
  assert.equal(isResearchState(next), true)
  assert.deepEqual(next.members.everyday.workout, state.members.everyday.workout)
  assert.equal(next.version, 1)
})

test('malformed persisted body data is rejected, not silently turned into zeroes', () => {
  for (const patch of [{ weightKg: '74' }, { date: '2026-02-30' }, { heightCm: undefined }, { note: '' }, { source: 'Automatic' }, { recordedAt: 'missing' }, { weightKg: null, heightCm: null, bodyFatPercent: null }]) {
    const state = record(createResearchState(today))
    Object.assign(state.members.everyday.bodyMeasurements[0], patch)
    assert.equal(isResearchState(state), false)
  }
})

test('overview and chart share chronological values and signed latest-date changes', () => {
  let state = createResearchState(today)
  state = record(state, { weightKg: 75, heightCm: 178 }, { date: '2026-11-28' })
  state = record(state, { weightKg: 76, heightCm: 178 }, { date: '2026-11-20' })
  state = record(state, { weightKg: 74.2, heightCm: 178 })
  const summary = bodySummary(state.members.everyday.bodyMeasurements, 'weightKg', today)
  assert.deepEqual(summary.points.map(point => point.value), [76, 75, 74.2])
  assert.equal(summary.latest.date, today)
  assert.equal(summary.previous.date, '2026-11-28')
  assert.equal(formatBodyChange(summary.change), '-0.8')
  assert.equal(formatBodyChange(0), '0')
  assert.equal(formatBodyChange(0.8), '+0.8')
  assert.equal(formatBodyChange(-0.001), '0')
  assert.equal(formatBodyChange(0.001), '0')
  assert.equal(bodySummary(state.members.everyday.bodyMeasurements, 'weightKg', '2026-11-19').change, null)
})

test('BMI never joins weight to height from a different entry, even on the same day', () => {
  let state = record(createResearchState(today), { heightCm: 178 })
  state = record(state, { weightKg: 74.2 })
  assert.equal(bodyTimeline(state.members.everyday.bodyMeasurements, 'bmi', today).length, 0)
  assert.equal(bodyTimeline(state.members.everyday.bodyMeasurements, 'bodyFatPercent', today).length, 0)
  state = record(state)
  assert.equal(bodyTimeline(state.members.everyday.bodyMeasurements, 'bmi', today).length, 1)
})

test('same-day entries preserve audit records but chart only the last saved value per metric', () => {
  let state = record(createResearchState(today), { weightKg: 75, heightCm: 178 }, { at: `${today}T16:00:00+05:30` })
  state = record(state, { weightKg: 74.2 }, { at: `${today}T12:00:00Z` })
  state = record(state, { heightCm: 179 }, { at: `${today}T13:00:00Z` })
  const records = state.members.everyday.bodyMeasurements
  assert.equal(records.length, 3)
  assert.equal(bodySummary(records, 'weightKg', today).latest.value, 74.2)
  assert.equal(bodySummary(records, 'weightKg', today).change, null)
  assert.equal(bodySummary(records, 'heightCm', today).latest.value, 179)
  assert.equal(bodySummary(records, 'bmi', today).latest.heightCm, 178)
  const corrected = record(state, { weightKg: 79.8 }, { at: `${today}T11:00:00Z` }).members.everyday.bodyMeasurements
  assert.equal(bodySummary(corrected, 'weightKg', today).latest.value, 79.8, 'Append order is authoritative even after a device clock correction')
  assert.throws(() => bodyTimeline(records, 'unknown', today), /known body/)
  assert.throws(() => bodyTimeline(records, 'weightKg', '2026-11-31'), /valid comparison date/)
})

test('up and down arrows are independent of whether movement is toward a goal', () => {
  const gainGoal = { min: 80, max: null }
  const reductionGoal = { min: null, max: 74 }
  assert.deepEqual(measurementChange(79, 78, gainGoal), { change: 1, direction: 'up', tone: 'positive', label: 'Toward goal' })
  assert.deepEqual(measurementChange(79, 78, reductionGoal), { change: 1, direction: 'up', tone: 'negative', label: 'Away from goal' })
  assert.deepEqual(measurementChange(78, 79, reductionGoal), { change: -1, direction: 'down', tone: 'positive', label: 'Toward goal' })
  assert.deepEqual(measurementChange(78, 79, gainGoal), { change: -1, direction: 'down', tone: 'negative', label: 'Away from goal' })
})

test('ranges, overshooting and remaining within the goal are not treated as lower-is-always-better', () => {
  const goal = { min: 72, max: 74 }
  assert.equal(measurementChange(73, 75, goal).label, 'Goal reached')
  assert.equal(measurementChange(73, 75, goal).tone, 'positive')
  assert.equal(measurementChange(73, 72, goal).tone, 'neutral')
  assert.equal(measurementChange(73, 72, goal).label, 'Within goal')
  assert.equal(measurementChange(71, 72, goal).tone, 'negative')
  assert.equal(measurementChange(71, 75, { min: 74, max: 74 }).tone, 'negative')
  assert.equal(measurementChange(73, 75, { min: 74, max: 74 }).label, 'Same goal distance')
})

test('missing goals, missing dates and rounded zeroes remain neutral without inventing comparisons', () => {
  assert.equal(measurementChange(79, 80).tone, 'neutral')
  assert.equal(measurementChange(79, 80).direction, 'down')
  assert.equal(measurementChange(79, 80).label, 'Goal not set')
  for (const previous of [undefined, null, NaN, Infinity]) assert.equal(measurementChange(79, previous).change, null)
  for (const change of [0, 0.001, -0.001]) assert.deepEqual(measurementChange(79 + change, 79, { min: null, max: 74 }), { change: 0, direction: 'same', tone: 'neutral', label: 'No change' })
  for (const goal of [{ min: null, max: null }, { min: 80, max: 70 }, { min: '70', max: null }, { min: NaN, max: 80 }]) assert.throws(() => measurementChange(79, 80, goal), /valid measurement comparison goal/)
})

test('performance goals respect the measure direction and do not mark exceeding a minimum goal as bad', () => {
  const strength = { target: 20, higherIsBetter: true }
  const timed = { target: 6, higherIsBetter: false }
  assert.deepEqual(performanceGoal(strength), { min: 20, max: null })
  assert.deepEqual(performanceGoal(timed), { min: null, max: 6 })
  assert.equal(measurementChange(18, 15, performanceGoal(strength)).tone, 'positive')
  assert.equal(measurementChange(7, 8, performanceGoal(timed)).tone, 'positive')
  assert.equal(measurementChange(22, 21, performanceGoal(strength)).label, 'Within goal')
  assert.equal(measurementChange(5, 6, performanceGoal(timed)).tone, 'neutral')
  assert.equal(performanceGoal({ target: 20 }), null)
  assert.equal(performanceGoal({ target: NaN, higherIsBetter: true }), null)
})

test('performance comparisons use dated baseline/checkpoints and the latest authoritative result', () => {
  const metric = { id: 'strength', baseline: 100, baselineDate: '2026-11-01', current: 116, date: '2026-11-20', recorded: true }
  const history = [
    { evidenceId: 'strength', value: 110, date: '2026-11-07' },
    { evidenceId: 'strength', value: 114, date: '2026-11-20' },
    { evidenceId: 'strength', value: 999, date: '2026-11-21' },
    { evidenceId: 'other', value: 999, date: '2026-11-10' },
    { evidenceId: 'strength', value: 999, date: '2026-02-30' },
  ]
  assert.deepEqual(performanceReadings(metric, history, today), [{ date: '2026-11-01', value: 100 }, { date: '2026-11-07', value: 110 }, { date: '2026-11-20', value: 116 }])
  assert.deepEqual(performanceReadings({ ...metric, recorded: false }, history, today), [])
  assert.deepEqual(performanceReadings({ ...metric, date: '2026-12-02' }, history, today), [])
  assert.equal(performanceReadings({ ...metric, baselineDate: 'missing' }, [], today).length, 1)
  assert.equal(performanceReadings({ ...metric, baselineDate: metric.date }, [], today).length, 1)
})

const setGoal = (state, goal = { min: '78', max: '80' }, fields = {}) => researchReducer(state, {
  type: 'SET_BODY_GOAL', memberId: 'everyday', metricId: 'weightKg', goal,
  note: 'Fictional coach-agreed maintenance range; review with the member.', at: `${today}T12:00:00Z`, ...fields,
})

test('coach body goals are explicit, member-scoped, persistent and do not alter any recorded results', () => {
  const state = record(createResearchState(today))
  const original = structuredClone(state)
  const next = setGoal(state)
  assert.deepEqual(state, original)
  assert.deepEqual(next.members.everyday.bodyGoals.weightKg, { min: 78, max: 80, note: 'Fictional coach-agreed maintenance range; review with the member.', updatedAt: `${today}T12:00:00Z` })
  assert.deepEqual(next.members.everyday.bodyMeasurements, original.members.everyday.bodyMeasurements)
  assert.deepEqual(next.members.everyday.evidence, original.members.everyday.evidence)
  assert.deepEqual(next.members.everyday.workout, original.members.everyday.workout)
  assert.deepEqual(next.members.recreational, original.members.recreational)
  assert.equal(isResearchState(JSON.parse(JSON.stringify(next))), true)
  assert.deepEqual(applyScenario(next.members.everyday, 'new', today).bodyGoals, {})
})

test('body goal input validates bounds, context, metric and timestamp explicitly', () => {
  assert.deepEqual(normalizeBodyGoal('weightKg', { min: null, max: '74' }), { min: null, max: 74 })
  assert.deepEqual(normalizeBodyGoal('bmi', { min: '23', max: '23' }), { min: 23, max: 23 })
  for (const goal of [{}, { min: false, max: 80 }, { min: 81, max: 80 }, { min: 0, max: 80 }, { min: 80, max: Infinity }]) assert.throws(() => setGoal(createResearchState(today), goal))
  assert.throws(() => setGoal(createResearchState(today), { min: 170, max: 180 }, { metricId: 'heightCm' }), /context measure/)
  assert.throws(() => setGoal(createResearchState(today), { min: 78, max: 80 }, { note: ' ' }), /Goal context is required/)
  assert.throws(() => setGoal(createResearchState(today), { min: 78, max: 80 }, { at: 'invalid' }), /valid goal timestamp/)
})

test('older saves without goals remain valid and corrupt goal data is rejected', () => {
  const legacy = createResearchState(today)
  for (const member of Object.values(legacy.members)) delete member.bodyGoals
  assert.equal(isResearchState(legacy), true)
  assert.equal(isResearchState(setGoal(legacy)), true)
  for (const patch of [{ min: '78' }, { min: 82, max: 80 }, { note: '' }, { updatedAt: 'missing' }, { min: null, max: null }]) {
    const state = setGoal(createResearchState(today))
    Object.assign(state.members.everyday.bodyGoals.weightKg, patch)
    assert.equal(isResearchState(state), false)
  }
  const state = createResearchState(today)
  state.members.everyday.bodyGoals = { heightCm: { min: 180, max: null, note: 'Not an allowed training goal', updatedAt: `${today}T12:00:00Z` } }
  assert.equal(isResearchState(state), false)
})

test('clearing a goal preserves arrows and measurements but removes goal colouring', () => {
  const state = setGoal(record(createResearchState(today)))
  const cleared = researchReducer(state, { type: 'CLEAR_BODY_GOAL', memberId: 'everyday', metricId: 'weightKg' })
  assert.deepEqual(cleared.members.everyday.bodyMeasurements, state.members.everyday.bodyMeasurements)
  assert.deepEqual(cleared.members.everyday.bodyGoals, {})
  assert.equal(measurementChange(79, 81, cleared.members.everyday.bodyGoals.weightKg).tone, 'neutral')
  assert.equal(isResearchState(cleared), true)
  assert.throws(() => researchReducer(cleared, { type: 'CLEAR_BODY_GOAL', memberId: 'everyday', metricId: 'weightKg' }), /No goal/)
  assert.equal(formatGoal({ min: 78, max: 80 }, 'kg'), 'Goal 78-80 kg')
  assert.equal(formatGoal({ min: 78, max: null }, 'kg'), 'At least 78 kg')
  assert.equal(formatGoal({ min: null, max: 80 }, 'kg'), 'At most 80 kg')
})
