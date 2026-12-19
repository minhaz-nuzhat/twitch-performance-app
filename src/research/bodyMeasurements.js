import { displayNumber as formatBodyValue, validDate } from './mobileTasks.js'
import { roundedChange, validComparisonGoal } from './measurementChanges.js'

export { formatBodyValue }

export const bodyMetrics = [
  { id: 'weightKg', label: 'Weight', unit: 'kg', min: 1, max: 500 },
  { id: 'bmi', label: 'BMI', unit: 'kg/m2', min: 1, max: 150 },
  { id: 'heightCm', label: 'Height', unit: 'cm', min: 30, max: 300 },
  { id: 'bodyFatPercent', label: 'Body fat', unit: '%', min: 0.1, max: 99.9 },
]

export const recordedBodyMetrics = bodyMetrics.filter(metric => metric.id !== 'bmi')
export const goalBodyMetrics = bodyMetrics.filter(metric => metric.id !== 'heightCm')

export function normalizeBodyGoal(metricId, input) {
  const metric = goalBodyMetrics.find(item => item.id === metricId)
  if (!metric) throw new Error('Choose weight, BMI or body fat for a body-measurement goal. Height is a context measure.')
  const goal = {}
  for (const bound of ['min', 'max']) {
    const raw = input[bound]
    if (raw == null || (typeof raw === 'string' && !raw.trim())) goal[bound] = null
    else {
      if (!['string', 'number'].includes(typeof raw) || !Number.isFinite(Number(raw)) || Number(raw) < metric.min || Number(raw) > metric.max) throw new Error(`Goal values must be ${metric.min}-${metric.max} ${metric.unit}. These are entry bounds, not recommended targets.`)
      goal[bound] = Number(raw)
    }
  }
  if (!validComparisonGoal(goal)) throw new Error('Enter at least one goal bound, with the lower end no greater than the upper end.')
  return goal
}

export function validBodyGoal(metricId, goal) {
  const metric = goalBodyMetrics.find(item => item.id === metricId)
  return Boolean(metric && validComparisonGoal(goal) && [goal.min, goal.max].every(value => value === null || (value >= metric.min && value <= metric.max)) &&
    typeof goal.note === 'string' && goal.note.trim() && goal.note.length <= 2000 &&
    typeof goal.updatedAt === 'string' && Number.isFinite(Date.parse(goal.updatedAt)))
}

export function validMeasurementDate(date) {
  return typeof date === 'string' && date >= '1900-01-01' && validDate(date)
}

export function normalizeBodyValues(input) {
  const values = {}
  for (const metric of recordedBodyMetrics) {
    const raw = input[metric.id]
    if (raw == null || (typeof raw === 'string' && !raw.trim())) {
      values[metric.id] = null
      continue
    }
    if (!['string', 'number'].includes(typeof raw) || !Number.isFinite(Number(raw)) ||
      Number(raw) < metric.min || Number(raw) > metric.max) {
      throw new Error(`${metric.label} must be ${metric.min}-${metric.max} ${metric.unit}, or left blank.`)
    }
    values[metric.id] = Number(raw)
  }
  if (Object.values(values).every(value => value === null)) throw new Error('Enter at least one body measurement.')
  return values
}

export function calculateBmi(weightKg, heightCm) {
  if (!Number.isFinite(weightKg) || weightKg < 1 || weightKg > 500 ||
    !Number.isFinite(heightCm) || heightCm < 30 || heightCm > 300) return null
  return weightKg / ((heightCm / 100) ** 2)
}

export function validBodyRecord(record) {
  return Boolean(record && typeof record.id === 'string' && validMeasurementDate(record.date) &&
    typeof record.note === 'string' && record.note.trim() && record.note.length <= 2000 &&
    record.source === 'Coach-recorded' && typeof record.recordedAt === 'string' &&
    Number.isFinite(Date.parse(record.recordedAt)) &&
    recordedBodyMetrics.every(metric => record[metric.id] === null ||
      (Number.isFinite(record[metric.id]) && record[metric.id] >= metric.min && record[metric.id] <= metric.max)) &&
    recordedBodyMetrics.some(metric => Number.isFinite(record[metric.id])))
}

export function bodyTimeline(records = [], metricId, asOf) {
  if (!validMeasurementDate(asOf)) throw new Error('A valid comparison date is required.')
  if (!bodyMetrics.some(metric => metric.id === metricId)) throw new Error('Choose a known body measurement.')
  const byDate = new Map()
  records.filter(record => record.date <= asOf).slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .forEach(record => {
      const value = metricId === 'bmi' ? calculateBmi(record.weightKg, record.heightCm) : record[metricId]
      if (Number.isFinite(value)) byDate.set(record.date, { ...record, value })
    })
  return [...byDate.values()]
}

export function bodySummary(records, metricId, asOf) {
  const points = bodyTimeline(records, metricId, asOf)
  const latest = points.at(-1) || null
  const previous = points.at(-2) || null
  return { points, latest, previous, change: previous ? latest.value - previous.value : null }
}

export function formatBodyChange(value) {
  if (!Number.isFinite(value)) return 'No comparison yet'
  const rounded = roundedChange(value)
  return `${rounded > 0 ? '+' : ''}${formatBodyValue(rounded)}`
}
