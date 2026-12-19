import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScenario, createMember, createResearchState, localDate, researchReducer } from './model.js'
import { coachingJourney, coachingReturn, conversationGroups, conversationTime, guidancePath } from './coachingJourney.js'
import { messagesPath, workoutPath } from './navigation.js'

const today = '2026-12-17'

test('all five journeys use their own recorded recommendation and goal without rewriting state', () => {
  const state = createResearchState(today)
  const before = JSON.stringify(state)
  const notes = Object.values(state.members).map(member => {
    const journey = coachingJourney(member, today)
    assert.equal(journey.note.text, member.coachReview.note)
    assert.equal(journey.note.date, '2026-12-16')
    assert.equal(journey.pending, member.id === 'returning')
    assert.ok(journey.checkpoint)
    return journey.note.text
  })
  assert.equal(new Set(notes).size, 5)
  assert.equal(JSON.stringify(state), before)
})

test('pending feedback and requests never turn an earlier note into a new coach response', () => {
  const member = createMember('everyday', today)
  const completed = applyScenario(member, 'completed', today)
  const pending = coachingJourney(completed, today)
  assert.equal(pending.pending, true)
  assert.equal(pending.feedbackPending, true)
  assert.equal(pending.note.text, member.coachReview.note)
  assert.equal(pending.action.path, messagesPath)
  assert.match(pending.pendingDetail, /not a new reply/)
  const reviewed = coachingJourney(applyScenario(member, 'reviewed', today), today)
  assert.equal(reviewed.pending, false)
  assert.equal(reviewed.reviewed, true)
  assert.notEqual(reviewed.note.text, member.coachReview.note)
})

test('no-plan, missing-note, active-session and rest-day actions respect actual member state', () => {
  const member = createMember('everyday', today)
  const noPlan = coachingJourney(applyScenario(member, 'no-plan', today), today)
  assert.equal(noPlan.action.path, messagesPath)
  const active = structuredClone(member)
  active.workout.status = 'active'
  assert.equal(coachingJourney(active, today).action.path, workoutPath)
  const rest = coachingJourney(applyScenario(member, 'rest', today), today)
  assert.equal(rest.action.path, '/experience/training/plan')
  assert.equal(rest.action.label, 'See my next session')
  const newcomer = applyScenario(member, 'new', today)
  assert.equal(coachingJourney(newcomer, today).action.path, messagesPath)
  for (const review of [undefined, { note: '   ', at: today }, { note: 'No date' }, { note: 'Bad date', at: '2026-02-31T12:00:00' }, { note: 'Future', at: '2026-12-18T12:00:00' }]) {
    const journey = coachingJourney({ ...member, coachReview: review }, today)
    assert.equal(journey.note, null)
    assert.equal(journey.action.path, messagesPath)
  }
})

test('ordinary messages wait for review and cannot manufacture coach responses, appointments or plan edits', () => {
  const state = createResearchState(today)
  const before = state.members.everyday
  const next = researchReducer(state, { type: 'SEND_MESSAGE', memberId: 'everyday', sender: 'member', text: 'Can we review my technique?', at: `${today}T12:00:00` })
  const member = next.members.everyday
  assert.equal(member.messages.length, before.messages.length + 1)
  assert.equal(member.messages.at(-1).sender, 'member')
  assert.deepEqual(member.coachReview, before.coachReview)
  assert.deepEqual(member.program, before.program)
  assert.equal(member.nextCheckpoint, before.nextCheckpoint)
  assert.equal(coachingJourney(member, today).pending, true)
})

test('conversation groups preserve exact saved messages, sender, order and repeated dates', () => {
  const messages = [
    { id: 'one', sender: 'coach', text: 'Existing note', at: '2026-12-16T10:00:00' },
    { id: 'two', sender: 'member', text: 'My first question', at: `${today}T09:00:00` },
    { id: 'three', sender: 'member', text: 'A second detail', at: `${today}T09:01:00` },
    { id: 'four', sender: 'coach', text: 'Earlier imported note', at: '2026-12-16T10:30:00' },
    { id: 'unknown', sender: 'member', text: 'Undated', at: 'invalid' },
  ]
  const before = JSON.stringify(messages)
  const groups = conversationGroups(messages, today)
  assert.equal(groups.length, 4)
  assert.equal(groups[1].label, 'Today')
  assert.equal(groups[1].messages.length, 2)
  assert.equal(groups[3].label, 'Date unavailable')
  assert.equal(conversationTime('invalid'), 'Time unavailable')
  assert.equal(conversationTime('2026-02-31T10:00:00'), 'Time unavailable')
  assert.deepEqual(groups.flatMap(group => group.messages), messages)
  assert.equal(new Set(groups.map(group => group.key)).size, groups.length)
  assert.equal(JSON.stringify(messages), before)
  assert.deepEqual(conversationGroups([], today), [])
})

test('conversation date groups and time labels agree in the reader’s time zone', () => {
  const previous = process.env.TZ
  try {
    process.env.TZ = 'Asia/Kolkata'
    const at = '2026-12-16T20:00:00Z'
    const groups = conversationGroups([{ id: 'midnight', sender: 'member', text: 'Question', at }], today)
    assert.equal(localDate(new Date(at)), today)
    assert.equal(groups[0].label, 'Today')
    assert.match(conversationTime(at), /1:30/)
    const member = createMember('everyday', today)
    member.coachReview = { note: 'Review around midnight', at }
    assert.equal(coachingJourney(member, today).note.date, today)
  } finally {
    if (previous === undefined) delete process.env.TZ
    else process.env.TZ = previous
  }
})

test('coaching navigation preserves supported report/workout selections and rejects unsafe or circular returns', () => {
  for (const path of [
    '/experience/assessment/report?section=performance&domain=jump&detail=values',
    '/experience/physio/report?view=results&joint=wrist',
    `${workoutPath}?panel=sets`,
    '/experience/training/history/session-one',
    guidancePath,
  ]) assert.equal(coachingReturn(path).path, path)
  assert.equal(coachingReturn('/experience/assessment/report').label, 'Assessment report')
  assert.equal(coachingReturn('/experience/physio/report').label, 'Movement report')
  for (const path of [messagesPath, `${messagesPath}?x=1`, 'https://external.test', '//external.test', '/experience/not-real']) assert.equal(coachingReturn(path).path, '/experience')
})
