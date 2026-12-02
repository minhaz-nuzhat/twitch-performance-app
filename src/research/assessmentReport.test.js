import test from 'node:test'
import assert from 'node:assert/strict'
import { mockAssessmentReport, mockPhysioRomAssessment } from '../data/mockData.js'
import { assessmentDomains, assessmentPrintTables, originalPerformanceReport, originalPhysioReport, physioCounts } from './assessmentReport.js'

test('full report retains the original named sample rather than relabelling it as a demo member', () => {
  assert.equal(originalPerformanceReport, mockAssessmentReport)
  assert.equal(originalPhysioReport, mockPhysioRomAssessment)
  assert.equal(originalPerformanceReport.member.name, 'Lavanya C')
  assert.ok(originalPerformanceReport.member.coach)
  assert.ok(originalPhysioReport.assessor)
  assert.ok(originalPhysioReport.reviewedBy)
})

test('every original performance domain remains available', () => {
  assert.deepEqual(assessmentDomains.map(({ id }) => id).sort(), Object.keys(mockAssessmentReport.sections).sort())
  assert.equal(assessmentDomains.length, 7)
})

test('physio overview counts all 26 original movements across six joints without assigning a health score', () => {
  assert.equal(originalPhysioReport.joints.length, 6)
  assert.deepEqual(physioCounts(), { total: 26, review: 3, within: 23 })
})

test('print tables preserve every source row, including raw chart series not in the old summary', () => {
  const tables = assessmentPrintTables()
  function verify(value, path) {
    if (Array.isArray(value)) {
      if (!value.length) return
      const table = tables.find((item) => item.id === path.join('-'))
      assert.ok(table, `Missing print dataset: ${path.join('.')}`)
      assert.equal(table.rows.length, value.length)
      value.forEach((row, index) => {
        for (const [key, cell] of Object.entries(row)) {
          if (['color', 'fill'].includes(key)) continue
          assert.equal(table.rows[index][table.columns.indexOf(key)], cell)
        }
      })
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([key, child]) => verify(child, [...path, key]))
    }
  }
  Object.entries(mockAssessmentReport.sections).forEach(([id, section]) => verify(section, [id]))
  assert.ok(tables.find(({ id }) => id === 'medBall-throwData'))
  assert.ok(tables.find(({ id }) => id === 'imtp-chart-data'))
  assert.ok(tables.find(({ id }) => id === 'jump-dropJumpTable'))
})

test('building printable data never changes original measurements or authored comments', () => {
  const before = JSON.stringify([mockAssessmentReport, mockPhysioRomAssessment])
  assessmentPrintTables()
  physioCounts()
  assert.equal(JSON.stringify([mockAssessmentReport, mockPhysioRomAssessment]), before)
})
