import { dateOnly, validDate } from './mobileTasks.js'
import { performanceReadings } from './measurementChanges.js'
import { progressSummary } from './progressJourney.js'

export const assessmentPath = '/experience/assessment'
export const assessmentReportPath = `${assessmentPath}/report`
export const assessmentDate = date => validDate(dateOnly(date))
  ? new Date(`${dateOnly(date)}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date to agree'

export function assessmentJourney(member, today) {
  const metrics = member.hasBaseline === false ? [] : member.evidence.flatMap(metric => {
    const points = performanceReadings(metric, member.assessmentHistory || [], today)
    if (!points.length) return []
    return [{ metric, points, current: points.at(-1), before: points.length > 1 ? points[0] : null }]
  })
  const dates = new Map()
  for (const entry of metrics) for (const point of entry.points) {
    if (!dates.has(point.date)) dates.set(point.date, { date: point.date, observations: [] })
    dates.get(point.date).observations.push({ ...point, metric: entry.metric })
  }
  const records = [...dates.values()].sort((a, b) => b.date.localeCompare(a.date))
  const checkpoint = validDate(dateOnly(member.nextCheckpoint)) ? dateOnly(member.nextCheckpoint) : null
  return {
    metrics, records, hasData: Boolean(metrics.length), latestDate: records[0]?.date || null,
    checkpoint, due: Boolean(checkpoint && checkpoint <= today), next: progressSummary(metrics).next,
  }
}

export function assessmentSelection(params, journey) {
  let invalid = false
  const rawView = params.get('view')
  const validView = rawView === null || ['overview', 'results', 'history', 'visit'].includes(rawView)
  const view = validView ? rawView || 'overview' : 'overview'
  if (!validView) invalid = true
  const rawDate = params.get('date')
  let date = rawDate && journey.records.some(record => record.date === rawDate) ? rawDate : ''
  if (rawDate !== null && !date) invalid = true
  const rawMetric = params.get('metric')
  const metric = journey.metrics.find(entry => entry.metric.id === rawMetric) ||
    journey.metrics.find(entry => !date || entry.points.some(point => point.date === date)) || null
  if (rawMetric !== null && rawMetric !== metric?.metric.id) invalid = true
  if (date && metric && !metric.points.some(point => point.date === date)) { invalid = true; date = '' }
  return { view, date, metric, invalid }
}

export function assessmentReading(entry, date, history) {
  if (!entry) return null
  const current = date ? entry.points.find(point => point.date === date) : entry.current
  if (!current) throw new Error('Choose a recorded date for this assessment measure.')
  const before = entry.points.find(point => point.date < current.date)
  const historical = current.date !== entry.current.date
  const recordedNote = history.filter(item => item.evidenceId === entry.metric.id && dateOnly(item.date) === current.date && item.value === current.value).at(-1)?.note
  return {
    historical,
    metric: {
      ...entry.metric, current: current.value, date: current.date,
      baseline: before?.value ?? null, baselineDate: before?.date || '',
      interpretation: historical ? recordedNote || 'No interpretation was recorded for this observation. Ask Ravi to review it with you.' : entry.metric.interpretation,
      coachAction: historical ? 'Discuss this observation alongside your current plan.' : entry.metric.coachAction,
    },
  }
}

export function assessmentRequestText(member, journey) {
  return [
    journey.hasData ? "I'd like to arrange my next assessment review." : "I'd like to arrange my first assessment.",
    `My goal: ${member.goal}`,
    journey.hasData && journey.latestDate ? `My latest recorded checks are dated ${assessmentDate(journey.latestDate)}.` : '',
    journey.hasData && journey.checkpoint ? `My planned checkpoint is ${assessmentDate(journey.checkpoint)}.` : '',
    'Please confirm a suitable date and time, and anything I should prepare.',
  ].filter(Boolean).join('\n')
}

export function legacyAssessmentReport(params) {
  return !params.has('view') && ['section', 'domain', 'joint', 'detail'].some(key => params.has(key))
    ? `${assessmentReportPath}?${params}` : null
}
