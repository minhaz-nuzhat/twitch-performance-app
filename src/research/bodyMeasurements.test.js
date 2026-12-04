import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScenario, createResearchState, isResearchState, researchReducer } from './model.js'
import { bodySummary, bodyTimeline, calculateBmi, formatBodyChange, formatBodyValue, normalizeBodyValues, validMeasurementDate } from './bodyMeasurements.js'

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
