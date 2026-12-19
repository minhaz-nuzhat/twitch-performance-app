import test from 'node:test'
import assert from 'node:assert/strict'
import { athleticAgeVisible, performanceProfile } from './performanceProduct.js'
import { createMember, applyScenario } from './model.js'

test('native athletic-age display requires explicit showAthleteAge preference', () => {
  for (const member of [undefined, {}, { preferences: {} }, { preferences: { showAthleteAge: false } }, { preferences: { showAthleteAge: 'true' } }]) {
    assert.equal(athleticAgeVisible(member), false)
  }
  assert.equal(athleticAgeVisible({ preferences: { showAthleteAge: true } }), true)
})

test('each persona has a distinct profile with their own dated evidence and reasoning', () => {
  const profiles = ['everyday', 'recreational', 'competitive', 'longevity', 'returning'].map(id => {
    const member = createMember(id, '2026-12-16')
    const profile = performanceProfile(member, '2026-12-16')
    assert.equal(profile.evidence[0].metric.id, member.evidence[0].id)
    assert.equal(profile.date, '2026-12-13')
    assert.equal(profile.baselineDate, '2026-11-18')
    assert.equal(profile.dimensions.length, 11)
    assert.equal(profile.radarData.length, 8)
    assert.equal(profile.history.length, 2)
    assert.equal(profile.composite - profile.previous, profile.change)
    assert.equal(profile.history[1].composite, profile.composite)
    assert.equal(profile.history[0].composite, profile.previous)
    assert.equal(profile.composite, Math.round(profile.radarData.reduce((sum, item) => sum + item.current, 0) / 8))
    for (const dimension of profile.dimensions) {
      assert.equal(dimension.score - dimension.previous, dimension.change)
      assert.ok(dimension.score >= 0 && dimension.score <= 100)
      assert.ok(dimension.method.length > 0)
    }
    return profile
  })
  assert.equal(new Set(profiles.map(profile => profile.focus)).size, 5)
  assert.equal(new Set(profiles.map(profile => JSON.stringify(profile.radarData))).size, 5)
})

test('profiles do not backfill an unassessed new member or mutate saved data', () => {
  const member = createMember('everyday', '2026-12-16')
  const snapshot = structuredClone(member)
  performanceProfile(member, '2026-12-16')
  assert.deepEqual(member, snapshot)
  assert.equal(performanceProfile(applyScenario(member, 'new', '2026-12-16'), '2026-12-16'), null)
  assert.equal(performanceProfile({ ...member, assessmentHistory: [], evidence: [] }, '2026-12-16'), null)
  assert.equal(performanceProfile(member, '2020-01-01'), null)
  assert.throws(() => performanceProfile({ ...member, id: 'unknown' }, '2026-12-16'), /No performance profile/)
})
