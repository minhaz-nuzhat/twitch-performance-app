import test from 'node:test'
import assert from 'node:assert/strict'
import { createMembership, membershipDate, membershipJourney, membershipMoney, membershipPath, membershipPlans, membershipSelection, membershipUrl, validMembership } from './membershipJourney.js'
import { applyScenario, createMember, createResearchState, isResearchState, researchReducer } from './model.js'
import { clientPageOrigin } from './navigation.js'

const today = '2026-12-17'
const ids = ['everyday', 'recreational', 'competitive', 'longevity', 'returning']

test('all five memberships are separately authored, internally consistent and independently cloned', () => {
  const references = new Set()
  for (const id of ids) {
    const record = createMembership(id)
    assert.equal(validMembership(record, id), true)
    for (const item of record.payments) {
      assert.equal(references.has(item.id), false)
      references.add(item.id)
    }
    record.payments[0].amount = 0
    assert.notEqual(createMembership(id).payments[0].amount, 0)
  }
  assert.equal(createMembership('unknown'), null)
  assert.deepEqual(membershipPlans.map(item => item.price), [999, 2999, 5999])
})

test('membership periods and payment histories match each persona with no rank, usage or automatic renewal', () => {
  for (const id of ids) {
    const journey = membershipJourney(createMember(id, today), today)
    assert.equal(journey.plan.id, id === 'competitive' ? 'elite' : 'performance')
    assert.equal(journey.record.memberId, id)
    assert.equal(journey.status, ['longevity', 'competitive'].includes(id) ? 'ending' : 'active')
    assert.ok(journey.payments.every(item => item.paidOn <= today))
    assert.equal(journey.record.autoRenew, undefined)
    assert.equal(journey.record.assessmentsUsed, undefined)
  }
  assert.equal(membershipJourney(createMember('longevity', today), today).daysRemaining, 2)
  assert.equal(membershipJourney(createMember('recreational', today), today).current.amount, 8997)
  assert.equal(membershipJourney(createMember('returning', today), today).payments.length, 1)
})

test('end dates are inclusive, upcoming dates are not active, and old records never silently renew', () => {
  const member = createMember('longevity', today)
  assert.equal(membershipJourney(member, '2026-12-19').status, 'ending')
  assert.equal(membershipJourney(member, '2026-12-19').daysRemaining, 0)
  assert.equal(membershipJourney(member, '2026-12-20').status, 'expired')
  assert.equal(membershipJourney(member, '2027-12-17').current.end, '2026-12-19')
  const future = createMember('everyday', today)
  future.membership.payments = [future.membership.payments[1]]
  future.membership.payments[0].paidOn = '2026-11-29'
  assert.equal(membershipJourney(future, '2026-11-30').status, 'upcoming')
  assert.equal(membershipJourney(future, '2026-11-28').status, 'unrecorded')
})

test('future payments are never shown as paid and older periods remain independently viewable', () => {
  const member = createMember('everyday', today)
  const earlier = membershipJourney(member, '2026-11-20')
  assert.equal(earlier.current.id, 'TW-MS-202611')
  assert.equal(earlier.payments.length, 1)
  const current = membershipJourney(member, today)
  assert.equal(current.payments.length, 2)
  assert.equal(current.payments[1].id, earlier.current.id)
  assert.equal(membershipJourney(member, '2026-10-31').payments.length, 0)
})

test('prepaying a later period never hides the currently active one or confuses the latest payment', () => {
  const member = createMember('everyday', today)
  member.membership.payments.push({
    id: 'TW-MS-202701', paidOn: '2026-12-15', start: '2027-01-01', end: '2027-01-31',
    months: 1, amount: 2999, method: 'UPI at the gym', currency: 'INR',
  })
  const journey = membershipJourney(member, today)
  assert.equal(journey.status, 'active')
  assert.equal(journey.current.id, 'TW-MS-202612')
  assert.equal(journey.latestPayment.id, 'TW-MS-202701')
  assert.equal(journey.upcoming.start, '2027-01-01')
  assert.equal(membershipJourney(member, '2027-01-01').current.id, 'TW-MS-202701')
})

test('old browser saves receive stable fixtures but explicit missing and new-joiner records stay empty', () => {
  const member = createMember('everyday', today)
  const previous = structuredClone(member)
  delete member.membership
  assert.deepEqual(membershipJourney(member, today), membershipJourney(previous, today))
  assert.equal(member.membership, undefined)
  member.membership = null
  assert.equal(membershipJourney(member, today).status, 'unrecorded')
  for (const id of ids) {
    const fresh = applyScenario(createMember(id, today), 'new', today)
    assert.equal(fresh.membership, null)
    assert.equal(membershipJourney(fresh, today).status, 'unrecorded')
    delete fresh.membership
    assert.equal(membershipJourney(fresh, today).status, 'unrecorded')
  }
  assert.equal(membershipJourney({ id: 'unknown' }, today).status, 'unrecorded')
})

test('cross-persona, corrupt and unsupported records are explicit errors rather than sample fallbacks', () => {
  const original = createMember('everyday', today)
  const badRecords = [createMembership('recreational'), {}, { plan: 'Old plan', status: 'active' }]
  const changes = [
    record => { record.planId = 'unknown' },
    record => { record.payments = [] },
    record => { record.payments[0].amount = 1 },
    record => { record.payments[0].currency = 'USD' },
    record => { record.payments[0].end = '2026-11-29' },
    record => { record.payments[0].paidOn = '2026-11-02' },
    record => { record.payments[0].start = '2026-02-30' },
    record => { record.payments[0].months = 0 },
    record => { record.payments.push(record.payments[0]) },
    record => { record.payments[0].method = 'Full card number' },
  ]
  for (const change of changes) {
    const record = createMembership('everyday')
    change(record)
    badRecords.push(record)
  }
  for (const record of badRecords) {
    assert.equal(validMembership(record, original.id), false)
    assert.equal(membershipJourney({ ...original, membership: record }, today).status, 'invalid')
  }
  assert.throws(() => membershipJourney(original, '2026-02-30'), /valid scenario date/)
})

test('browsing is read-only and an explicit membership question changes only the own conversation', () => {
  const state = createResearchState(today)
  const before = structuredClone(state)
  for (const member of Object.values(state.members)) membershipJourney(member, today)
  assert.deepEqual(state, before)
  const next = researchReducer(state, { type: 'SEND_MESSAGE', memberId: 'everyday', sender: 'member', text: 'Could you help me understand my membership?' })
  const after = next.members.everyday
  for (const key of ['membership', 'program', 'preferences', 'onboarding', 'workout', 'evidence']) assert.deepEqual(after[key], before.members.everyday[key])
  for (const id of ids.slice(1)) assert.deepEqual(next.members[id], before.members[id])
  assert.equal(after.messages.length, before.members.everyday.messages.length + 1)
  assert.equal(isResearchState(JSON.parse(JSON.stringify(next))), true)
})

test('membership selections, INR amounts, dates and contextual returns preserve the right account view', () => {
  assert.deepEqual(membershipSelection(null), { view: 'membership', invalid: false })
  for (const view of ['membership', 'plans', 'billing']) assert.equal(membershipSelection(view).view, view)
  for (const view of ['', 'checkout', 'https://example.com']) assert.equal(membershipSelection(view).invalid, true)
  assert.equal(membershipUrl(), membershipPath)
  assert.equal(membershipUrl('billing'), `${membershipPath}?view=billing`)
  assert.match(membershipMoney(8997), /8,997/)
  assert.equal(membershipDate('2026-12-01'), '1 Dec 2026')
  assert.deepEqual(clientPageOrigin('/experience/settings?view=account', membershipPath), { path: '/experience/settings?view=account', label: 'Settings' })
  assert.equal(clientPageOrigin(`${membershipPath}?view=billing`, membershipPath).path, '/experience')
  assert.equal(clientPageOrigin('https://example.com', membershipPath).path, '/experience')
})
