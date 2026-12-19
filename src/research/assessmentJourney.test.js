import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScenario, createMember, createResearchState, researchReducer } from './model.js'
import { assessmentDate, assessmentJourney, assessmentPath, assessmentReading, assessmentReportPath, assessmentRequestText, assessmentSelection, legacyAssessmentReport } from './assessmentJourney.js'
import { clientReturnPath, isAssessmentSelectionChange, memberSection } from './navigation.js'

const today = '2026-12-16'
const personas = ['everyday', 'recreational', 'competitive', 'longevity', 'returning']
const select = (query, journey) => assessmentSelection(new URLSearchParams(query), journey)

test('all five Assessment services use only their own recorded evidence without rewriting state', () => {
  for (const id of personas) {
    const member = createMember(id, today)
    const before = structuredClone(member)
    const journey = assessmentJourney(member, today)
    assert.equal(journey.hasData, true)
    assert.equal(journey.metrics.length, 3)
    assert.equal(journey.records.length, 2)
    assert.equal(journey.latestDate, member.evidence[0].date)
    assert.equal(journey.checkpoint, member.nextCheckpoint)
    for (const entry of journey.metrics) {
      assert.equal(entry.metric, member.evidence.find(metric => metric.id === entry.metric.id))
      assert.equal(entry.current.value, entry.metric.current)
      assert.equal(entry.before.value, entry.metric.baseline)
      assert.ok(entry.metric.source)
      assert.ok(entry.metric.protocol)
    }
    assert.deepEqual(member, before)
  }
})

test('new members never inherit fixture checks, dated histories or checkpoint attendance', () => {
  for (const id of personas) {
    const member = applyScenario(createMember(id, today), 'new', today)
    const journey = assessmentJourney(member, today)
    assert.deepEqual(journey.metrics, [])
    assert.deepEqual(journey.records, [])
    assert.equal(journey.hasData, false)
    assert.equal(journey.latestDate, null)
    assert.equal(journey.next, null)
    assert.equal(select('', journey).invalid, false)
    assert.equal(select('view=results&metric=anything', journey).invalid, true)
  }
})

test('undated, future and unrecorded measures cannot become personal results', () => {
  const member = createMember('everyday', today)
  member.evidence[0].recorded = false
  member.evidence[1].date = '2026-12-17'
  member.evidence[2].date = '2026-02-30'
  const journey = assessmentJourney(member, today)
  assert.equal(journey.hasData, false)
  assert.deepEqual(journey.records, [])
  assert.equal(assessmentDate('2026-02-30'), 'Date to agree')
})

test('history deduplicates dated observations, prioritizes the current measure and ignores unrelated/future records', () => {
  const member = createMember('everyday', today)
  member.evidence = [member.evidence[0]]
  const metric = member.evidence[0]
  member.assessmentHistory = [
    { evidenceId: metric.id, date: '2026-12-01', value: 7, note: 'First note' },
    { evidenceId: metric.id, date: '2026-12-01', value: 8, note: 'Corrected note' },
    { evidenceId: metric.id, date: metric.date, value: 999, note: 'Stale current value' },
    { evidenceId: metric.id, date: '2026-12-17', value: 100 },
    { evidenceId: metric.id, date: '2026-12-02', value: NaN },
    { evidenceId: 'unrelated', date: '2026-12-03', value: 5 },
  ]
  const journey = assessmentJourney(member, today)
  assert.deepEqual(journey.records.map(record => record.date), [metric.date, '2026-12-01', metric.baselineDate])
  assert.equal(journey.records[0].observations[0].value, metric.current)
  assert.equal(journey.records[1].observations[0].value, 8)
  assert.equal(assessmentReading(journey.metrics[0], '2026-12-01', member.assessmentHistory).metric.interpretation, 'Corrected note')
})

test('dated result projection does not attach today’s interpretation or action to an older observation', () => {
  const member = createMember('competitive', today)
  const journey = assessmentJourney(member, today)
  const entry = journey.metrics[0]
  const latest = assessmentReading(entry, '', [])
  assert.equal(latest.historical, false)
  assert.equal(latest.metric.interpretation, entry.metric.interpretation)
  assert.equal(latest.metric.coachAction, entry.metric.coachAction)
  const baseline = assessmentReading(entry, entry.points[0].date, [])
  assert.equal(baseline.historical, true)
  assert.equal(baseline.metric.current, entry.points[0].value)
  assert.equal(baseline.metric.baseline, null)
  assert.match(baseline.metric.interpretation, /No interpretation was recorded/)
  assert.notEqual(baseline.metric.coachAction, entry.metric.coachAction)
  assert.throws(() => assessmentReading(entry, '2026-01-01', []), /Choose a recorded date/)
  assert.equal(assessmentReading(null, '', []), null)
})

test('valid URL selections retain exact measure and date; invalid selections are explicitly flagged', () => {
  const member = createMember('longevity', today)
  const journey = assessmentJourney(member, today)
  const metric = member.evidence[1]
  const selected = select(`view=results&metric=${metric.id}&date=${metric.baselineDate}`, journey)
  assert.equal(selected.view, 'results')
  assert.equal(selected.metric.metric.id, metric.id)
  assert.equal(selected.date, metric.baselineDate)
  assert.equal(selected.invalid, false)
  for (const query of ['view=wrong', 'view=', 'metric=wrong', 'metric=', 'date=2026-02-30', 'date=2026-12-17', 'date=']) {
    assert.equal(select(query, journey).invalid, true, query)
  }
  for (const view of ['overview', 'results', 'history', 'visit']) assert.equal(select(`view=${view}`, journey).invalid, false)
})

test('dates with different measure coverage select a recorded measure, not another measure’s observation', () => {
  const member = createMember('recreational', today)
  member.evidence[1].date = '2026-12-12'
  const journey = assessmentJourney(member, today)
  const selected = select('view=history&date=2026-12-12', journey)
  assert.equal(selected.metric.metric.id, member.evidence[1].id)
  assert.equal(selected.date, '2026-12-12')
  const mismatch = select(`view=results&date=2026-12-12&metric=${member.evidence[0].id}`, journey)
  assert.equal(mismatch.invalid, true)
  assert.equal(mismatch.date, '')
})

test('assessment requests are ordinary explicit member messages, not bookings or invented coach replies', () => {
  const state = createResearchState(today)
  const member = state.members.everyday
  const journey = assessmentJourney(member, today)
  const text = assessmentRequestText(member, journey)
  assert.match(text, /arrange my next assessment review/)
  assert.ok(text.includes(member.goal))
  assert.ok(text.includes(assessmentDate(journey.checkpoint)))
  assert.match(text, /Please confirm/)
  const before = structuredClone(member)
  const next = researchReducer(state, { type: 'SEND_MESSAGE', memberId: member.id, sender: 'member', text, at: '2026-12-16T12:00:00Z' })
  assert.equal(next.members.everyday.messages.length, member.messages.length + 1)
  assert.equal(next.members.everyday.messages.at(-1).text, text)
  assert.equal(next.members.everyday.messages.at(-1).sender, 'member')
  assert.equal(next.members.everyday.reviewRequested, true)
  assert.equal(next.members.everyday.nextCheckpoint, member.nextCheckpoint)
  assert.deepEqual(member, before)
  const fresh = applyScenario(member, 'new', today)
  const firstText = assessmentRequestText(fresh, assessmentJourney(fresh, today))
  assert.match(firstText, /arrange my first assessment/)
  assert.doesNotMatch(firstText, /latest recorded|planned checkpoint/)
  assert.notEqual(text, firstText)
})

test('planned checkpoints can be due but never become attended visits or completed records', () => {
  const member = createMember('returning', today)
  const before = assessmentJourney(member, today)
  member.nextCheckpoint = today
  const due = assessmentJourney(member, today)
  assert.equal(due.due, true)
  assert.deepEqual(due.records, before.records)
  member.nextCheckpoint = 'invalid'
  assert.equal(assessmentJourney(member, today).checkpoint, null)
  assert.equal(assessmentJourney(member, today).due, false)
})

test('legacy full-report bookmarks retain domain, values and joint selections in the report library', () => {
  for (const query of ['section=physio&joint=ankle', 'section=performance&domain=jump&detail=values', 'domain=imtp', 'detail=charts']) {
    assert.equal(legacyAssessmentReport(new URLSearchParams(query)), `${assessmentReportPath}?${query}`)
  }
  assert.equal(legacyAssessmentReport(new URLSearchParams()), null)
  assert.equal(legacyAssessmentReport(new URLSearchParams('view=results&metric=jump')), null)
})

test('report, Studies and conversation returns accept complete internal selections without opening unrelated paths', () => {
  for (const path of [`${assessmentPath}?view=history&date=2026-12-13`, `${assessmentReportPath}?section=physio&joint=hip`]) {
    assert.equal(clientReturnPath(path), path)
    assert.equal(memberSection(path.split('?')[0]), 'assessment')
  }
  assert.equal(clientReturnPath('/experience/assessment/report/unknown'), '/experience')
  assert.equal(clientReturnPath('https://outside.test/experience/assessment/report'), '/experience')
})

test('measure/date changes preserve task scroll; changing Assessment page resets the page', () => {
  const before = { pathname: assessmentPath, search: '?view=results&metric=strength' }
  const after = { ...before, search: '?view=results&metric=walk&date=2026-12-13' }
  assert.equal(isAssessmentSelectionChange(before, after), true)
  assert.equal(isAssessmentSelectionChange(before, { ...after, search: '?view=history&metric=walk' }), false)
  assert.equal(isAssessmentSelectionChange(before, { ...after, pathname: assessmentReportPath }), false)
  assert.equal(isAssessmentSelectionChange(before, before), false)
  assert.equal(isAssessmentSelectionChange(null, after), false)
})
