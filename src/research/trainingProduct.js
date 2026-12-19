import { validMeasurementDate } from './bodyMeasurements.js'
import { rirOptions, supportsRir } from './mobileTasks.js'

export const trainingPaths = {
  home: '/experience/training', plan: '/experience/training/plan',
  calendar: '/experience/training/calendar', session: '/experience/training/session',
  history: '/experience/training/history', library: '/experience/training/library',
}
const saved = workout => ['completed', 'partial'].includes(workout?.status)
const text = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 2000
const timestamp = value => typeof value === 'string' && Number.isFinite(Date.parse(value))
export const isSavedWorkout = saved

export function trainingSchedule(member, today) {
  if (member.trainingSchedule !== undefined) return member.trainingSchedule
  if (!member.hasPlan) return []
  const dates = [...new Set([!member.restDay && today, member.nextSession].filter(validMeasurementDate))]
  return dates.map(date => ({ id: `prescribed-${date}`, date }))
}

export function isTrainingScheduledToday(member, today) {
  return member.hasPlan && !member.restDay && trainingSchedule(member, today).some(item => item.date === today)
}

export function validTrainingSchedule(value) {
  return Array.isArray(value) && value.length <= 366 &&
    value.every(item => item && Object.keys(item).every(key => ['id', 'date'].includes(key)) && text(item.id) && validMeasurementDate(item.date)) &&
    new Set(value.map(item => item.id)).size === value.length && new Set(value.map(item => item.date)).size === value.length
}

export function validPrescription(program) {
  return program && text(program.name) && text(program.sessionName) && text(program.phase) &&
    Number.isInteger(program.week) && Number.isInteger(program.totalWeeks) && program.week > 0 && program.week <= program.totalWeeks &&
    Number.isFinite(program.duration) && program.duration >= 5 && program.duration <= 180 &&
    Array.isArray(program.exercises) && program.exercises.length > 0 &&
    new Set(program.exercises.map(item => item?.id)).size === program.exercises.length &&
    program.exercises.every(item => item && text(item.id) && text(item.name) && text(item.instructions) &&
      Number.isInteger(item.sets) && item.sets >= 1 && item.sets <= 10 &&
      Number.isInteger(item.reps) && item.reps >= 1 && item.reps <= 100 &&
      Number.isFinite(item.load) && item.load >= 0 && item.load <= 500)
}

function validSavedLog(set, exercise) {
  return set && typeof set.reps === 'string' && typeof set.load === 'string' &&
    typeof set.done === 'boolean' && (set.skipped === undefined || typeof set.skipped === 'boolean') && !(set.done && set.skipped) &&
    (set.rir == null || (rirOptions.includes(set.rir) && (!set.rir || !exercise || supportsRir(exercise)))) &&
    (!set.done || (set.reps.trim() !== '' && Number.isInteger(Number(set.reps)) && Number(set.reps) >= 1 && Number(set.reps) <= 500 &&
      set.load.trim() !== '' && Number.isFinite(Number(set.load)) && Number(set.load) >= 0 && Number(set.load) <= 500))
}

export function validWorkoutRecord(record) {
  const workout = record?.workout
  const prescription = workout?.snapshot
  return record && text(record.id) && validMeasurementDate(record.date) && saved(workout) && timestamp(workout.finishedAt) &&
    (prescription === null || validPrescription(prescription)) &&
    (workout.readiness === null || (workout.readiness && ['sleep', 'energy', 'mood', 'stress', 'soreness'].every(key => Number.isInteger(workout.readiness[key]) && workout.readiness[key] >= 1 && workout.readiness[key] <= 5))) &&
    workout.logs && typeof workout.logs === 'object' && !Array.isArray(workout.logs) &&
    Object.entries(workout.logs).every(([id, sets]) => Array.isArray(sets) && sets.every(set => validSavedLog(set, prescription?.exercises.find(item => item.id === id)))) &&
    (!prescription || (Object.keys(workout.logs).length === prescription.exercises.length && prescription.exercises.every(item => workout.logs[item.id]?.length === item.sets))) &&
    typeof workout.warmupDone === 'boolean' && typeof workout.cooldownDone === 'boolean' &&
    workout.feedback && text(workout.feedback.effort) &&
    (workout.feedback.note === undefined || typeof workout.feedback.note === 'string') &&
    (workout.feedback.discomfort === undefined || typeof workout.feedback.discomfort === 'boolean') &&
    ['pending', 'reviewed'].includes(workout.feedback.status) &&
    (workout.status !== 'completed' || Object.values(workout.logs).flat().every(set => set.done)) &&
    ['pending', 'reviewed'].includes(record.coachReview?.status) &&
    (record.coachReview.status === 'pending' ? record.coachReview.note === '' && record.coachReview.at === null : text(record.coachReview.note) && timestamp(record.coachReview.at))
}

export function validWorkoutHistory(value) {
  return Array.isArray(value) && value.every(validWorkoutRecord) && new Set(value.map(item => item.id)).size === value.length
}

export function workoutRecord(member, fallbackDate) {
  if (!saved(member.workout)) return null
  const date = member.workout.date || member.workout.finishedAt?.slice(0, 10) || fallbackDate
  const workout = structuredClone(member.workout)
  workout.snapshot = workout.snapshot || null
  return {
    id: member.workout.id || `legacy-${member.id}-${member.workout.finishedAt || date}`,
    date, workout,
    coachReview: member.workout.feedback.status === 'reviewed'
      ? { status: 'reviewed', note: member.coachReview.note, at: member.coachReview.at }
      : { status: 'pending', note: '', at: null },
  }
}

export function workoutRecords(member, today) {
  const records = member.workoutHistory || []
  const current = workoutRecord(member, today)
  return current && !records.some(item => item.id === current.id) ? [...records, current] : records
}

export function trainingAction(member, today) {
  if (member.workout.status === 'active') return { label: 'Continue workout', to: trainingPaths.session }
  if (saved(member.workout)) {
    const record = workoutRecord(member, today)
    return { label: 'Review saved workout', to: `${trainingPaths.history}/${encodeURIComponent(record.id)}` }
  }
  if (isTrainingScheduledToday(member, today)) {
    return { label: 'Start today’s workout', to: trainingPaths.session }
  }
  return null
}

export function planWeeks(program) {
  return Array.from({ length: program.totalWeeks }, (_, index) => ({
    week: index + 1, current: index + 1 === program.week,
    status: index + 1 === program.week ? 'Current prescription available' : 'Week-specific prescription not shared',
  }))
}

export function shiftTrainingDate(value, days) {
  const date = new Date(`${value}T12:00:00`)
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function calendarDays(month) {
  const first = `${month}-01`
  if (!validMeasurementDate(first)) return []
  const weekday = (new Date(`${first}T12:00:00`).getDay() + 6) % 7
  return Array.from({ length: 42 }, (_, index) => shiftTrainingDate(first, index - weekday))
}

export function calendarSelection(params, today) {
  const date = params.get('date')
  const month = params.get('month')
  const invalid = date !== null && !validMeasurementDate(date) || month !== null && !validMeasurementDate(`${month}-01`) ||
    date !== null && month !== null && date.slice(0, 7) !== month
  if (invalid) return { date: today, month: today.slice(0, 7), invalid: true }
  const selected = date || (month && month !== today.slice(0, 7) ? `${month}-01` : today)
  return { date: selected, month: month || selected.slice(0, 7), invalid: false }
}
