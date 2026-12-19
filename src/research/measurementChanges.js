import { dateOnly, pastDate } from './mobileTasks.js'

export const roundedChange = value => Math.round(value * 100) / 100 || 0

export function validComparisonGoal(goal) {
  return Boolean(goal && (goal.min === null || Number.isFinite(goal.min)) &&
    (goal.max === null || Number.isFinite(goal.max)) &&
    (goal.min !== null || goal.max !== null) &&
    (goal.min === null || goal.max === null || goal.min <= goal.max))
}

export function goalDistance(value, goal) {
  if (!Number.isFinite(value) || !validComparisonGoal(goal)) throw new Error('A finite value and valid comparison goal are required.')
  return Math.max(goal.min === null ? 0 : goal.min - value, goal.max === null ? 0 : value - goal.max, 0)
}

export function measurementChange(current, previous, goal = null) {
  if (goal !== null && !validComparisonGoal(goal)) throw new Error('Choose a valid measurement comparison goal.')
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return { change: null, direction: 'none', tone: 'neutral', label: 'Need two dates' }
  const change = roundedChange(current - previous)
  const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'same'
  if (change === 0) return { change, direction, tone: 'neutral', label: 'No change' }
  if (!goal) return { change, direction, tone: 'neutral', label: 'Goal not set' }
  const currentDistance = goalDistance(current, goal)
  const difference = roundedChange(currentDistance - goalDistance(previous, goal))
  const tone = difference < 0 ? 'positive' : difference > 0 ? 'negative' : 'neutral'
  const label = difference < 0 ? currentDistance === 0 ? 'Goal reached' : 'Toward goal' :
    difference > 0 ? 'Away from goal' : currentDistance === 0 ? 'Within goal' : 'Same goal distance'
  return { change, direction, tone, label }
}

export function performanceGoal(metric) {
  if (!Number.isFinite(metric.target) || typeof metric.higherIsBetter !== 'boolean') return null
  return metric.higherIsBetter ? { min: metric.target, max: null } : { min: null, max: metric.target }
}

export function performanceReadings(metric, history, today) {
  if (metric.recorded === false || !Number.isFinite(metric.current) || !pastDate(metric.date, today)) return []
  const latestDate = dateOnly(metric.date)
  const points = new Map()
  if (Number.isFinite(metric.baseline) && pastDate(metric.baselineDate, latestDate)) points.set(dateOnly(metric.baselineDate), { date: dateOnly(metric.baselineDate), value: metric.baseline })
  history.filter(entry => entry.evidenceId === metric.id && Number.isFinite(entry.value) && pastDate(entry.date, latestDate))
    .forEach(entry => points.set(dateOnly(entry.date), { date: dateOnly(entry.date), value: entry.value }))
  points.set(latestDate, { date: latestDate, value: metric.current })
  return [...points.values()].sort((a, b) => a.date.localeCompare(b.date))
}

export function formatGoal(goal, unit) {
  if (!goal) return 'Goal not set'
  if (!validComparisonGoal(goal)) throw new Error('Choose a valid measurement comparison goal.')
  if (goal.min === goal.max) return `Goal ${goal.min} ${unit}`
  if (goal.min === null) return `At most ${goal.max} ${unit}`
  if (goal.max === null) return `At least ${goal.min} ${unit}`
  return `Goal ${goal.min}-${goal.max} ${unit}`
}
