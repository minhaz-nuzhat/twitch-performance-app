import { progressComparisons } from './progressJourney.js'

export const athleticAgeVisible = member => member?.preferences?.showAthleteAge === true

const dimensions = [
  ['strength', 'Strength', 'Strength', 'Your capacity to produce force with controlled technique.', 'Repeat the same strength test or training task, with the same equipment and movement standard.'],
  ['explosive', 'Explosiveness', 'Explosive', 'How quickly you express force in a short movement.', 'Compare repeat jump tests with the same setup, recovery and trial selection.'],
  ['power', 'Power', 'Power', 'Producing force while moving quickly.', 'Use the same test and equipment. A jump height alone is not a measurement of power in watts.'],
  ['cardio', 'Cardiovascular fitness', 'Cardio', 'Your capacity for sustained activity.', 'Repeat the same timed walk or aerobic test. Different protocols are not interchangeable.'],
  ['mobility', 'Mobility', 'Mobility', 'Moving through the range needed for your activities.', 'Compare the same movement screen; use Physio for individual joint range-of-motion findings.'],
  ['symmetry', 'Balance & symmetry', 'Balance', 'Control and consistency between sides.', 'Repeat the same balance or bilateral test, including the same support and surface.'],
  ['body', 'Body composition', 'Body comp', 'Body-composition context alongside strength and activity.', 'Compare like-for-like assessments under similar conditions. Profile points are not body-fat percentage or BMI.'],
  ['recovery', 'Recovery', 'Recovery', 'How recovery habits fit the demands of your training.', 'Review sleep, soreness and wellbeing alongside your recent training. This is not a medical readiness test.'],
  ['adherence', 'Training consistency', null, 'Following the training routine agreed with your coach.', 'Attendance is attended sessions divided by planned sessions in the current block. Partial sessions count as attendance.'],
  ['nutrition', 'Nutrition habits', null, 'Regular, practical fuelling around your day and training.', 'Review meal routines with your coach; a habit rating is not a nutrient analysis or diagnosis.'],
  ['load', 'Training balance', null, 'The balance between training demands and recovery.', 'Discuss recent workload, discomfort and recovery with your coach. This does not estimate an individual injury probability.'],
]

// Authored persona assessment fixtures, separate from raw measurements and workout logs.
const profiles = {
  everyday: {
    previous: [44, 42, 43, 48, 52, 50, 51, 56, 76, 52, 58],
    current: [51, 45, 48, 55, 55, 54, 53, 61, 89, 58, 64],
    focus: 'Build stamina for everyday life',
    why: 'Your walking progress supports stairs, shopping and busy days. Pair easy walks with your regular strength sessions.',
    action: 'Keep your walking comfortable between gym days. Ask Ravi to check your squat tempo before adding weight.',
  },
  recreational: {
    previous: [56, 53, 54, 57, 48, 49, 58, 55, 74, 56, 53],
    current: [61, 57, 59, 60, 53, 58, 59, 58, 89, 60, 59],
    focus: 'Stay controlled through the later games',
    why: 'Single-leg control and comfortable changes of direction matter for badminton. Match intensity also affects how hard the last game feels.',
    action: 'Keep Friday lighter before Sunday doubles. Practice your supported single-leg work rather than chasing load.',
  },
  competitive: {
    previous: [65, 65, 63, 60, 54, 68, 67, 71, 79, 58, 60],
    current: [68, 71, 65, 58, 55, 72, 69, 74, 89, 61, 64],
    focus: 'Build power without losing session quality',
    why: 'Jump height and short sprint time help you review explosive performance for cricket. They do not prove which part of training caused a change.',
    action: 'Maintain the prescribed squat load. Retest the jump before Ravi adjusts your power volume.',
  },
  longevity: {
    previous: [42, 35, 38, 44, 51, 40, 50, 59, 78, 60, 61],
    current: [49, 38, 43, 50, 55, 49, 52, 64, 89, 64, 67],
    focus: 'Make everyday movement feel more capable',
    why: 'Chair stands, comfortable walking and supported balance relate directly to stairs, travel and family activities.',
    action: 'Keep the same chair height and balance support. Build consistency before moving to a harder variation.',
  },
  returning: {
    previous: [40, 37, 39, 43, 45, 43, 49, 42, 50, 46, 40],
    current: [45, 40, 43, 48, 49, 47, 50, 49, 75, 51, 49],
    focus: 'Rebuild confidence before intensity',
    why: 'A repeatable routine and supported movement give you a useful starting point after time away.',
    action: 'Keep the current dose and ask Ravi to watch your first set. Share any discomfort before progressing.',
  },
}

export function performanceProfile(member, today) {
  if (!member || member.hasBaseline === false) return null
  const fixture = profiles[member.id]
  if (!fixture) throw new Error('No performance profile is configured for this member.')
  const evidence = progressComparisons(member, today)
  const dated = evidence.filter(item => item.before)
  if (!dated.length) return null
  const baselineDate = dated.map(item => item.before.date).sort()[0]
  const date = dated.map(item => item.current.date).sort().at(-1)
  const scores = dimensions.map(([id, label, axis, meaning, method], index) => ({
    id, label, axis, meaning, method,
    previous: fixture.previous[index], score: fixture.current[index],
    change: fixture.current[index] - fixture.previous[index],
  }))
  const radar = scores.filter(item => item.axis)
  const average = key => Math.round(radar.reduce((sum, item) => sum + item[key], 0) / radar.length)
  const composite = average('score')
  const previous = average('previous')
  return {
    ...fixture, date, baselineDate, evidence, dimensions: scores,
    composite, previous, change: composite - previous,
    tier: composite >= 80 ? 'elite' : composite >= 65 ? 'gold' : composite >= 50 ? 'silver' : 'bronze',
    radarData: radar.map(item => ({ dimension: item.axis, current: item.score, previous: item.previous })),
    history: [{ date: baselineDate, composite: previous }, { date, composite }],
    strongest: [...radar].sort((a, b) => b.score - a.score)[0],
    age: member.age,
  }
}
