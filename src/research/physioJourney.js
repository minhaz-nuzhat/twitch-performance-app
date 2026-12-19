export const physioPath = '/experience/physio'
export const physioReportPath = `${physioPath}/report`

const focuses = {
  everyday: {
    title: 'Feel more confident with movement',
    detail: 'Bring the gym movements and everyday tasks you would like to understand better into the conversation.',
    question: 'Which movements feel unfamiliar, and what would you like someone to look at with you?',
  },
  recreational: {
    title: 'Connect movement review with badminton',
    detail: 'Explain what you notice during lateral steps, changes of direction and later games in your weekend doubles.',
    question: 'Does what you notice happen in the gym, on court, or afterwards?',
  },
  competitive: {
    title: 'Keep movement review connected to cricket',
    detail: 'Share your batting, gym and competition schedule so the physio and Ravi can understand the same training context.',
    question: 'Which cricket or gym task would you like reviewed, and where does it sit in your current workload?',
  },
  longevity: {
    title: 'Put everyday movement at the centre',
    detail: 'Talk about the walks, stairs, travel and everyday activities that matter to you.',
    question: 'Which everyday task would you most like to feel more confident doing?',
  },
  returning: {
    title: 'Talk through your return to training',
    detail: 'Share what feels familiar, what has changed during your time away, and what you would like reviewed.',
    question: 'What would help you feel more confident as you rebuild your routine?',
  },
}

export function physioJourney(member) {
  return {
    focus: focuses[member.id] || {
      title: 'Make movement review relevant to you',
      detail: 'Bring the activities and movement questions that matter to your goal.',
      question: 'What would you like to understand better about your movement?',
    },
    sharedDiscomfort: ['pending', 'reviewed'].includes(member.workout?.feedback?.status) && member.workout.feedback.discomfort === true,
  }
}

export function physioRequestText(member) {
  return [
    "I'd like to discuss whether a physio appointment would be useful and how to arrange one.",
    `My goal: ${member.goal}`,
    physioJourney(member).sharedDiscomfort ? 'I flagged discomfort in my saved workout feedback.' : '',
    'Please help coordinate with a qualified physio and confirm availability and preparation.',
  ].filter(Boolean).join('\n')
}

export function physioSelection(params) {
  const value = params.get('view')
  const valid = value === null || ['overview', 'visit', 'reports'].includes(value)
  return { view: valid ? value || 'overview' : 'overview', invalid: !valid }
}

export function legacyPhysioReport(params) {
  const view = params.get('view')
  const legacyView = ['findings', 'results'].includes(view)
  const legacyJoint = !['overview', 'visit', 'reports'].includes(view) && params.has('joint')
  return legacyView || legacyJoint ? `${physioReportPath}?${params}` : null
}
