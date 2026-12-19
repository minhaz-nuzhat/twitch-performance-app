import test from 'node:test'
import assert from 'node:assert/strict'
import { clientJourneyState, clientMenuItems, clientMenuItemSelected, clientPageLabel, clientPageOrigin, mobileMenuGroups, dataSciencePath, memberSection, memberSections, assessmentReturnPath, isPhotoComparisonChange, isWorkoutGuideChange, performanceProfilePath, performanceReturnPath } from './navigation.js'

test('every supported client destination has an accurate exit label, including reports and task details', () => {
  for (const [path, label] of [
    ['/experience/training?view=overview', 'Training'],
    ['/experience/training/calendar?month=2026-12&date=2026-12-18', 'Training calendar'],
    ['/experience/training/session', 'Workout'],
    ['/experience/training/history/saved-1?filter=partial', 'Saved workout'],
    ['/experience/assessment/report?section=performance&domain=cmj&detail=values', 'Assessment report'],
    ['/experience/physio/report?view=results&joint=hip', 'Movement report'],
    ['/experience/progress/studies?method=cmj', 'Studies & methods'],
    ['/experience/progress/science/original?view=dimensions', 'Source examples'],
    ['/experience/messages', 'Conversation'],
    ['/experience/performance?view=dimensions', 'Data & AI insights'],
    ['/experience/evidence?group=performance&detail=history', 'My measurements'],
  ]) assert.equal(clientPageLabel(path), label, path)
})

test('contextual exits reject self loops and invalid origins while retaining exact selections', () => {
  const fallback = '/experience/progress?view=trends&metric=walk'
  assert.deepEqual(clientPageOrigin('/experience/assessment/report?domain=cmj&detail=values', '/experience/progress/studies'), {
    path: '/experience/assessment/report?domain=cmj&detail=values', label: 'Assessment report',
  })
  for (const value of ['/experience/evidence?detail=history', 'https://outside.test', '/experience/unknown', undefined]) {
    assert.deepEqual(clientPageOrigin(value, '/experience/evidence', fallback), { path: fallback, label: 'Progress' })
  }
})

test('nested client journeys retain their parent return context without changing it or member state', () => {
  const root = { pathname: '/experience/progress/goals', search: '?metric=walk', state: null }
  const science = { pathname: dataSciencePath, search: '', state: clientJourneyState(root) }
  const report = { pathname: '/experience/assessment/report', search: '?section=performance&domain=cmj&detail=values', state: clientJourneyState(science) }
  const before = structuredClone(report)
  const studies = clientJourneyState(report)
  assert.equal(studies.returnTo, `${report.pathname}${report.search}`)
  assert.deepEqual(studies.returnState, report.state)
  assert.deepEqual(studies.returnState.returnState, science.state)
  assert.equal(studies.returnState.returnState.returnTo, `${root.pathname}${root.search}`)
  assert.deepEqual(report, before)
  assert.equal(clientJourneyState({ pathname: '/outside', search: '?x=1', state: null }).returnTo, '/experience')
})

test('mobile directory groups retain all 18 destinations exactly once without changing the desktop order', () => {
  const items = [clientMenuItems[0], ...mobileMenuGroups.flatMap(group => group.items)]
  assert.equal(items.length, 18)
  assert.equal(new Set(items.map(item => item.path)).size, 18)
  assert.deepEqual(items.map(item => item.path).sort(), clientMenuItems.map(item => item.path).sort())
  assert.deepEqual(mobileMenuGroups.map(group => group.label), ['Train & fuel', 'Your care', 'Your progress', 'Insights & community', 'Your account'])
  assert.ok(items.every(item => item.label && item.icon))
  assert.equal(clientMenuItems[0].label, 'Today')
  assert.equal(clientMenuItems[1].label, 'Training plan')
  assert.equal(clientMenuItems.at(-1).label, 'Settings')
})

test('mobile selected destinations respect query filters and keep view/detail/menu selections', () => {
  const body = clientMenuItems.find(item => item.group === 'progress' && item.icon === 'ruler')
  assert.equal(clientMenuItemSelected(body, '/experience/evidence', '?group=body&detail=method&metric=weightKg&menu=open'), true)
  assert.equal(clientMenuItemSelected(body, '/experience/evidence', '?group=performance'), false)
  for (const [label, pathname, search] of [
    ['Assessment', '/experience/assessment', '?view=history&menu=open'],
    ['Settings', '/experience/settings', '?view=privacy&menu=open'],
    ['Leaderboard', '/experience/leaderboard', '?view=context&menu=open'],
    ['Training plan', '/experience/training/plan', '?menu=open'],
  ]) assert.equal(clientMenuItemSelected(clientMenuItems.find(item => item.label === label), pathname, search), true)
  assert.equal(clientMenuItemSelected(clientMenuItems[0], '/experience/progress'), false)
})

test('photo comparison selection changes preserve scroll only within the photo task', () => {
  const previous = { pathname: '/experience/progress/photos', search: '?pose=front&before=2026-11-01' }
  const current = { ...previous, search: '?pose=front&before=2026-11-01&after=2026-12-01' }
  assert.equal(isPhotoComparisonChange(previous, current), true)
  assert.equal(isPhotoComparisonChange(current, previous), true)
  assert.equal(isPhotoComparisonChange(null, current), false)
  assert.equal(isPhotoComparisonChange(previous, previous), false)
  assert.equal(isPhotoComparisonChange(previous, { ...current, search: `${current.search}&metric=strength` }), false)
  assert.equal(isPhotoComparisonChange(previous, { ...current, pathname: '/coach' }), false)
})
import { exerciseLibrary, referenceVideo } from './exerciseReferences.js'
import { mockExerciseLibrary } from '../data/mockTrainerData.js'
import { createMember } from './model.js'
import { scienceMethods } from './scienceMethods.js'
import { assessmentDomains } from './assessmentReport.js'
import { assessmentDomainMethods, dimensionReferenceIds, kpiReferenceIds, memberMetricMethods, memberMetricReferenceIds, referencesFor, scientificReferences } from '../data/scientificReferences.js'
import { DIMENSION_TOOLTIPS, KPI_TOOLTIPS, DERIVED_TOOLTIPS } from '../data/scienceTooltips.js'

test('five mobile sections consistently own their complete product and service destinations', () => {
  assert.deepEqual(memberSections.map(item => item.label), ['Today', 'Train', 'Progress', 'Nutrition', 'Assessment'])
  for (const [path, section] of [
    ['/experience', 'today'], ['/experience/training', 'train'], ['/experience/training/library', 'train'],
    ['/experience/progress', 'progress'], ['/experience/evidence', 'progress'], ['/experience/assessment', 'assessment'],
    ['/experience/progress/studies', 'progress'], ['/experience/performance', 'progress'], ['/experience/physio', 'assessment'],
    ['/experience/messages', null], ['/experience/guidance', null], ['/experience/nutrition', 'nutrition'],
    ['/experience/profile', null], ['/experience/settings', null], ['/experience/setup', null],
    ['/experience/training-fake', null],
  ]) assert.equal(memberSection(path), section, path)
})

test('assessment return links accept only supported internal origins', () => {
  for (const path of ['/experience', '/experience/progress', '/experience/care']) assert.equal(assessmentReturnPath(path), path)
  for (const path of [undefined, '/outside', 'https://example.com', '//example.com']) assert.equal(assessmentReturnPath(path), '/experience/progress')
})

test('the original Performance profile has a direct Today return without changing archive exits', () => {
  assert.equal(performanceProfilePath, '/performance')
  assert.equal(performanceReturnPath(performanceProfilePath, '/experience'), '/experience')
  for (const origin of [undefined, '/outside', '//example.com', 'https://example.com', '/experience?redirect=outside']) {
    assert.equal(performanceReturnPath(performanceProfilePath, origin), dataSciencePath)
  }
  assert.equal(performanceReturnPath('/progress', '/experience'), dataSciencePath)
})

test('workout guide history does not steal modal return focus or reset task scrolling', () => {
  const workout = { pathname: '/experience/training', search: '?context=demo' }
  const guide = { ...workout, search: '?context=demo&guide=session%3Asquat' }
  assert.equal(isWorkoutGuideChange(workout, guide), true)
  assert.equal(isWorkoutGuideChange(guide, workout), true)
  assert.equal(isWorkoutGuideChange(null, guide), false)
  assert.equal(isWorkoutGuideChange(workout, workout), false)
  assert.equal(isWorkoutGuideChange(workout, { ...guide, search: '?context=changed&guide=session%3Asquat' }), false)
  assert.equal(isWorkoutGuideChange(workout, { ...guide, pathname: '/experience/training/library' }), false)
  for (const pathname of ['/experience/training/session', '/experience/training/plan', '/experience/training/history/saved-session']) {
    assert.equal(isWorkoutGuideChange({ ...workout, pathname }, { ...guide, pathname }), true)
  }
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
  for (const value of ['https://youtu.be/ultWZbUMPL8', 'https://www.youtube.com/watch?v=ultWZbUMPL8&t=10', 'https://m.youtube.com/shorts/ultWZbUMPL8', 'https://www.youtube.com/embed/ultWZbUMPL8', 'https://www.youtube.com/live/ultWZbUMPL8']) {
    assert.equal(referenceVideo(value).status, 'available', value)
  }
  for (const value of ['https://youtu.be/example', 'https://www.youtube.com/', 'https://www.youtube.com/@channel', 'https://www.youtube.com/watch?v=', 'https://www.youtube.com:1234/watch?v=ultWZbUMPL8']) {
    assert.equal(referenceVideo(value).status, 'unsupported', value)
  }
  for (const item of mockExerciseLibrary) {
    assert.equal(referenceVideo(item.videoUrl).status, item.videoUrl ? 'available' : 'missing', item.name)
  }
})

test('methods document calculations and distinguish study evidence from sample thresholds', () => {
  assert.equal(new Set(scienceMethods.map(item => item.id)).size, scienceMethods.length)
  for (const method of scienceMethods) for (const field of ['title', 'summary', 'formula', 'limits', 'source']) assert.ok(method[field].trim())
  for (const method of scienceMethods) assert.equal(referencesFor(method.referenceIds).length, method.referenceIds.length)
  for (const id of ['attendance', 'target-distance', 'assessment', 'scores']) assert.deepEqual(scienceMethods.find(item => item.id === id).referenceIds, [])
  assert.match(scienceMethods.find(item => item.id === 'assessment').limits, /Planned targets are not population cut-offs/)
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
