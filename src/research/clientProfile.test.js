import test from 'node:test'
import assert from 'node:assert/strict'
import { profileAnswers, profileDraftPatch, answeredQuestions, personalProfileSections, preferredProfileGoal, profileAnswerLabel, profilePath, profileReviewDate, profileSelection, profileUrl } from './clientProfile.js'
import { createResearchState, researchReducer } from './model.js'

test('known persona and onboarding contexts are used without unrelated health defaults', () => {
  const answers = profileAnswers({ sport: 'Badminton', onboarding: { goal: 'Enjoy sport', experience: '1-3 years', schedule: 'My week varies' } }, { position: 'Doubles' })
  assert.equal(answers.q01, 'Badminton')
  assert.equal(answers.q02, 'Doubles')
  assert.equal(answers.q05, 'Enjoy sport')
  assert.equal(answers.q31, 'My week varies')
  assert.equal(answers.q04, undefined)
  assert.equal(answers.q12, undefined)
})

test('explicit blank draft values override known answers and non-string values remain blank', () => {
  const answers = profileAnswers({ sport: 'Cricket', onboarding: { fullProfile: { q01: '', q12: 0, q04: null, q11: 'None reported by member' } } })
  assert.equal(answers.q01, '')
  assert.equal(answers.q12, '')
  assert.equal(answers.q04, '')
  assert.equal(answers.q11, 'None reported by member')
  assert.equal(answeredQuestions([{ key: 'q01' }, { key: 'q11' }, { key: 'q12' }], answers), 1)
})

test('goal edits are intake requests, not training prescriptions or consent resets', () => {
  const patch = profileDraftPatch({ q05: 'Train for a race', q12: '0' }, 'q05')
  assert.deepEqual(patch, { fullProfile: { q05: 'Train for a race', q12: '0' }, preferredGoal: 'Train for a race' })
  for (const key of ['goal', 'completed', 'coachingConsent', 'researchConsent', 'photoCheckIns', 'insightMode', 'program']) assert.equal(key in patch, false)
})

test('only edited context fields are synced and additional health notes are explicit', () => {
  const answers = { q01: 'Walking', q03: '2 years', q31: '', q02b: 'Recreational', q05: 'Stay active' }
  assert.equal(profileDraftPatch(answers, 'q03').experience, '2 years')
  assert.equal(profileDraftPatch(answers, 'q02b').context, 'Recreational')
  assert.equal(profileDraftPatch(answers, 'q31').schedule, '')
  assert.equal(profileDraftPatch(answers, 'q01').sport, 'Walking')
  assert.equal('healthNotes' in profileDraftPatch(answers, 'q01'), false)
  assert.equal(profileDraftPatch(answers, null, '').healthNotes, '')
  assert.equal('sport' in profileDraftPatch(answers, null), false)
})

test('saving intake uses existing reducer without changing identity, plan or preferences', () => {
  let state = createResearchState('2026-12-04')
  for (const member of Object.values(state.members)) {
    const original = structuredClone(member)
    const patch = profileDraftPatch({ ...profileAnswers(member), q05: 'A new preferred goal', q04: '' }, 'q05', 'Discuss privately')
    state = researchReducer(state, { type: 'SET_ONBOARDING', memberId: member.id, patch })
    const saved = state.members[member.id]
    assert.equal(saved.onboarding.fullProfile.q05, 'A new preferred goal')
    assert.equal(saved.onboarding.healthNotes, 'Discuss privately')
    assert.equal(saved.onboarding.fullProfile.q04, '')
    assert.equal(saved.name, original.name)
    assert.equal(saved.goal, original.goal)
    assert.deepEqual(saved.program, original.program)
    assert.deepEqual(saved.preferences, original.preferences)
    assert.equal(saved.onboarding.coachingConsent, original.onboarding.coachingConsent)
    assert.equal(saved.onboarding.completed, original.onboarding.completed)
  }
})

test('optional notification and athletic-age settings use persistent preference patches', () => {
  const state = createResearchState('2026-12-04')
  const member = state.members.everyday
  const patch = { pushNotifications: true, sessionReminders: false, scoreAlerts: true, marketingEmails: false, showAthleteAge: true }
  const saved = researchReducer(state, { type: 'SET_PREFERENCES', memberId: member.id, patch }).members[member.id]
  for (const [key, value] of Object.entries(patch)) assert.equal(saved.preferences[key], value)
  assert.equal(saved.preferences.insightMode, member.preferences.insightMode)
  assert.equal(saved.preferences.researchConsent, member.preferences.researchConsent)
})

test('friendly context labels preserve raw values and unrelated or custom answers', () => {
  const member = createResearchState('2026-12-04').members.everyday
  const answers = profileAnswers(member, { athleteContext: 'general-fitness' })
  assert.equal(profileAnswerLabel('q02b', 'general-fitness'), 'Everyday fitness')
  assert.equal(profileAnswerLabel('q02b', 'recreational-sport'), 'Recreational sport')
  assert.equal(profileAnswerLabel('q02b', 'competitive-amateur'), 'Competitive amateur')
  assert.equal(profileAnswerLabel('q02b', 'returning'), 'Returning to training')
  assert.equal(profileAnswerLabel('q02b', 'My own context'), 'My own context')
  assert.equal(profileAnswerLabel('q02b', ''), '')
  assert.equal(profileAnswerLabel('q01', 'returning'), 'returning')
  assert.equal(profileDraftPatch(answers, null).fullProfile.q02b, answers.q02b)
})

test('personal question wording preserves question identities, types, order and source schema', () => {
  const original = [
    { id: 'sport', label: 'Sport', questions: [{ key: 'q01', label: 'Primary sport' }, { key: 'q02', label: 'Playing role' }] },
    { id: 'goals', label: 'Goals', questions: [{ key: 'q05', label: 'Current goal', long: true }, { key: 'q07', label: 'Event', type: 'date' }] },
  ]
  const before = structuredClone(original)
  const personal = personalProfileSections(original)
  assert.equal(personal[0].label, 'Activity & experience')
  assert.equal(personal[0].questions[1].label, 'Playing role, if relevant')
  assert.equal(personal[1].questions[0].label, 'What would you like to work toward?')
  assert.deepEqual(personal.map(item => item.questions.map(({ key, type, long }) => ({ key, type, long }))), original.map(item => item.questions.map(({ key, type, long }) => ({ key, type, long }))))
  assert.deepEqual(original, before)
})

test('profile URL selection keeps details and review sections through refresh and contextual return', () => {
  const sections = [{ id: 'sport' }, { id: 'health' }]
  assert.equal(profileUrl(), profilePath)
  for (const view of ['details', 'review']) {
    const url = profileUrl(view, 'health')
    const selection = profileSelection(new URLSearchParams(url.split('?')[1]), sections)
    assert.deepEqual(selection, { view, section: sections[1], invalid: false })
  }
  assert.deepEqual(profileSelection(new URLSearchParams(), sections), { view: 'overview', section: sections[0], invalid: false })
  assert.equal(profileSelection(new URLSearchParams('view=details&section=unknown'), sections).invalid, true)
  assert.equal(profileSelection(new URLSearchParams('view=unknown'), sections).view, 'overview')
  assert.equal(profileSelection(new URLSearchParams('view='), sections).invalid, true)
})

test('preferred goal is distinct from agreed goal without inventing a pending coach request', () => {
  const member = createResearchState('2026-12-04').members.everyday
  assert.equal(preferredProfileGoal(member, { q05: `  ${member.goal} ` }), null)
  assert.equal(preferredProfileGoal(member, { q05: '' }), null)
  assert.equal(preferredProfileGoal(member, {}), null)
  assert.equal(preferredProfileGoal(member, { q05: '  Run a 5K  ' }), 'Run a 5K')
  assert.equal(member.reviewRequested, false)
})

test('self-review is valid-dated and later edits invalidate only the review', () => {
  assert.equal(profileReviewDate(undefined), null)
  assert.equal(profileReviewDate('not a date'), null)
  assert.equal(profileReviewDate('2026-02-30T00:00:00Z'), null)
  const at = '2026-12-04T12:00:00Z'
  assert.match(profileReviewDate(at), /^2026-12-0[45]$/)
  let state = createResearchState('2026-12-04')
  for (const member of Object.values(state.members)) {
    const before = structuredClone(member)
    const answers = profileAnswers(member)
    state = researchReducer(state, { type: 'SET_ONBOARDING', memberId: member.id, patch: { ...profileDraftPatch(answers, null), profileReviewedAt: at } })
    assert.equal(state.members[member.id].onboarding.profileReviewedAt, at)
    state = researchReducer(state, { type: 'SET_ONBOARDING', memberId: member.id, patch: { ...profileDraftPatch({ ...answers, q31: '' }, 'q31'), profileReviewedAt: '' } })
    const saved = state.members[member.id]
    assert.equal(saved.onboarding.profileReviewedAt, '')
    for (const key of ['goal', 'goalWhy', 'program', 'preferences', 'messages', 'reviewRequested', 'coachReview', 'workout', 'name', 'sport']) assert.deepEqual(saved[key], before[key])
    for (const key of ['completed', 'goal', 'coachingConsent', 'researchConsent']) assert.deepEqual(saved.onboarding[key], before.onboarding[key])
  }
})
