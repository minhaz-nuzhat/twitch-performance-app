import { mockAssessmentReport, mockPhysioRomAssessment } from '../data/mockData.js'

export const originalPerformanceReport = mockAssessmentReport
export const originalPhysioReport = mockPhysioRomAssessment

export const assessmentDomains = [
  { id: 'bess', label: 'Balance', fullLabel: 'Modified BESS' },
  { id: 'imtp', label: 'Force', fullLabel: 'Isometric mid-thigh pull' },
  { id: 'lowerBody', label: 'Lower body', fullLabel: 'Lower-body isometric strength' },
  { id: 'upperBody', label: 'Upper body', fullLabel: 'Upper-body and trunk strength' },
  { id: 'jump', label: 'Jump', fullLabel: 'CMJ and drop jump' },
  { id: 'medBall', label: 'Power', fullLabel: 'Medicine-ball power' },
  { id: 'aerobic', label: 'Endurance', fullLabel: 'Aerobic capacity, grip and DSI' },
]

export function physioCounts(report = originalPhysioReport) {
  const movements = report.joints.flatMap((joint) => joint.movements)
  return { total: movements.length, review: movements.filter((movement) => movement.status === 'review').length, within: movements.filter((movement) => movement.status === 'within').length }
}

const readable = (value) => value.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^\w/, (letter) => letter.toUpperCase())

export function assessmentPrintTables(report = originalPerformanceReport) {
  const tables = []
  function collect(value, path, title) {
    if (Array.isArray(value)) {
      if (!value.length || !value.every((row) => row && typeof row === 'object' && !Array.isArray(row))) return
      const columns = [...new Set(value.flatMap(Object.keys))].filter((key) => !['color', 'fill'].includes(key) && value.every((row) => row[key] == null || ['string', 'number', 'boolean'].includes(typeof row[key])))
      if (columns.length) tables.push({ id: path.join('-'), title, columns, rows: value.map((row) => columns.map((column) => row[column] ?? '—')) })
      return
    }
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        collect(child, [...path, key], child?.title || `${title} / ${readable(key)}`)
      }
    }
  }
  for (const domain of assessmentDomains) collect(report.sections[domain.id], [domain.id], report.sections[domain.id].title || domain.fullLabel)
  return tables
}
