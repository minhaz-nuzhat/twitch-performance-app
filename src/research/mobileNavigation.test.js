import test from 'node:test'
import assert from 'node:assert/strict'
import { dataSciencePath, memberSection, memberSections, assessmentReturnPath } from './navigation.js'
import { exerciseLibrary, referenceVideo } from './exerciseReferences.js'
import { mockExerciseLibrary } from '../data/mockTrainerData.js'
import { createMember } from './model.js'
import { scienceMethods } from './scienceMethods.js'
import { assessmentDomains } from './assessmentReport.js'
import { assessmentDomainMethods, dimensionReferenceIds, kpiReferenceIds, memberMetricMethods, memberMetricReferenceIds, referencesFor, scientificReferences } from '../data/scientificReferences.js'
import { DIMENSION_TOOLTIPS, KPI_TOOLTIPS, DERIVED_TOOLTIPS } from '../data/scienceTooltips.js'

test('four mobile sections consistently own their child destinations', () => {
  assert.deepEqual(memberSections.map(item => item.label), ['Today', 'Train', 'Progress', 'Care'])
  for (const [path, section] of [
    ['/experience', 'today'], ['/experience/training', 'train'], ['/experience/training/library', 'train'],
    ['/experience/progress', 'progress'], ['/experience/evidence', 'progress'], ['/experience/assessment', 'progress'],
    ['/experience/progress/studies', 'progress'], ['/experience/care', 'care'], ['/experience/coach', 'care'],
    ['/experience/nutrition', 'care'], ['/experience/account', null], ['/experience/setup', null],
    ['/experience/training-fake', null],
  ]) assert.equal(memberSection(path), section, path)
})

test('assessment return links accept only supported internal origins', () => {
  for (const path of ['/experience', '/experience/progress', '/experience/care']) assert.equal(assessmentReturnPath(path), path)
  for (const path of [undefined, '/outside', 'https://example.com', '//example.com']) assert.equal(assessmentReturnPath(path), '/experience/progress')
})

test('Data & science stays under Progress and full reports can return to the hub', () => {
  assert.equal(memberSection(dataSciencePath), 'progress')
  assert.equal(memberSection(`${dataSciencePath}/original`), 'progress')
  assert.equal(assessmentReturnPath(dataSciencePath), dataSciencePath)
  for (const path of [`${dataSciencePath}/outside`, `${dataSciencePath}?redirect=https://example.com`]) {
    assert.equal(assessmentReturnPath(path), '/experience/progress')
  }
})

test('the original exercise catalog is preserved without borrowing videos for different variations', () => {
  const member = createMember('competitive', '2026-12-01')
  const before = structuredClone(member)
  const original = structuredClone(mockExerciseLibrary)
  const entries = exerciseLibrary(member.program)
  assert.equal(entries.filter(item => item.inSession).length, member.program.exercises.length)
  for (const item of mockExerciseLibrary) assert.ok(entries.some(entry => entry.name.toLowerCase() === item.name.toLowerCase()), item.name)
  assert.equal(entries.find(item => item.key === 'session:squat').video.url, mockExerciseLibrary.find(item => item.name === 'Back Squat').videoUrl)
  assert.equal(entries.find(item => item.key === 'session:split').video.status, 'missing')
  assert.equal(new Set(entries.map(item => item.key)).size, entries.length)
  assert.deepEqual(member, before)
  assert.deepEqual(mockExerciseLibrary, original)
  assert.equal(exerciseLibrary(null).length, mockExerciseLibrary.length)
})

test('external video references reject unsupported URLs rather than rendering unsafe links', () => {
  assert.equal(referenceVideo('').status, 'missing')
  for (const value of ['javascript:alert(1)', 'http://www.youtube.com/watch?v=example', 'https://example.com/video', 'not a URL']) {
    assert.deepEqual(referenceVideo(value), { url: null, status: 'unsupported' })
  }
  assert.equal(referenceVideo('https://youtu.be/example').status, 'available')
})

test('methods document calculations and distinguish study evidence from sample thresholds', () => {
  assert.equal(new Set(scienceMethods.map(item => item.id)).size, scienceMethods.length)
  for (const method of scienceMethods) for (const field of ['title', 'summary', 'formula', 'limits', 'source']) assert.ok(method[field].trim())
  for (const method of scienceMethods) assert.equal(referencesFor(method.referenceIds).length, method.referenceIds.length)
  for (const id of ['attendance', 'target-distance', 'assessment', 'scores']) assert.deepEqual(scienceMethods.find(item => item.id === id).referenceIds, [])
  assert.match(scienceMethods.find(item => item.id === 'assessment').source, /thresholds still require team verification/)
})

test('bibliography entries are complete, unique and link to valid DOI records', () => {
  assert.equal(scientificReferences.length, 17)
  assert.equal(new Set(scientificReferences.map(item => item.id)).size, scientificReferences.length)
  assert.equal(new Set(scientificReferences.map(item => item.doi.toLowerCase())).size, scientificReferences.length)
  for (const item of scientificReferences) {
    for (const field of ['id', 'authors', 'title', 'journal', 'doi', 'type', 'supports', 'limits']) assert.ok(item[field].trim(), `${item.id}: ${field}`)
    assert.ok(Number.isInteger(item.year) && item.year >= 1900)
    assert.match(item.doi, /^10\.\d{4,9}\/\S+$/)
    assert.equal(new URL(`https://doi.org/${item.doi}`).hostname, 'doi.org')
  }
  assert.throws(() => referencesFor(['invented-study']), /Unknown scientific reference/)
})

test('all assessment domains and legacy metric explanations have explicit reference mappings', () => {
  for (const domain of assessmentDomains) assert.ok(scienceMethods.some(item => item.id === assessmentDomainMethods[domain.id]), domain.id)
  for (const [tooltips, mapping] of [[KPI_TOOLTIPS, kpiReferenceIds], [DIMENSION_TOOLTIPS, dimensionReferenceIds]]) {
    assert.deepEqual(Object.keys(mapping).sort(), Object.keys(tooltips).sort())
    for (const ids of Object.values(mapping)) referencesFor(ids)
  }
  for (const [id, ids] of Object.entries(memberMetricReferenceIds)) {
    referencesFor(ids)
    assert.ok(scienceMethods.some(item => item.id === memberMetricMethods[id]))
    assert.ok(['everyday', 'recreational', 'competitive', 'longevity', 'returning'].some(persona => createMember(persona, '2026-12-01').evidence.some(metric => metric.id === id)))
  }
})

test('source-specific caveats prevent related evidence being mistaken for validation', () => {
  const get = id => referencesFor([id])[0]
  assert.match(get('soucie-rom').limits, /Passive, not active ROM/)
  assert.match(get('bell-bess').limits, /modified protocol/)
  assert.match(get('thomas-dsi').limits, /squat jumps, not.*CMJ/)
  assert.equal(get('thomas-dsi').doi, '10.1123/ijspp.2014-0255')
  assert.match(get('jones-chair').limits, /58, outside/)
  assert.match(get('louder-rsi').limits, /drop-jump mRSI label/)
  assert.match(get('impellizzeri-acwr').limits, /caution, not an endorsement/)
  assert.match(get('zourdos-rir').limits, /estimate, not a sensor measurement/)
  assert.match(DIMENSION_TOOLTIPS['Force Index'], /N\/kg/)
  assert.match(DERIVED_TOOLTIPS.athleticAge, /not.*validated/)
  assert.match(scienceMethods.find(item => item.id === 'rir').limits, /does not trigger automatic load changes/)
})
