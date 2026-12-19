import { dateOnly, validDate } from './mobileTasks.js'
import { goalDistance, measurementChange, performanceGoal, performanceReadings } from './measurementChanges.js'

export function progressView(pathname, legacyView) {
  const route = pathname.replace(/\/$/, '').split('/').at(-1)
  if (['goals', 'trends', 'photos'].includes(route)) return route
  return legacyView === 'milestones' ? 'goals' : legacyView === 'trends' ? 'trends' : 'overview'
}

export function comparisonDates(comparisons) {
  if (!comparisons.length) return null
  const first = comparisons[0]
  return comparisons.every(item => item.current.date === first.current.date && item.before?.date === first.before?.date)
    ? { before: first.before?.date || null, current: first.current.date } : null
}

export function targetProgress({ metric, current, before }) {
  const goal = performanceGoal(metric)
  if (!goal || !before) return null
  const startingDistance = goalDistance(before.value, goal)
  if (!startingDistance) return null
  return Math.round(Math.max(0, Math.min(100, (1 - goalDistance(current.value, goal) / startingDistance) * 100)))
}

export function photoCheckIns(photos, today) {
  const groups = new Map()
  const generic = []
  for (const photo of photos || []) {
    if (!['front', 'side', 'back'].includes(photo.pose) || !validDate(photo.checkInDate) || photo.checkInDate > today) {
      generic.push(photo)
      continue
    }
    if (!groups.has(photo.checkInDate)) groups.set(photo.checkInDate, { date: photo.checkInDate, front: [], side: [], back: [] })
    groups.get(photo.checkInDate)[photo.pose].push(photo)
  }
  return { sets: [...groups.values()].sort((a, b) => b.date.localeCompare(a.date)), generic }
}

export function photoComparisonSelection(sets, params) {
  const requestedPose = params.get('pose') || 'front'
  const pose = ['front', 'side', 'back'].includes(requestedPose) ? requestedPose : 'front'
  const dates = sets.filter(set => set[pose].length).map(set => set.date)
  const requestedBefore = params.get('before') || ''
  const requestedAfter = params.get('after') || ''
  const before = dates.includes(requestedBefore) && dates.some(date => date > requestedBefore) ? requestedBefore : ''
  const after = dates.includes(requestedAfter) && dates.some(date => date < requestedAfter) && (!before || requestedAfter > before) ? requestedAfter : ''
  return {
    pose, before, after,
    invalid: requestedPose !== pose || requestedBefore !== before || requestedAfter !== after,
  }
}

// Only saved observations count as a dated session, never the fixture's block totals.
export function recordedTraining(member, today) {
  const candidates = [...(Array.isArray(member.workoutHistory) ? member.workoutHistory : []), ...(member.workout ? [member.workout] : [])]
  const sessions = new Map()
  for (const entry of candidates) {
    const session = entry.workout || entry
    const finishedDate = dateOnly(session.finishedAt)
    const date = entry.date || session.date || finishedDate
    if (!['completed', 'partial'].includes(session.status) || !Number.isFinite(Date.parse(session.finishedAt)) || !validDate(finishedDate) || finishedDate > today || !validDate(date) || date > today) continue
    const logs = Object.values(session.logs || {}).flat()
    const duration = session.durationMinutes
    const rpe = session.sessionRpe
    const id = entry.id || session.id || `legacy-${member.id}-${session.finishedAt || date}`
    if (sessions.has(id)) continue
    sessions.set(id, {
      id, to: `/experience/training/history/${encodeURIComponent(id)}`,
      date, finishedAt: session.finishedAt, status: session.status,
      name: session.snapshot?.sessionName || 'Recorded workout',
      done: logs.filter(set => set.done).length,
      skipped: logs.filter(set => set.skipped).length,
      total: logs.length,
      effort: session.feedback?.effort || null,
      duration: Number.isFinite(duration) && duration > 0 ? duration : null,
      rpe: Number.isFinite(rpe) && rpe >= 0 && rpe <= 10 ? rpe : null,
      load: Number.isFinite(duration) && duration > 0 && Number.isFinite(rpe) && rpe >= 0 && rpe <= 10 ? duration * rpe : null,
    })
  }
  return [...sessions.values()].sort((a, b) => b.finishedAt.localeCompare(a.finishedAt))
}

export function trainingWeeks(sessions) {
  const weeks = new Map()
  for (const session of sessions) {
    const start = new Date(`${session.date}T12:00:00Z`)
    start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7)
    const week = start.toISOString().slice(0, 10)
    if (!weeks.has(week)) weeks.set(week, { week, sessions: 0, done: 0, total: 0, loads: [], rpes: [] })
    const row = weeks.get(week)
    row.sessions++
    row.done += session.done
    row.total += session.total
    if (session.load !== null) row.loads.push(session.load)
    if (session.rpe !== null) row.rpes.push(session.rpe)
  }
  return [...weeks.values()].sort((a, b) => b.week.localeCompare(a.week)).map(row => ({
    ...row,
    load: row.loads.length === row.sessions ? row.loads.reduce((sum, value) => sum + value, 0) : null,
    rpe: row.rpes.length === row.sessions ? row.rpes.reduce((sum, value) => sum + value, 0) / row.sessions : null,
  }))
}

export function progressComparisons(member, today) {
  if (member.hasBaseline === false) return []
  return (member.evidence || []).flatMap(metric => {
    const readings = performanceReadings(metric, member.assessmentHistory || [], today)
    const current = readings.at(-1)
    if (!current) return []
    return [{ metric, current, before: readings.length > 1 ? readings[0] : null }]
  })
}

export function progressSummary(comparisons) {
  const changes = comparisons.map(item => ({
    ...item, change: measurementChange(item.current.value, item.before?.value, performanceGoal(item.metric)),
  }))
  const toward = changes.filter(item => item.change.tone === 'positive').length
  const away = changes.filter(item => item.change.tone === 'negative').length
  return {
    toward, away,
    compared: changes.filter(item => item.before).length,
    next: changes.find(item => item.change.tone === 'negative') || changes[0] || null,
  }
}

export function comparisonMetric({ metric, before, current }) {
  return { ...metric, baseline: before?.value ?? null, baselineDate: before?.date ?? '', current: current.value, date: current.date }
}

export function trainingJourney(member, today) {
  const milestones = member.milestones || []
  const baseline = milestones.find(item => item.id === 'baseline')
  const routine = milestones.find(item => item.id === 'routine')
  const checkpoint = milestones.find(item => item.id === 'checkpoint')
  const comparisons = progressComparisons(member, today)
  const baselineDate = comparisons.map(item => (item.before || item.current).date).sort()[0]
  const baselineComplete = member.hasBaseline !== false && baseline?.complete === true && Boolean(baselineDate)
  const hasPlan = member.hasPlan !== false && Boolean(member.program)
  const { week, totalWeeks } = member.program || {}
  const weekLabel = Number.isInteger(week) && Number.isInteger(totalWeeks) && week > 0 && week <= totalWeeks
    ? `Week ${week} of ${totalWeeks}` : 'Assigned plan'
  const checkpointDate = validDate(dateOnly(member.nextCheckpoint)) ? dateOnly(member.nextCheckpoint) : null
  return [
    {
      id: 'baseline', label: 'Baseline', status: baselineComplete ? 'complete' : 'upcoming',
      date: baselineComplete ? baselineDate : null, timing: baselineComplete ? 'Recorded' : 'Awaiting assessment',
      title: baselineComplete ? baseline.title : 'Establish your starting point',
      detail: baselineComplete ? baseline.detail : 'Your coach will record and review your starting measurements.',
      to: baselineComplete ? '/experience/evidence?group=performance' : '/experience/messages',
      action: baselineComplete ? 'View measurements' : 'Ask your coach',
    },
    {
      id: 'routine', label: 'Training block',
      status: hasPlan ? routine?.complete === true ? 'complete' : 'current' : 'upcoming',
      date: null, timing: hasPlan ? weekLabel : 'Awaiting plan',
      title: hasPlan ? member.program.phase || 'Your current training focus' : 'Agree your training focus',
      detail: hasPlan ? routine?.title || member.milestone || member.program.why : 'Your coach will agree the next training step with you.',
      to: hasPlan ? '/experience/training' : '/experience/messages',
      action: hasPlan ? 'Open training' : 'Ask your coach',
    },
    {
      id: 'checkpoint', label: 'Reassessment',
      status: checkpoint?.complete === true ? 'complete' : checkpointDate && checkpointDate <= today ? 'due' : 'upcoming',
      date: checkpointDate, timing: checkpointDate ? 'Planned' : 'Date to agree',
      title: checkpoint?.title || 'Review and reassess',
      detail: checkpoint?.detail || 'Review training and measurements with your coach before agreeing the next step.',
      to: '/experience/messages', action: 'Discuss checkpoint',
    },
  ]
}
