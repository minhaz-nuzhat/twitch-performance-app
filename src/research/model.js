import { demoPersonas } from '../data/demoPersonas.js'
import { rirOptions, supportsRir } from './mobileTasks.js'
import { validSetPosition, workoutPanels } from './workoutFlow.js'
import { referenceVideo } from './exerciseReferences.js'
import { goalBodyMetrics, normalizeBodyGoal, normalizeBodyValues, validBodyGoal, validBodyRecord, validMeasurementDate } from './bodyMeasurements.js'
import { isTrainingScheduledToday, trainingSchedule, validTrainingSchedule, validWorkoutHistory, workoutRecord, workoutRecords, isSavedWorkout } from './trainingProduct.js'
import { createNutrition } from './nutritionJourney.js'
import { createMembership } from './membershipJourney.js'

export const RESEARCH_STORAGE_KEY = 'tp_research_prototype_v1'
export const SCENARIOS = [
  { id: 'today', label: 'Ready to train', task: 'Find what you would do at the gym today and explain how it relates to your goal.' },
  { id: 'new', label: 'Just joined', task: 'Find out what happens after joining and how to get help from your assigned coach.' },
  { id: 'completed', label: 'Feedback awaiting review', task: 'Check what happened in your last session and whether your coach has reviewed your feedback.' },
  { id: 'reviewed', label: 'Coach follow-up', task: 'Find your coach\'s latest response and explain what, if anything, changed.' },
  { id: 'rest', label: 'Rest day', task: 'Find out what is planned for today and when you will next train.' },
  { id: 'no-plan', label: 'Waiting for a plan', task: 'Find out whether you have a training plan and how to contact the person helping you.' },
]

export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function offsetDate(today, days) {
  const date = new Date(`${today}T12:00:00`)
  date.setDate(date.getDate() + days)
  return localDate(date)
}

const exercise = (id, name, sets, reps, load, instructions, previous, restSeconds = 60) => ({
  id, name, sets, reps, load, instructions, previous, restSeconds,
  unit: load === 0 ? 'bodyweight' : 'kg',
})

const content = {
  everyday: {
    goal: 'Feel stronger and build a regular training habit',
    goalWhy: 'More confidence carrying shopping, climbing stairs, and getting through a busy day.',
    milestone: 'Complete three sessions a week for four weeks',
    sessionName: 'Full-body strength', phase: 'Building a foundation', duration: 40,
    why: 'Practice squatting, pulling, and carrying to build strength you can use outside the gym.',
    note: 'Your squat was more controlled last time. Keep that steady tempo before adding weight. I will check your first set on the gym floor.',
    exercises: [
      exercise('squat', 'Goblet squat', 2, 8, 8, 'Hold the weight close. Sit between your hips, then stand tall. Ask your coach to check your first set.', '2 sets of 8 at 6 kg'),
      exercise('row', 'Supported dumbbell row', 2, 10, 8, 'Support one hand on the bench and pull toward your hip. Complete both sides.', '2 sets of 10 at 8 kg'),
      exercise('carry', 'Suitcase carry (steps each side)', 2, 20, 8, 'Walk slowly with a tall posture. Swap hands after 20 steps.', '2 sets of 20 steps at 6 kg'),
    ],
    metrics: [
      ['squat', 'Goblet squat load', 6, 8, 10, 'kg', 'Two sets of eight repetitions at a controlled tempo; same movement and equipment.', 'You used a heavier weight while keeping the same prescribed repetitions.', 'Keep the tempo steady. Your coach will review technique before the next increase.'],
      ['walk', 'Six-minute walk distance', 480, 515, 550, 'm', 'Six-minute walk on the same indoor route; distance recorded by your coach.', 'You covered more distance in the same time at your latest check.', 'Continue the planned easy walking between gym days.'],
      ['confidence', 'Training confidence', 4, 6, 8, '/10', 'Member-rated confidence using the same 0-10 question.', 'You reported feeling more confident following your sessions.', 'Tell your coach which movements still feel unfamiliar.'],
    ],
  },
  recreational: {
    goal: 'Move confidently around the badminton court',
    goalWhy: 'Enjoy weekend doubles with steadier changes of direction and enough energy for later games.',
    milestone: 'Build a consistent two-day gym routine around badminton',
    sessionName: 'Court movement strength', phase: 'Strength for weekend sport', duration: 45,
    why: 'Single-leg strength and controlled lateral movement support the positions you use on court.',
    note: 'Keep Friday lighter before your Sunday games. Today we will practice controlled lateral steps, not chase heavier loads.',
    exercises: [
      exercise('lunge', 'Lateral lunge', 2, 8, 6, 'Step sideways, keep the other leg long, and push back to the middle. Complete both sides.', '2 sets of 8 at 6 kg'),
      exercise('split', 'Supported split squat', 2, 8, 8, 'Use the rail for balance. Lower slowly and keep your front foot planted.', '2 sets of 8 at 6 kg'),
      exercise('row', 'Cable row', 2, 10, 20, 'Pull with control and keep your shoulders relaxed.', '2 sets of 10 at 20 kg'),
    ],
    metrics: [
      ['lunge', 'Lateral lunge load', 4, 6, 8, 'kg', 'Two sets of eight each side, same depth and controlled tempo.', 'You are handling more load in the lateral movement pattern.', 'Keep the current dose around your weekend games.'],
      ['balance', 'Single-leg balance', 18, 24, 30, 's', 'Eyes open, hands on hips, best of two trials on the same surface; lower side reported.', 'Your shorter balance hold has improved since the starting check.', 'Continue supported single-leg work during preparation.'],
      ['effort', 'Late-game effort rating', 8, 7, 5, '/10', 'Member-reported effort during the final game; lower feels easier. Match demands can differ.', 'Your latest final-game effort rating was lower; match conditions also matter.', 'Track how the next few games feel rather than treating one rating as a trend.'],
    ],
  },
  competitive: {
    goal: 'Prepare for the upcoming cricket competition',
    goalWhy: 'Build a repeatable strength and power base while arriving at competition rested.',
    milestone: 'Complete the power block and reassess before competition',
    sessionName: 'Lower-body strength and power', phase: 'Power block', duration: 55,
    why: 'Pair a strength base with controlled explosive intent for your current preparation phase.',
    note: 'Maintain the prescribed squat load today. We will review jump testing next week before changing the power volume.',
    exercises: [
      exercise('squat', 'Back squat', 3, 5, 70, 'Use the depth and technique agreed with your coach. No maximum attempts today.', '3 sets of 5 at 70 kg', 120),
      exercise('split', 'Split squat', 3, 6, 12, 'Control the lowering phase. Complete both sides.', '3 sets of 6 at 10 kg', 90),
      exercise('throw', 'Medicine ball chest throw', 3, 5, 3, 'Use the gym throwing area and follow your coach\'s setup. Reset between efforts.', '3 sets of 5 at 3 kg', 90),
    ],
    metrics: [
      ['jump', 'Countermovement jump', 38, 42, 45, 'cm', 'Hands on hips, same force plate, best of three trials with full recovery.', 'Your latest jump was higher under the same test protocol.', 'Retest before altering the next power block; one result does not establish cause.'],
      ['squat', 'Back squat training load', 60, 70, 75, 'kg', 'Three sets of five at the agreed depth, recorded by your coach; not a 1RM estimate.', 'Your five-repetition training load has progressed.', 'Keep the current dose while sport workload is high.'],
      ['sprint', '10 m sprint time', 1.94, 1.89, 1.85, 's', 'Same timing gates and standing start; best of three trials. Lower is faster.', 'Your latest short sprint time was lower.', 'Repeat with the same setup at the next checkpoint.'],
    ],
  },
  longevity: {
    goal: 'Stay strong and active for walks, travel, and family life',
    goalWhy: 'Feel more capable using stairs, getting out of chairs, and carrying everyday items.',
    milestone: 'Build two regular gym sessions alongside enjoyable walks',
    sessionName: 'Everyday strength and balance', phase: 'Lasting strength', duration: 35,
    why: 'Practice standing, stepping, and carrying with enough support to feel confident.',
    note: 'The chair stands looked smoother last week. Use the same chair height today and keep the rail nearby for step-ups.',
    exercises: [
      exercise('stand', 'Chair stand', 2, 8, 0, 'Use the agreed chair height. Stand fully and sit with control; use hand support if needed.', '2 sets of 8 at bodyweight'),
      exercise('step', 'Supported low step-up', 2, 6, 0, 'Keep a hand near the rail and use the step height set by your coach.', '2 sets of 6 each side at bodyweight'),
      exercise('carry', 'Suitcase carry (steps each side)', 2, 16, 4, 'Walk steadily with space around you. Swap hands after 16 steps.', '2 sets of 16 steps at 4 kg'),
    ],
    metrics: [
      ['chair', '30-second chair stands', 9, 11, 13, 'stands', 'Same chair height and hand-support setup, total controlled stands in 30 seconds.', 'You completed more chair stands in the same time.', 'Keep the same chair setup so future comparisons remain useful.'],
      ['walk', 'Six-minute walk distance', 390, 425, 460, 'm', 'Same indoor route and six-minute protocol, supervised by your coach.', 'You covered more distance at your latest check.', 'Keep walks comfortable and discuss any new symptoms with your coach.'],
      ['balance', 'Supported balance hold', 12, 18, 25, 's', 'Same stance and light fingertip support; lower side reported.', 'You held the agreed position longer with the same support.', 'Maintain support rather than rushing to a harder variation.'],
    ],
  },
  returning: {
    goal: 'Return to a steady, confident training routine',
    goalWhy: 'Rebuild the habit after time away without trying to match old training loads immediately.',
    milestone: 'Complete two comfortable sessions a week and review with the coach',
    sessionName: 'Return-to-routine strength', phase: 'Gradual return', duration: 30,
    why: 'Use familiar, supported movements and a modest dose while you rebuild consistency.',
    note: 'We are rebuilding the routine, not testing your old limits. Tell me if anything feels uncomfortable; we can review the movement together.',
    exercises: [
      exercise('box', 'Bodyweight box squat', 2, 6, 0, 'Use the box height agreed with your coach and move at a comfortable pace.', '2 sets of 6 at bodyweight'),
      exercise('row', 'Supported dumbbell row', 2, 8, 6, 'Keep one hand supported and avoid twisting. Complete both sides.', '2 sets of 8 at 6 kg'),
      exercise('bridge', 'Glute bridge', 2, 8, 0, 'Lift only through a comfortable range. Pause and ask your coach if symptoms appear.', '2 sets of 8 at bodyweight'),
    ],
    metrics: [
      ['sessions', 'Comfortable sessions per week', 0, 1, 2, 'sessions', 'Member and coach review of completed sessions that felt manageable.', 'You have restarted with one manageable session a week.', 'Build consistency before adding more work.'],
      ['confidence', 'Training confidence', 3, 5, 7, '/10', 'Member-rated confidence using the same question; not a medical assessment.', 'You reported greater confidence returning to the gym.', 'Discuss the movements you would like more support with.'],
      ['box', 'Controlled box squat repetitions', 4, 6, 8, 'reps', 'Same box height and bodyweight setup; stop at the coach-agreed repetition limit.', 'You completed more controlled repetitions at the same setup.', 'Stay within the agreed comfortable range; this is not medical clearance.'],
    ],
  },
}

export function createMember(personaId, today = localDate()) {
  const persona = demoPersonas.find((item) => item.id === personaId)
  if (!persona) throw new Error('Choose a known member persona.')
  const data = content[personaId]
  const evidence = data.metrics.map(([id, label, baseline, current, target, unit, protocol, interpretation, coachAction]) => ({
    id, label, baseline, current, target, unit, protocol, interpretation, coachAction,
    baselineDate: offsetDate(today, -28), date: offsetDate(today, -3),
    source: ['confidence', 'effort', 'sessions'].includes(id) ? 'Self-reported' : 'Measured',
    higherIsBetter: target > baseline, recorded: true,
  }))
  const program = {
    name: `${personaId === 'competitive' ? 'Cricket preparation' : data.sessionName} plan`,
    sessionName: data.sessionName, phase: data.phase, week: 3, totalWeeks: 6,
    duration: data.duration, why: data.why, coachNote: data.note,
    warmup: ['Easy walk or cycle for 3 minutes', 'Practice each movement without additional weight with your coach'],
    cooldown: ['Easy walk and relaxed breathing for 3 minutes', 'Tell your coach how the session felt'],
    exercises: structuredClone(data.exercises),
  }
  return {
    ...persona, goal: data.goal, goalWhy: data.goalWhy, milestone: data.milestone,
    scenario: 'today', hasPlan: true, hasBaseline: true, restDay: false,
    nextCheckpoint: offsetDate(today, personaId === 'competitive' ? 7 : 14),
    nextSession: offsetDate(today, 2), completedSessions: personaId === 'returning' ? 3 : 8,
    plannedSessions: personaId === 'returning' ? 4 : 9,
    program, evidence, bodyMeasurements: [], bodyGoals: {},
    preferences: { insightMode: persona.insightMode, researchConsent: false, photoCheckIns: false },
    onboarding: { step: 0, goal: data.goal, sport: persona.sport, context: persona.athleteContext, schedule: '2-3 days a week', experience: persona.trainingAge, healthNotes: '', coachingConsent: false, researchConsent: false, photoCheckIns: false, insightMode: persona.insightMode, completed: true },
    coachReview: { note: data.note, at: `${offsetDate(today, -1)}T10:00:00` },
    reviewRequested: personaId === 'returning',
    messages: [
      { id: `${personaId}-welcome`, sender: 'coach', text: data.note, at: `${offsetDate(today, -1)}T10:00:00` },
      ...(personaId === 'returning' ? [{ id: 'returning-question', sender: 'member', text: 'Could we go through the first exercise together before I start?', at: `${offsetDate(today, -1)}T11:00:00` }] : []),
    ],
    milestones: [
      { id: 'baseline', title: 'Starting point recorded', detail: 'Your coach established a repeatable baseline.', complete: true },
      { id: 'routine', title: data.milestone, detail: 'Your current training focus.', complete: false },
      { id: 'checkpoint', title: 'Review and reassess', detail: 'Agree on the next step using your training and assessment evidence.', complete: false },
    ],
    assessmentHistory: evidence.map((item) => ({ id: `${item.id}-initial`, evidenceId: item.id, label: item.label, value: item.current, unit: item.unit, date: item.date, note: 'Latest coach-recorded checkpoint.' })),
    photos: [],
    nutrition: createNutrition(personaId), membership: createMembership(personaId),
    workout: emptyWorkout(program),
  }
}

export function emptyWorkout(program) {
  return {
    status: 'not-started', readiness: null, currentExercise: 0, restUntil: null, restOrigin: null,
    warmupDone: false, cooldownDone: false, finishedAt: null,
    snapshot: null,
    draft: { readiness: {}, effort: '', note: '', discomfort: false, pausedRest: null, panel: 'prepare', editingRest: false },
    logs: Object.fromEntries(program.exercises.map((item) => [item.id, Array.from({ length: item.sets }, () => ({ reps: '', load: '', done: false, skipped: false }))])),
    feedback: { effort: '', note: '', discomfort: false, status: 'not-shared' },
  }
}

export function createResearchState(today = localDate()) {
  return { version: 1, today, members: Object.fromEntries(demoPersonas.map((persona) => [persona.id, createMember(persona.id, today)])) }
}

export function applyScenario(member, scenario, today) {
  if (!SCENARIOS.some((item) => item.id === scenario)) throw new Error('Choose a known research starting point.')
  const next = structuredClone(member)
  next.scenario = scenario
  if (scenario === 'new') {
    next.membership = null
    next.hasPlan = false
    next.hasBaseline = false
    next.completedSessions = 0
    next.plannedSessions = 0
    next.onboarding.completed = false
    next.coachReview = { note: 'Welcome. Let us discuss your starting point together at the gym before assigning your first plan.', at: `${today}T09:00:00` }
    next.program.week = 1
    next.program.coachNote = 'We will agree on your starting loads and practice these movements together before your first session.'
    next.program.exercises = next.program.exercises.map((exercise) => ({ ...exercise, previous: '' }))
    next.messages = [{ id: `${next.id}-welcome`, sender: 'coach', text: next.coachReview.note, at: next.coachReview.at }]
    next.assessmentHistory = []
    next.bodyMeasurements = []
    next.bodyGoals = {}
    next.evidence = next.evidence.map((item) => ({ ...item, recorded: false }))
    next.milestones = next.milestones.map((item) => ({ ...item, complete: false }))
  }
  if (scenario === 'no-plan') next.hasPlan = false
  if (scenario === 'rest') next.restDay = true
  if (['completed', 'reviewed'].includes(scenario)) {
    next.workout.status = 'completed'
    next.workout.snapshot = structuredClone(next.program)
    next.workout.finishedAt = `${today}T09:45:00`
    next.workout.readiness = { sleep: 3, energy: 3, mood: 4, stress: 3, soreness: 3 }
    for (const item of next.program.exercises) next.workout.logs[item.id] = Array.from({ length: item.sets }, () => ({ reps: String(item.reps), load: String(item.load), done: true, skipped: false }))
    next.workout.feedback = { effort: 'Manageable', note: 'I would like you to check my technique on the last exercise.', discomfort: false, status: 'pending' }
    next.messages.push({ id: `${next.id}-feedback`, sender: 'member', text: next.workout.feedback.note, at: `${today}T09:46:00` })
    next.reviewRequested = true
    if (scenario === 'reviewed') {
      next.workout.feedback.status = 'reviewed'
      next.reviewRequested = false
      next.coachReview = { note: 'Thanks for telling me. Keep the same load for now. I will watch your first set next time and we will decide together whether to progress.', at: `${today}T10:30:00` }
      next.program.coachNote = next.coachReview.note
      next.messages.push({ id: `${next.id}-review`, sender: 'coach', text: next.coachReview.note, at: next.coachReview.at })
    }
  }
  return next
}

function requireText(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label} is required.`)
  if (value.length > 2000) throw new Error(`${label} must be 2,000 characters or fewer.`)
  return value.trim()
}

function validNumber(value, min, max) {
  return value !== '' && value !== null && Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max
}

function validStringMap(value) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.entries(value).every(([key, entry]) => key.length > 0 && key.length <= 100 && typeof entry === 'string' && entry.length <= 2000)
}

function validatePhoto(photo, today, requireMetadata = false) {
  if (!photo || typeof photo.dataUrl !== 'string' || !photo.dataUrl.startsWith('data:image/') || photo.dataUrl.length > 1400000 ||
    (requireMetadata && !/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/.test(photo.dataUrl))) throw new Error('Choose an image smaller than 1 MB.')
  requireText(photo.id, 'Image ID')
  requireText(photo.caption, 'Image caption')
  if ((requireMetadata || photo.checkInDate !== undefined) && (!validMeasurementDate(photo.checkInDate) || photo.checkInDate > today)) throw new Error('Choose a real check-in date on or before today.')
  if ((requireMetadata || photo.pose !== undefined) && !['front', 'side', 'back'].includes(photo.pose)) throw new Error('Choose front, side or back for each image pose.')
}

export function researchReducer(state, action) {
  if (action.type === 'RESET_ALL') return createResearchState(action.today || localDate())
  if (action.type === 'RESET_MEMBER') {
    const member = applyScenario(createMember(action.memberId, state.today), action.scenario || 'today', state.today)
    return { ...state, members: { ...state.members, [action.memberId]: member } }
  }
  const current = state.members[action.memberId]
  if (!current) throw new Error('Choose a member before changing the prototype.')
  const member = structuredClone(current)
  const at = action.at || new Date().toISOString()
  switch (action.type) {
    case 'SET_ONBOARDING':
      if (action.patch?.fullProfile !== undefined && !validStringMap(action.patch.fullProfile)) throw new Error('Profile answers must be a string map.')
      member.onboarding = { ...member.onboarding, ...action.patch }
      break
    case 'COMPLETE_ONBOARDING':
      if (!member.onboarding.coachingConsent) throw new Error('Coaching data consent is required to continue this demo.')
      member.goal = requireText(member.onboarding.goal, 'Your goal')
      member.goalWhy = 'Your coach will discuss how to turn this goal into a practical plan at the gym.'
      member.sport = requireText(member.onboarding.sport, 'Your activity')
      member.onboarding.completed = true
      member.preferences = { ...member.preferences, insightMode: member.onboarding.insightMode, photoCheckIns: member.onboarding.photoCheckIns, researchConsent: member.onboarding.researchConsent }
      member.reviewRequested = true
      break
    case 'SET_PREFERENCES':
      if (action.patch.insightMode && !['guided', 'advanced'].includes(action.patch.insightMode)) throw new Error('Choose Guided or Advanced.')
      member.preferences = { ...member.preferences, ...action.patch }
      break
    case 'START_WORKOUT':
      if (!isTrainingScheduledToday(member, state.today)) throw new Error('No training session is prescribed for today.')
      if (member.workout.status !== 'not-started') throw new Error('This session has already been started.')
      if (action.date !== undefined && action.date !== state.today) throw new Error('Only today’s workout can be logged; calendar placement does not start a future workout.')
      if (!['sleep', 'energy', 'mood', 'stress', 'soreness'].every((key) => Number.isInteger(action.readiness?.[key]) && action.readiness[key] >= 1 && action.readiness[key] <= 5)) throw new Error('Rate all five readiness questions from 1 to 5.')
      member.workout.readiness = structuredClone(action.readiness)
      member.workout.snapshot = structuredClone(member.program)
      member.workout.id = `workout-${member.id}-${state.today}-${(member.workoutHistory || []).length}`
      member.workout.date = state.today
      member.workout.status = 'active'
      member.workout.draft = { ...member.workout.draft, panel: 'prepare', editingRest: false }
      break
    case 'NEW_WORKOUT': {
      if (!isSavedWorkout(member.workout)) throw new Error('Finish the current workout before preparing another.')
      if (!isTrainingScheduledToday(member, state.today)) throw new Error('No training session is prescribed for today.')
      if (action.date !== undefined && action.date !== state.today) throw new Error('Only today’s workout can be logged.')
      const records = workoutRecords(member, state.today)
      if (records.some(record => record.date === state.today)) throw new Error('A workout is already saved for today. Review it instead of recording duplicate attendance.')
      member.workoutHistory = structuredClone(records)
      member.workout = emptyWorkout(member.program)
      break
    }
    case 'PLACE_TRAINING':
    case 'MOVE_TRAINING':
    case 'REMOVE_TRAINING': {
      if (!member.hasPlan) throw new Error('A prescribed plan is required before calendar placement.')
      const schedule = structuredClone(trainingSchedule(member, state.today))
      const entry = schedule.find(item => item.id === action.scheduleId)
      if (action.type !== 'PLACE_TRAINING' && !entry) throw new Error('Choose an existing calendar workout.')
      if (entry && entry.date < state.today) throw new Error('Past calendar entries cannot be changed.')
      if (entry && entry.date === (member.workout.date || member.workout.finishedAt?.slice(0, 10) || state.today) && member.workout.status !== 'not-started') throw new Error('A started or saved workout cannot be moved or removed.')
      if (action.type === 'REMOVE_TRAINING') member.trainingSchedule = schedule.filter(item => item.id !== entry.id)
      else {
        if (!validMeasurementDate(action.date) || action.date < state.today) throw new Error('Choose a real calendar date on or after today.')
        if (schedule.some(item => item.date === action.date && item.id !== entry?.id)) throw new Error('A workout is already placed on that date.')
        if (action.type === 'MOVE_TRAINING') entry.date = action.date
        else {
          if (schedule.length >= 366) throw new Error('The local calendar supports up to 366 placements.')
          schedule.push({ id: `training-${member.id}-${action.date}-${schedule.length}`, date: action.date })
        }
        if (!validTrainingSchedule(schedule)) throw new Error('Calendar placements must have unique IDs and dates.')
        member.trainingSchedule = schedule
      }
      break
    }
    case 'UPDATE_LOG': {
      if (member.workout.status !== 'active') throw new Error('Start the session before logging a set.')
      const log = member.workout.logs[action.exerciseId]?.[action.setIndex]
      if (!log) throw new Error('That set is not part of this session.')
      const next = { ...log, ...action.patch }
      if (next.rir != null && !rirOptions.includes(next.rir)) throw new Error('Choose RIR from 0 to 4, 5+, Not sure, or leave it unrecorded.')
      const loggedExercise = (member.workout.snapshot || member.program).exercises.find(item => item.id === action.exerciseId)
      if (next.rir && !supportsRir(loggedExercise)) throw new Error('RIR is only recorded for the resistance exercises in this demo.')
      if (['reps', 'load', 'rir'].some(key => Object.hasOwn(action.patch, key) && action.patch[key] !== log[key])) next.done = false
      if (action.patch.done === true) next.done = true
      if (next.done && (!validNumber(next.reps, 1, 500) || !Number.isInteger(Number(next.reps)) || !validNumber(next.load, 0, 500))) throw new Error('Enter whole repetitions from 1 to 500 and a load from 0 to 500 kg before saving a set.')
      if (next.done) next.skipped = false
      if (next.skipped) next.done = false
      member.workout.logs[action.exerciseId][action.setIndex] = next
      break
    }
    case 'SET_WORKOUT': {
      if (isSavedWorkout(member.workout) && Object.keys(action.patch).some(key => key !== 'currentExercise')) throw new Error('Saved workouts are read-only. Start a new workout to log new results.')
      const next = { ...member.workout, ...action.patch }
      const program = next.snapshot || member.program
      if (next.restOrigin != null && !validSetPosition(program, next.restOrigin)) throw new Error('Choose a valid exercise and set for rest.')
      if (next.draft.panel !== undefined && !workoutPanels.includes(next.draft.panel)) throw new Error('Choose Warm-up, Sets or Finish.')
      if (next.draft.editingRest !== undefined && typeof next.draft.editingRest !== 'boolean') throw new Error('Choose whether to view the timer or edit the resting set.')
      member.workout = next
      break
    }
    case 'FINISH_WORKOUT': {
      if (member.workout.status !== 'active') throw new Error('Only an active session can be finished.')
      if (typeof at !== 'string' || !Number.isFinite(Date.parse(at))) throw new Error('A valid workout saving timestamp is required.')
      const effort = requireText(action.feedback?.effort, 'Session effort')
      const sets = Object.values(member.workout.logs).flat()
      member.workout.status = sets.length > 0 && sets.every((set) => set.done) ? 'completed' : 'partial'
      member.workout.finishedAt = at
      member.workout.restUntil = null
      member.workout.restOrigin = null
      member.workout.draft = { ...member.workout.draft, pausedRest: null, editingRest: false }
      member.workout.feedback = { ...action.feedback, effort, status: 'pending' }
      member.workout.feedback.note = action.feedback.note || ''
      member.workout.feedback.discomfort = Boolean(action.feedback.discomfort)
      member.workoutHistory = structuredClone(workoutRecords(member, state.today))
      if (!validWorkoutHistory(member.workoutHistory)) throw new Error('The workout could not be archived. Check its prescription, readiness and actual entries.')
      if (sets.some((set) => set.done)) member.completedSessions += 1
      member.reviewRequested = true
      member.messages.push({ id: `feedback-${at}`, sender: 'member', text: `Session ${member.workout.status === 'completed' ? 'completed' : 'partially completed'}. Effort: ${effort}.${action.feedback.discomfort ? ' I reported discomfort and would like a coach review.' : ''}${action.feedback.note ? ` ${action.feedback.note}` : ''}`, at })
      break
    }
    case 'REQUEST_REVIEW':
      member.reviewRequested = true
      break
    case 'SEND_MESSAGE':
      if (!['member', 'coach'].includes(action.sender)) throw new Error('Choose a valid message sender.')
      member.messages.push({ id: `message-${at}-${member.messages.length}`, sender: action.sender, text: requireText(action.text, 'Message'), at })
      if (action.sender === 'member') member.reviewRequested = true
      break
    case 'REVIEW_MEMBER': {
      const note = requireText(action.note, 'Review note')
      if (typeof at !== 'string' || !Number.isFinite(Date.parse(at))) throw new Error('A valid coach review timestamp is required.')
      member.coachReview = { note, at }
      member.reviewRequested = false
      if (member.workout.feedback.status === 'pending') member.workout.feedback.status = 'reviewed'
      const record = workoutRecord(member, state.today)
      if (record) member.workoutHistory = (member.workoutHistory || []).map(item => item.id === record.id && item.coachReview.status === 'pending'
        ? { ...item, coachReview: { status: 'reviewed', note, at } } : item)
      member.messages.push({ id: `review-${at}`, sender: 'coach', text: note, at })
      break
    }
    case 'UPDATE_PLAN': {
      if (member.workout.status === 'active') throw new Error('Review the active session with the member before editing the next prescription. Finish or reset this demo session first.')
      const program = { ...member.program, ...action.patch }
      requireText(program.name, 'Program name')
      requireText(program.sessionName, 'Session name')
      requireText(program.coachNote, 'Reason for this prescription')
      if (!validNumber(program.duration, 5, 180)) throw new Error('Session duration must be from 5 to 180 minutes.')
      if (!program.exercises.length || program.exercises.some((item) => !Number.isInteger(Number(item.sets)) || !validNumber(item.sets, 1, 10) || !Number.isInteger(Number(item.reps)) || !validNumber(item.reps, 1, 100) || !validNumber(item.load, 0, 500))) throw new Error('Use 1-10 whole sets, 1-100 whole repetitions, and a load from 0 to 500 kg.')
      for (const item of program.exercises) {
        if (referenceVideo(item.videoUrl).status === 'unsupported') throw new Error(`${item.name}: attach a supported HTTPS YouTube video link, or leave it empty.`)
      }
      program.duration = Number(program.duration)
      program.exercises = program.exercises.map((item) => ({ ...item, sets: Number(item.sets), reps: Number(item.reps), load: Number(item.load), unit: Number(item.load) === 0 ? 'bodyweight' : 'kg' }))
      member.program = program
      if (!member.hasPlan && member.plannedSessions === 0) member.plannedSessions = createMember(member.id, state.today).plannedSessions
      member.hasPlan = true
      member.restDay = false
      if (member.workout.status === 'not-started') member.workout = emptyWorkout(program)
      member.messages.push({ id: `plan-${at}`, sender: 'coach', text: `Your prescription was updated: ${program.coachNote}`, at })
      break
    }
    case 'RECORD_ASSESSMENT': {
      const metric = member.evidence.find((item) => item.id === action.evidenceId)
      if (!metric) throw new Error('Choose an assessment measure.')
      if (!validNumber(action.value, 0, 10000)) throw new Error('Enter a measurement from 0 to 10,000.')
      const note = requireText(action.note, 'Assessment interpretation')
      metric.current = Number(action.value)
      if (!metric.recorded) {
        metric.baseline = Number(action.value)
        metric.baselineDate = state.today
      }
      metric.recorded = true
      metric.date = state.today
      metric.interpretation = note
      member.hasBaseline = true
      member.assessmentHistory.push({ id: `assessment-${at}`, evidenceId: metric.id, label: metric.label, value: metric.current, unit: metric.unit, date: state.today, note })
      member.milestones[0].complete = true
      break
    }
    case 'RECORD_BODY_MEASUREMENTS': {
      if (typeof at !== 'string' || !Number.isFinite(Date.parse(at))) throw new Error('A valid recording timestamp is required.')
      if (!validMeasurementDate(action.date) || action.date > localDate(new Date(at))) throw new Error('Choose a real measurement date on or before today.')
      const values = normalizeBodyValues(action.values || {})
      const note = requireText(action.note, 'Method / conditions note')
      member.bodyMeasurements = member.bodyMeasurements || []
      member.bodyMeasurements.push({
        id: `body-${at}-${member.bodyMeasurements.length}`, date: action.date, ...values,
        note, source: 'Coach-recorded', recordedAt: at,
      })
      break
    }
    case 'SET_BODY_GOAL': {
      if (typeof at !== 'string' || !Number.isFinite(Date.parse(at))) throw new Error('A valid goal timestamp is required.')
      const bounds = normalizeBodyGoal(action.metricId, action.goal || {})
      const note = requireText(action.note, 'Goal context')
      member.bodyGoals = { ...member.bodyGoals, [action.metricId]: { ...bounds, note, updatedAt: at } }
      break
    }
    case 'CLEAR_BODY_GOAL':
      if (!goalBodyMetrics.some(metric => metric.id === action.metricId)) throw new Error('Choose a supported body-measurement goal.')
      if (!member.bodyGoals?.[action.metricId]) throw new Error('No goal has been set for this measurement.')
      delete member.bodyGoals[action.metricId]
      break
    case 'UPDATE_NUTRITION':
      member.nutrition = { ...member.nutrition, ...action.patch }
      requireText(member.nutrition.title, 'Nutrition title')
      requireText(member.nutrition.note, 'Nutrition note')
      member.messages.push({ id: `nutrition-${at}`, sender: 'coach', text: `Nutrition guidance updated: ${member.nutrition.note}`, at })
      break
    case 'ADD_PHOTO':
      if (!member.preferences.photoCheckIns) throw new Error('Enable optional visual check-ins first.')
      validatePhoto(action.photo, state.today)
      if (member.photos.some(item => item.id === action.photo.id)) throw new Error('Each image needs a unique ID.')
      member.photos.push({ ...action.photo, caption: requireText(action.photo.caption, 'Image caption') })
      break
    case 'ADD_PHOTO_SET':
      if (!member.preferences.photoCheckIns) throw new Error('Enable optional visual check-ins first.')
      if (!Array.isArray(action.photos) || action.photos.length < 1 || action.photos.length > 3) throw new Error('Choose one to three fictional images.')
      for (const photo of action.photos) validatePhoto(photo, state.today, true)
      if (new Set([...member.photos, ...action.photos].map(photo => photo.id)).size !== member.photos.length + action.photos.length) throw new Error('Each image needs a unique ID.')
      member.photos.push(...action.photos.map(photo => ({ ...photo, caption: photo.caption.trim() })))
      break
    case 'REMOVE_PHOTO':
      member.photos = member.photos.filter((item) => item.id !== action.photoId)
      break
    default:
      throw new Error('This prototype action is not supported.')
  }
  return { ...state, members: { ...state.members, [action.memberId]: member } }
}

export function isResearchState(value) {
  return value?.version === 1 && /^\d{4}-\d{2}-\d{2}$/.test(value.today) &&
    demoPersonas.every(({ id }) => {
      const member = value.members?.[id]
      return member?.id === id && typeof member.name === 'string' && typeof member.goal === 'string' &&
        Array.isArray(member.program?.exercises) && member.program.exercises.length > 0 &&
        member.program.exercises.every((item) => typeof item.id === 'string' && Number.isInteger(item.sets)) &&
        Array.isArray(member.evidence) && member.evidence.every((item) => typeof item.id === 'string' && Number.isFinite(item.current) && typeof item.recorded === 'boolean') &&
        Array.isArray(member.messages) && member.messages.every((item) => typeof item.text === 'string') &&
        Array.isArray(member.photos) && member.photos.every(photo => photo &&
          (photo.checkInDate === undefined || validMeasurementDate(photo.checkInDate)) &&
          (photo.pose === undefined || ['front', 'side', 'back'].includes(photo.pose))) &&
        Array.isArray(member.assessmentHistory) && Array.isArray(member.milestones) &&
        (member.bodyMeasurements === undefined || (Array.isArray(member.bodyMeasurements) && member.bodyMeasurements.every(validBodyRecord))) &&
        (member.bodyGoals === undefined || (member.bodyGoals && typeof member.bodyGoals === 'object' && !Array.isArray(member.bodyGoals) && Object.entries(member.bodyGoals).every(([metricId, goal]) => validBodyGoal(metricId, goal)))) &&
        (member.trainingSchedule === undefined || validTrainingSchedule(member.trainingSchedule)) &&
        (member.workoutHistory === undefined || validWorkoutHistory(member.workoutHistory)) &&
        Array.isArray(member.nutrition?.meals) && member.coachReview?.at &&
        member.onboarding && Number.isInteger(member.onboarding.step) && member.onboarding.step >= 0 && member.onboarding.step <= 5 &&
        (member.onboarding.fullProfile === undefined || validStringMap(member.onboarding.fullProfile)) &&
        ['guided', 'advanced'].includes(member.preferences?.insightMode) &&
        ['not-started', 'active', 'completed', 'partial'].includes(member.workout?.status) &&
        (member.workout.snapshot || (!isSavedWorkout(member.workout) ? member.program : { exercises: [] })).exercises.every((item) => Array.isArray(member.workout.logs?.[item.id])) &&
        Object.values(member.workout.logs).every(sets => Array.isArray(sets) && sets.every(set => set && (set.rir == null || rirOptions.includes(set.rir)))) &&
        member.workout.draft && typeof member.workout.draft.readiness === 'object' &&
        (member.workout.restOrigin == null || validSetPosition(member.workout.snapshot || member.program, member.workout.restOrigin)) &&
        (member.workout.draft.panel === undefined || workoutPanels.includes(member.workout.draft.panel)) &&
        (member.workout.draft.editingRest === undefined || typeof member.workout.draft.editingRest === 'boolean') &&
        member.workout.feedback && typeof member.workout.feedback.status === 'string'
    })
}
