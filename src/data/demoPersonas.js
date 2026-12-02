export const demoPersonas = [
  {
    id: 'everyday',
    title: 'Everyday fitness',
    name: 'Meera Shah',
    age: 34,
    initials: 'MS',
    description: 'Build strength, feel fitter, and make training part of everyday life.',
    sport: 'General fitness',
    position: '',
    primaryGoal: 'everyday-performance',
    athleteContext: 'general-fitness',
    trainingAge: 'Less than 1 year',
    seasonPhase: 'General preparation',
    insightMode: 'guided',
  },
  {
    id: 'recreational',
    title: 'Recreational sports player',
    name: 'Rohan Desai',
    age: 29,
    initials: 'RD',
    description: 'Connect gym training to playing better in weekend sport.',
    sport: 'Badminton',
    position: 'Doubles',
    primaryGoal: 'sport-performance',
    athleteContext: 'recreational-sport',
    trainingAge: '1-3 years',
    seasonPhase: 'General preparation',
    insightMode: 'guided',
  },
  {
    id: 'competitive',
    title: 'Competitive athlete',
    name: 'Arjun Sharma',
    age: 26,
    initials: 'AS',
    description: 'Follow a structured training block toward the next competition.',
    sport: 'Cricket',
    position: 'Batting',
    primaryGoal: 'sport-performance',
    athleteContext: 'competitive-amateur',
    trainingAge: '3-6 years',
    seasonPhase: 'Pre-season',
    insightMode: 'advanced',
  },
  {
    id: 'longevity',
    title: 'Longevity-focused member',
    name: 'Kavita Rao',
    age: 58,
    initials: 'KR',
    description: 'Stay strong, mobile, and active for the things that matter in life.',
    sport: 'Strength and mobility',
    position: '',
    primaryGoal: 'longevity',
    athleteContext: 'general-fitness',
    trainingAge: '1-3 years',
    seasonPhase: 'General preparation',
    insightMode: 'guided',
  },
  {
    id: 'returning',
    title: 'Returning to training',
    name: 'Dev Menon',
    age: 41,
    initials: 'DM',
    description: 'Rebuild a routine after time away, with support from an assigned coach.',
    sport: 'General fitness',
    position: '',
    primaryGoal: 'everyday-performance',
    athleteContext: 'returning',
    trainingAge: '1-3 years',
    seasonPhase: 'Return to training',
    insightMode: 'guided',
  },
]

export const demoCoach = {
  id: 'coach',
  title: 'In-gym coach',
  name: 'Coach Ravi',
  description: 'A Twitch gym employee supporting members in person: review the roster, assessments, and assigned plans.',
}

export function getDemoPersona(id) {
  return id === demoCoach.id ? demoCoach : demoPersonas.find((persona) => persona.id === id)
}

export function getDemoSessionStorageKey(personaId) {
  return `tp_demo_session_state_${personaId}`
}
