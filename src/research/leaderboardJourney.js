import { mockLeaderboard } from '../data/mockData.js'

export const leaderboardPath = '/experience/leaderboard'
export const leaderboardViews = [
  { id: 'ranking', label: 'Top five' },
  { id: 'context', label: 'How it works' },
]
// Bind the original Arjun example explicitly, never by a matching name alone.
const personaPositions = { competitive: 2 }
export const leaderboardRows = mockLeaderboard.members.map(({ isCurrentUser, ...row }) => ({
  ...row, initials: row.name.split(' ').map(part => part[0]).join(''),
}))

export const isTopFiveRank = rank => Number.isInteger(rank) && rank >= 1 && rank <= 5

export function leaderboardPosition(member) {
  if (!member || member.hasBaseline !== true || member.scenario === 'new') return null
  const rank = personaPositions[member.id]
  const row = leaderboardRows.find(item => item.rank === rank && item.name === member.name)
  return row && isTopFiveRank(row.rank) ? row : null
}

export function leaderboardSelection(value) {
  return {
    view: leaderboardViews.some(item => item.id === value) ? value : 'ranking',
    invalid: value !== null && !leaderboardViews.some(item => item.id === value),
  }
}

export function leaderboardUrl(view = 'ranking') {
  return view === 'ranking' ? leaderboardPath : `${leaderboardPath}?view=${encodeURIComponent(view)}`
}
