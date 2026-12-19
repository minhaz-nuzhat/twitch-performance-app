import { nextOpenSet } from './mobileTasks.js'

export const workoutPanels = ['prepare', 'log', 'finish']

export function validSetPosition(program, position) {
  return Boolean(Array.isArray(program?.exercises) && position && Number.isInteger(position.index) && Number.isInteger(position.set) &&
    position.index >= 0 && position.index < program.exercises.length &&
    position.set >= 0 && position.set < program.exercises[position.index].sets)
}

export function restPosition(program, workout) {
  if (validSetPosition(program, workout.restOrigin)) return workout.restOrigin
  return { index: workout.currentExercise || 0, set: workout.draft.currentSet || 0 }
}

export function restNextSet(program, workout) {
  const origin = restPosition(program, workout)
  const selected = { index: workout.currentExercise || 0, set: workout.draft.currentSet || 0 }
  const selectedLog = workout.logs[program.exercises[selected.index]?.id]?.[selected.set]
  if (selectedLog && !selectedLog.done && !selectedLog.skipped) return { ...selected, log: selectedLog }
  return nextOpenSet(program, workout.logs, origin.index, origin.set)
}

export function firstOpenSet(exercise, logs) {
  const index = (logs[exercise.id] || []).findIndex(set => !set.done && !set.skipped)
  return index < 0 ? 0 : index
}
