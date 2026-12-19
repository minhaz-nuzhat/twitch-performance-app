import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScenario, createMember, createResearchState, researchReducer } from './model.js'
import { legacyPhysioReport, physioJourney, physioPath, physioReportPath, physioRequestText, physioSelection } from './physioJourney.js'
import { clientReturnPath, memberSection } from './navigation.js'

const today = '2026-12-16'
const personas = ['everyday', 'recreational', 'competitive', 'longevity', 'returning']

test('all five Physio journeys relate to their own activities without generating clinical findings', () => {
  const titles = []
  for (const id of personas) {
    const member = createMember(id, today)
    const before = structuredClone(member)
    const journey = physioJourney(member)
    titles.push(journey.focus.title)
    assert.ok(journey.focus.detail.length > 30)
    assert.ok(journey.focus.question.endsWith('?'))
    assert.equal(journey.sharedDiscomfort, false)
    assert.equal(journey.report, undefined)
    assert.deepEqual(member, before)
    assert.ok(physioRequestText(member).includes(member.goal))
  }
  assert.equal(new Set(titles).size, 5)
  assert.match(physioJourney(createMember('recreational', today)).focus.title, /badminton/)
  assert.match(physioJourney(createMember('competitive', today)).focus.title, /cricket/)
})

test('new members receive support without borrowing a report, clearance or planned appointment', () => {
  for (const id of personas) {
    const member = applyScenario(createMember(id, today), 'new', today)
    const journey = physioJourney(member)
    assert.equal(journey.sharedDiscomfort, false)
    const request = physioRequestText(member)
    assert.doesNotMatch(request, /checkpoint|diagnos|clearance|Lavanya/)
    assert.match(request, /confirm availability/)
  }
})

test('only submitted workout discomfort is surfaced, never an unsent draft or an inferred injury', () => {
  const member = createMember('returning', today)
  member.workout.draft.discomfort = true
  assert.equal(physioJourney(member).sharedDiscomfort, false)
  member.workout.feedback.discomfort = true
  member.workout.feedback.status = 'not-shared'
  assert.equal(physioJourney(member).sharedDiscomfort, false)
  for (const status of ['pending', 'reviewed']) {
    member.workout.feedback.status = status
    assert.equal(physioJourney(member).sharedDiscomfort, true)
    assert.match(physioRequestText(member), /flagged discomfort in my saved workout feedback/)
  }
  member.workout.feedback.discomfort = false
  assert.equal(physioJourney(member).sharedDiscomfort, false)
})

test('physio requests persist as explicit ordinary messages without changing training or confirming a visit', () => {
  const state = createResearchState(today)
  const before = structuredClone(state)
  const member = state.members.longevity
  const text = physioRequestText(member)
  const result = researchReducer(state, { type: 'SEND_MESSAGE', memberId: member.id, sender: 'member', text, at: `${today}T10:00:00Z` })
  assert.equal(result.members.longevity.messages.at(-1).text, text)
  assert.equal(result.members.longevity.reviewRequested, true)
  assert.equal(result.members.longevity.messages.length, member.messages.length + 1)
  assert.deepEqual(result.members.longevity.program, member.program)
  assert.equal(result.members.longevity.nextCheckpoint, member.nextCheckpoint)
  assert.deepEqual(state, before)
})

test('service URL validation is separate from original findings and joint-result bookmarks', () => {
  for (const view of ['overview', 'visit', 'reports']) {
    assert.deepEqual(physioSelection(new URLSearchParams(`view=${view}`)), { view, invalid: false })
    assert.equal(legacyPhysioReport(new URLSearchParams(`view=${view}`)), null)
  }
  assert.deepEqual(physioSelection(new URLSearchParams()), { view: 'overview', invalid: false })
  assert.equal(legacyPhysioReport(new URLSearchParams()), null)
  for (const query of ['view=wrong', 'view=']) assert.equal(physioSelection(new URLSearchParams(query)).invalid, true)
  for (const query of ['view=results&joint=ankle', 'view=findings', 'joint=shoulder']) {
    assert.equal(legacyPhysioReport(new URLSearchParams(query)), `${physioReportPath}?${query}`)
  }
})

test('personal and library contexts return safely from messages and Studies under Assessment navigation', () => {
  for (const path of [`${physioPath}?view=visit`, `${physioPath}?view=reports`, `${physioReportPath}?view=results&joint=knee`]) {
    assert.equal(clientReturnPath(path), path)
    assert.equal(memberSection(path.split('?')[0]), 'assessment')
  }
  for (const path of ['/experience/physio/report/unknown', 'https://outside.test/experience/physio/report']) {
    assert.equal(clientReturnPath(path), '/experience')
  }
})
