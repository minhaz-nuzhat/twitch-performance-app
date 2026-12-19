import test from 'node:test'
import assert from 'node:assert/strict'
import { notificationPreferences, settingsAccountEmail, settingsOrigin, settingsPath, settingsSelection, settingsUrl, settingsViews } from './clientSettings.js'
import { createResearchState, researchReducer } from './model.js'

test('settings views are addressable and invalid selections are explicit', () => {
  assert.deepEqual(settingsSelection(null), { view: 'experience', invalid: false })
  assert.equal(settingsUrl(), settingsPath)
  for (const { id } of settingsViews) {
    const url = new URL(settingsUrl(id), 'https://client.invalid')
    assert.deepEqual(settingsSelection(url.searchParams.get('view')), { view: id, invalid: false })
  }
  for (const invalid of ['', 'notifications', 'unknown']) assert.deepEqual(settingsSelection(invalid), { view: 'experience', invalid: true })
})

test('settings returns preserve supported profile and photo selections and reject loops or unsafe origins', () => {
  assert.deepEqual(settingsOrigin('/experience/profile?view=details&section=health'), { path: '/experience/profile?view=details&section=health', label: 'My profile' })
  assert.deepEqual(settingsOrigin('/experience/progress/photos?pose=side'), { path: '/experience/progress/photos?pose=side', label: 'Photo check-ins' })
  for (const value of [undefined, '/experience/settings?view=privacy', 'https://elsewhere.invalid', '//elsewhere.invalid', '/experience/missing', '/experience\\settings']) assert.deepEqual(settingsOrigin(value), { path: '/experience', label: 'Today' })
})

test('account email belongs to the selected persona, never another saved identity', () => {
  const member = createResearchState('2026-12-18').members.everyday
  const user = { name: member.name, demoPersonaId: member.id, email: '  meera@example.com ' }
  assert.equal(settingsAccountEmail(member, user), 'meera@example.com')
  assert.equal(settingsAccountEmail(member, { ...user, demoPersonaId: 'returning' }), null)
  assert.equal(settingsAccountEmail(member, { ...user, name: 'Dev Menon' }), null)
  assert.equal(settingsAccountEmail(member, { ...user, email: '' }), null)
  assert.equal(settingsAccountEmail(member, null), null)
})

test('notification preferences retain every existing key without inventing delivery state', () => {
  assert.deepEqual(notificationPreferences.map(item => item.key), ['pushNotifications', 'sessionReminders', 'scoreAlerts', 'marketingEmails'])
  assert.equal(new Set(notificationPreferences.map(item => item.key)).size, 4)
  assert.ok(notificationPreferences.every(item => item.label && item.description))
  assert.match(notificationPreferences.find(item => item.key === 'scoreAlerts').description, /10 profile points/)
})

test('all personal settings persist independently without changing training, consent or other personas', () => {
  let state = createResearchState('2026-12-18')
  const keys = ['photoCheckIns', 'showAthleteAge', 'researchConsent', ...notificationPreferences.map(item => item.key)]
  for (const member of Object.values(state.members)) {
    for (const [key, value] of [...keys.flatMap(key => [[key, true], [key, false]]), ['insightMode', 'guided'], ['insightMode', 'advanced']]) {
      const before = structuredClone(state)
      state = researchReducer(state, { type: 'SET_PREFERENCES', memberId: member.id, patch: { [key]: value } })
      assert.equal(state.members[member.id].preferences[key], value)
      const expected = structuredClone(before)
      expected.members[member.id].preferences[key] = value
      assert.deepEqual(state, expected)
    }
  }
})

test('display choices hide rather than delete existing photos and research preference never supplies coaching consent', () => {
  const original = createResearchState('2026-12-18')
  original.members.everyday.photos = [{ id: 'existing-fixture', dataUrl: 'data:image/png;base64,abc', caption: 'Saved fixture' }]
  let state = researchReducer(original, { type: 'SET_PREFERENCES', memberId: 'everyday', patch: { photoCheckIns: false, researchConsent: true } })
  assert.deepEqual(state.members.everyday.photos, original.members.everyday.photos)
  assert.deepEqual(state.members.everyday.onboarding, original.members.everyday.onboarding)
  assert.equal(state.members.everyday.reviewRequested, original.members.everyday.reviewRequested)
  state = researchReducer(state, { type: 'SET_PREFERENCES', memberId: 'everyday', patch: { photoCheckIns: true } })
  assert.deepEqual(state.members.everyday.photos, original.members.everyday.photos)
})
