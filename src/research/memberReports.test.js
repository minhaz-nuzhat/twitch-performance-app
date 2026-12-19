import test from 'node:test'
import assert from 'node:assert/strict'
import { applyScenario, createResearchState } from './model.js'
import { memberReports } from './memberReports.js'
import { assessmentDomains, assessmentPrintTables, originalPerformanceReport, originalPhysioReport, physioCounts } from './assessmentReport.js'
import { scienceMethods } from './scienceMethods.js'
import { clientAssessmentVisuals, clientChartMaximum, clientReportCaveat, clientSourceTableTitle } from './clientAssessment.js'

const today = '2026-12-16'
const members = () => Object.values(createResearchState(today).members)
const round = value => Math.round(value * 100) / 100
const difference = (left, right) => round(Math.abs(left - right) / Math.max(left, right) * 100)

test('all five members own distinct complete reports, findings, source values and ROM', () => {
  const reports = members().map(member => {
    const report = memberReports(member, today)
    assert.equal(report.performance.member.name, member.name)
    assert.equal(report.performance.member.id, member.id)
    assert.equal(report.performance.goal, member.goal)
    assert.equal(report.physio.memberId, member.id)
    assert.equal(report.date, '2026-12-13')
    assert.equal(report.physio.date, report.performance.member.date)
    assert.equal(report.physio.joints.length, 6)
    assert.equal(physioCounts(report.physio).total, 26)
    assert.deepEqual(Object.keys(report.performance.sections).sort(), assessmentDomains.map(item => item.id).sort())
    assert.doesNotMatch(JSON.stringify(report), /Lavanya|Snehit|March|ACL|injury risk increases|Original sample/i)
    for (const section of Object.values(report.performance.sections)) {
      if (section.status === 'not-assessed') {
        assert.ok(section.reason)
        assert.equal(section.table, undefined)
      } else {
        assert.ok(scienceMethods.some(method => method.id === section.methodId))
        assert.ok(section.protocol)
      }
    }
    return report
  })
  for (const pick of [
    report => report.performance.kpis[0].value,
    report => report.performance.coachNote,
    report => report.physio.summary.primaryFinding,
    report => JSON.stringify(report.physio.joints),
    report => JSON.stringify(report.performance.sections.lowerBody.kneeData),
  ]) assert.equal(new Set(reports.map(pick)).size, 5)
})

test('goal-check snapshots match their own original records including sources and protocols', () => {
  for (const member of members()) {
    const { performance } = memberReports(member, today)
    assert.equal(performance.recordedChecks.length, 3)
    for (const check of performance.recordedChecks) {
      const metric = member.evidence.find(item => item.id === check.evidenceId)
      const original = member.assessmentHistory.find(item => item.id === `${metric.id}-initial`)
      assert.equal(check.value, original.value)
      assert.equal(check.date, original.date)
      assert.equal(check.source, metric.source)
      assert.equal(check.protocol, metric.protocol)
    }
    if (['everyday', 'longevity'].includes(member.id)) {
      assert.equal(performance.sections.aerobic.primaryMeasurement.value, performance.recordedChecks.find(item => item.evidenceId === 'walk').value)
      assert.equal(performance.sections.aerobic.vo2, null)
    }
  }
})

test('force, side differences, strength ratios, jump derivations, DSI and aerobic estimates agree', () => {
  for (const member of members()) {
    const { sections, kpis } = memberReports(member, today).performance
    const imtp = sections.imtp
    const left = Number.parseFloat(imtp.summary.find(item => item.label === 'Left contribution').value)
    const right = Number.parseFloat(imtp.summary.find(item => item.label === 'Right contribution').value)
    const force = left + right
    assert.equal(Number(kpis[0].value), force)
    assert.equal(imtp.donut.value, difference(left, right))
    for (const [index, side] of ['left', 'right'].entries()) {
      assert.equal(sections.lowerBody.hqData[index].actual, round(sections.lowerBody.kneeData[1][side] / sections.lowerBody.kneeData[0][side] * 100))
      assert.equal(Number(sections.lowerBody.table.find(item => item.factor === `${index === 0 ? 'Left' : 'Right'} knee flexor:extensor force ratio (%)`).result), sections.lowerBody.hqData[index].actual)
    }
    for (const pair of [...sections.lowerBody.kneeData, ...sections.lowerBody.hipData]) {
      assert.equal(sections.lowerBody.asymmetryData.find(item => item.name === pair.name).value, difference(pair.left, pair.right))
    }
    if (sections.jump.status !== 'not-assessed') {
      const height = Number(sections.jump.cmjTable.find(item => item.factor === 'Jump height (cm)').result)
      assert.equal(Number(sections.jump.cmjTable.find(item => item.factor === 'Derived flight time (s)').result), round(Math.sqrt(8 * height / 100 / 9.81)))
      assert.equal(Number(sections.jump.cmjTable.find(item => item.factor === 'Derived take-off velocity (m/s)').result), round(Math.sqrt(2 * 9.81 * height / 100)))
      sections.jump.cmjPhases.forEach((phase, index) => assert.equal(phase.value, sections.jump.cmjLR[index].left + sections.jump.cmjLR[index].right))
      assert.equal(sections.aerobic.dsiData[0].value, round(sections.jump.cmjPhases[1].value / force))
    }
    if (sections.aerobic.vo2 !== null) assert.equal(sections.aerobic.vo2, round((sections.aerobic.primaryMeasurement.value - 504.9) / 44.73))
  }
})

test('client visuals use exact saved series and units without inferred normative bands', () => {
  for (const member of members()) {
    const report = memberReports(member, today).performance
    const before = JSON.stringify(report)
    for (const { id } of assessmentDomains) {
      const charts = clientAssessmentVisuals(report, id)
      const section = report.sections[id]
      if (section.status === 'not-assessed') {
        assert.deepEqual(charts, [])
        continue
      }
      assert.ok(charts.length)
      for (const chart of charts) {
        assert.ok(chart.title)
        assert.ok(chart.unit)
        assert.ok(chart.rows.length)
        for (const row of chart.rows) {
          assert.ok(row.name)
          for (const series of chart.series) {
            assert.ok(Number.isFinite(row[series.key]))
            assert.ok(row[series.key] >= 0)
            assert.ok(row[series.key] <= clientChartMaximum(chart))
          }
        }
      }
    }
    assert.deepEqual(clientAssessmentVisuals(report, 'lowerBody')[0].rows, report.sections.lowerBody.kneeData)
    assert.deepEqual(clientAssessmentVisuals(report, 'upperBody')[0].rows, report.sections.upperBody.shoulderData)
    assert.deepEqual(clientAssessmentVisuals(report, 'upperBody')[2].rows, report.sections.upperBody.gripData)
    assert.deepEqual(clientAssessmentVisuals(report, 'aerobic')[0].rows[0].value, report.sections.aerobic.primaryMeasurement.value)
    const vo2Chart = clientAssessmentVisuals(report, 'aerobic').find(chart => chart.unit === 'ml/kg/min')
    assert.equal(vo2Chart?.rows[0].value ?? null, report.sections.aerobic.vo2)
    for (const domain of ['lowerBody', 'upperBody']) {
      for (const chart of clientAssessmentVisuals(report, domain).filter(item => item.unit !== '%')) assert.equal(chart.unit, 'kg-force')
      assert.ok(report.sections[domain].table.some(item => item.factor.includes('(kg-force)')))
      assert.ok(!report.sections[domain].table.some(item => item.factor.includes('(kg)')))
    }
    for (const table of assessmentPrintTables(report)) {
      const section = report.sections[table.id.split('-')[0]]
      assert.ok(clientSourceTableTitle(table, section))
    }
    assert.equal(JSON.stringify(report), before)
  }
  assert.match(clientReportCaveat, /illustrative/)
  assert.match(clientReportCaveat, /No age-, sex- or sport-matched population norms/)
})

test('Kavita and Dev have no invented jump, throw, drop-jump or DSI results', () => {
  for (const member of members().filter(item => ['longevity', 'returning'].includes(item.id))) {
    const { sections } = memberReports(member, today).performance
    assert.equal(sections.jump.status, 'not-assessed')
    assert.equal(sections.medBall.status, 'not-assessed')
    assert.deepEqual(sections.aerobic.dsiData, [])
    assert.equal(sections.aerobic.vo2, null)
    assert.equal(sections.aerobic.methodId, 'assessment')
    if (member.id === 'longevity') {
      assert.equal(sections.bess.title, 'Supported balance holds')
      assert.equal(sections.bess.chart.data[0].value, member.evidence.find(item => item.id === 'balance').current)
    }
  }
})

test('print tables preserve every personal chart series and source row without original-report leakage', () => {
  for (const member of members()) {
    const { performance } = memberReports(member, today)
    const tables = assessmentPrintTables(performance)
    function verify(value, path) {
      if (Array.isArray(value)) {
        if (!value.length) return
        const table = tables.find(item => item.id === path.join('-'))
        assert.ok(table, path.join('.'))
        assert.equal(table.rows.length, value.length)
        value.forEach((row, index) => Object.entries(row).forEach(([key, cell]) => {
          if (!['color', 'fill'].includes(key)) assert.equal(table.rows[index][table.columns.indexOf(key)], cell)
        }))
      } else if (value && typeof value === 'object') {
        Object.entries(value).forEach(([key, child]) => verify(child, [...path, key]))
      }
    }
    Object.entries(performance.sections).forEach(([id, section]) => verify(section, [id]))
    assert.ok(performance.fullResultsSummary.some(row => row.assessment === performance.sections.medBall.title))
    assert.doesNotMatch(JSON.stringify(tables), /Lavanya|Snehit|undefined|NaN/)
  }
})

test('later goal checks do not silently rewrite an already dated complete report', () => {
  for (const member of members()) {
    const before = memberReports(member, today)
    const metric = member.evidence[0]
    member.evidence[0] = { ...metric, current: metric.current + 2, date: today }
    member.assessmentHistory.push({ id: 'later-review', evidenceId: metric.id, value: metric.current + 2, date: today })
    assert.deepEqual(memberReports(member, today), before)
  }
})

test('unavailable, incomplete, unrecorded, mismatched and future evidence never gets a report', () => {
  assert.equal(memberReports(null, today), null)
  for (const member of members()) {
    assert.equal(memberReports(applyScenario(member, 'new', today), today), null)
    for (const alter of [
      copy => { copy.id = 'unknown' },
      copy => { delete copy.assessmentHistory },
      copy => { copy.assessmentHistory = [] },
      copy => { copy.evidence[0].id = 'unknown' },
      copy => { copy.evidence[0].recorded = false },
      copy => { copy.assessmentHistory[0].value = NaN },
      copy => { copy.assessmentHistory[0].date = 'invalid' },
      copy => { copy.assessmentHistory[0].date = '2026-12-17' },
      copy => { copy.assessmentHistory[0].date = '2026-12-12' },
    ]) {
      const copy = structuredClone(member)
      alter(copy)
      assert.equal(memberReports(copy, today), null)
    }
    const newcomer = applyScenario(member, 'new', today)
    newcomer.hasBaseline = true
    newcomer.evidence[0].recorded = true
    newcomer.assessmentHistory = [{ id: `${newcomer.evidence[0].id}-initial`, evidenceId: newcomer.evidence[0].id, value: 10, date: today }]
    assert.equal(memberReports(newcomer, today), null)
  }
})

test('report generation mutates neither member state nor preserved legacy reports', () => {
  const state = createResearchState(today)
  const before = JSON.stringify([state, originalPerformanceReport, originalPhysioReport])
  Object.values(state.members).forEach(member => memberReports(member, today))
  assert.equal(JSON.stringify([state, originalPerformanceReport, originalPhysioReport]), before)
})
