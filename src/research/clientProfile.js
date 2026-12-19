import { dateOnly, validDate } from './mobileTasks.js'
import { localDate } from './model.js'

export const profilePath = '/experience/profile'

export function profileAnswers(member, persona = {}) {
  const onboarding = member.onboarding || {}
  const known = {
    q01: onboarding.sport ?? member.sport,
    q02: persona.position,
    q02b: onboarding.context ?? persona.athleteContext,
    q03: onboarding.experience ?? persona.trainingAge,
    q05: onboarding.preferredGoal ?? onboarding.goal,
    q31: onboarding.schedule,
  }
  return Object.fromEntries(Object.entries({ ...known, ...onboarding.fullProfile })
    .map(([key, value]) => [key, typeof value === 'string' ? value : '']))
}

export function profileDraftPatch(answers, changedKey, healthNotes) {
  const fullProfile = Object.fromEntries(Object.entries(answers)
    .map(([key, value]) => [key, typeof value === 'string' ? value : '']))
  const patch = { fullProfile }
  const contextFields = { q01: 'sport', q02b: 'context', q03: 'experience', q31: 'schedule', q05: 'preferredGoal' }
  if (contextFields[changedKey]) patch[contextFields[changedKey]] = fullProfile[changedKey]
  if (typeof healthNotes === 'string') patch.healthNotes = healthNotes
  return patch
}

export function answeredQuestions(questions, answers) {
  return questions.filter(({ key }) => typeof answers[key] === 'string' && answers[key].trim()).length
}

const contextLabels = {
  'general-fitness': 'Everyday fitness',
  'recreational-sport': 'Recreational sport',
  'competitive-amateur': 'Competitive amateur',
  returning: 'Returning to training',
}

export function profileAnswerLabel(key, value) {
  return key === 'q02b' ? contextLabels[value] || value : value
}

export function personalProfileSections(sections) {
  const labels = {
    sport: ['Activity & experience', 'Your activities and experience help Ravi understand where you are starting.'],
    health: ['Health & movement', 'Optional context for your team. You can discuss sensitive details at the gym instead; these answers are not medical clearance.'],
    goals: ['Goals & priorities', 'Share what you would like to work toward. Ravi will discuss any change before updating your training goal or plan.'],
    physical: ['Movement background', 'Share what is relevant to your movement and sporting background.'],
    recovery: ['Recovery & routine', 'Help Ravi understand what recovery looks like around your week.'],
    nutrition: ['Food & hydration', 'Describe your usual routine rather than trying to give a perfect answer.'],
    training: ['Your training week', 'Your availability helps the conversation. It does not reschedule your prescribed sessions.'],
    mindset: ['Coaching preferences', 'Tell Ravi what support would help you stay consistent.'],
  }
  const questions = {
    q01: 'Main activity or sport',
    q02: 'Playing role, if relevant',
    q02b: 'Your training context',
    q03: 'Training experience',
    q05: 'What would you like to work toward?',
    q07: 'Event or competition date, if relevant',
    q10: 'Years in competitive sport, if relevant',
    q16: 'How often do you warm up?',
    q17: 'How often do you cool down?',
    q31: 'Gym availability',
    q42: 'What is making progress harder?',
  }
  return sections.map(section => ({
    ...section, label: labels[section.id]?.[0] || section.label,
    description: labels[section.id]?.[1] || '',
    questions: section.questions.map(question => ({ ...question, label: questions[question.key] || question.label })),
  }))
}

export function profileSelection(params, sections) {
  const rawView = params.get('view')
  const rawSection = params.get('section')
  const validView = rawView === null || ['overview', 'details', 'review'].includes(rawView)
  const section = sections.find(item => item.id === rawSection) || sections[0]
  return {
    view: validView ? rawView || 'overview' : 'overview',
    section,
    invalid: !validView || rawSection !== null && !sections.some(item => item.id === rawSection),
  }
}

export function profileUrl(view = 'overview', section) {
  const params = new URLSearchParams()
  if (view !== 'overview') params.set('view', view)
  if (section) params.set('section', section)
  return `${profilePath}${params.size ? `?${params}` : ''}`
}

export function profileReviewDate(value) {
  return validDate(dateOnly(value)) && Number.isFinite(Date.parse(value)) ? localDate(new Date(value)) : null
}

export function preferredProfileGoal(member, answers) {
  const preferred = answers.q05?.trim() || ''
  return preferred && preferred !== member.goal.trim() ? preferred : null
}
