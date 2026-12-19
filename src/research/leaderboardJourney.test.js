import test from 'node:test'
import assert from 'node:assert/strict'
import { mockLeaderboard } from '../data/mockData.js'
import { applyScenario, createMember, SCENARIOS } from './model.js'
import { clientMenuItems, clientPageOrigin, memberSection } from './navigation.js'
import { isTopFiveRank, leaderboardPath, leaderboardPosition, leaderboardRows, leaderboardSelection, leaderboardUrl } from './leaderboardJourney.js'

const today = '2026-12-18'
const ids = ['everyday', 'recreational', 'competitive', 'longevity', 'returning']

test('only explicit integer positions one through five qualify for an automatic spotlight', () => {
  for (const rank of [1, 2, 3, 4, 5]) assert.equal(isTopFiveRank(rank), true)
  for (const rank of [0, -1, 6, 20, 1.5, '2', null, undefined, NaN, Infinity, true]) assert.equal(isTopFiveRank(rank), false)
})

test('Arjun is the sole linked top-five example and other personas never inherit the original current-user flag', () => {
  for (const id of ids) {
    const member = createMember(id, today)
    const position = leaderboardPosition(member)
    if (id === 'competitive') {
      assert.equal(position.rank, 2)
      assert.equal(position.score, 68)
      assert.equal(position.name, member.name)
    } else assert.equal(position, null)
  }
  assert.equal(leaderboardPosition(null), null)
  assert.equal(leaderboardPosition({ id: 'unknown', name: 'Arjun Sharma', hasBaseline: true }), null)
  assert.equal(leaderboardPosition({ ...createMember('everyday', today), name: 'Arjun Sharma' }), null)
  assert.equal(leaderboardPosition({ ...createMember('competitive', today), name: 'Different member' }), null)
})

test('a new joiner cannot inherit the rank and non-training scenario changes do not recalculate it', () => {
  for (const id of ids) {
    const member = createMember(id, today)
    assert.equal(leaderboardPosition(applyScenario(member, 'new', today)), null)
    assert.equal(leaderboardPosition({ ...member, hasBaseline: false }), null)
  }
  for (const { id } of SCENARIOS.filter(item => item.id !== 'new')) {
    assert.equal(leaderboardPosition(applyScenario(createMember('competitive', today), id, today)).rank, 2)
  }
})

test('the original five positions, programs, scores and changes are preserved without mutating source data', () => {
  const before = structuredClone(mockLeaderboard)
  assert.deepEqual(leaderboardRows.map(row => row.rank), [1, 2, 3, 4, 5])
  for (const [index, row] of leaderboardRows.entries()) {
    const original = mockLeaderboard.members[index]
    for (const key of ['rank', 'name', 'program', 'score', 'trend']) assert.equal(row[key], original[key])
    assert.equal(row.isCurrentUser, undefined)
    assert.ok(row.initials.length >= 2)
  }
  assert.deepEqual(mockLeaderboard, before)
})

test('personal measurements, membership, attendance and consent never manufacture a rank or alter records', () => {
  for (const id of ids) {
    const member = createMember(id, today)
    member.completedSessions = 100
    member.preferences.researchConsent = true
    member.membership = { planId: 'elite' }
    member.evidence = member.evidence.map(metric => ({ ...metric, current: 9999 }))
    const before = structuredClone(member)
    assert.equal(leaderboardPosition(member)?.rank || null, id === 'competitive' ? 2 : null)
    assert.deepEqual(member, before)
  }
})

test('all members retain menu access, Progress ownership and safe URL-addressable context', () => {
  assert.equal(clientMenuItems.find(item => item.path === leaderboardPath).label, 'Leaderboard')
  assert.equal(memberSection(leaderboardPath), 'progress')
  assert.deepEqual(leaderboardSelection(null), { view: 'ranking', invalid: false })
  for (const view of ['ranking', 'context']) assert.deepEqual(leaderboardSelection(view), { view, invalid: false })
  for (const view of ['', 'buy', 'https://example.com']) assert.deepEqual(leaderboardSelection(view), { view: 'ranking', invalid: true })
  assert.equal(leaderboardUrl(), leaderboardPath)
  assert.equal(leaderboardUrl('context'), `${leaderboardPath}?view=context`)
  assert.deepEqual(clientPageOrigin('/experience', leaderboardPath), { path: '/experience', label: 'Today' })
  assert.equal(clientPageOrigin(`${leaderboardPath}?view=context`, leaderboardPath).path, '/experience')
  assert.equal(clientPageOrigin('https://example.com', leaderboardPath).path, '/experience')
})
