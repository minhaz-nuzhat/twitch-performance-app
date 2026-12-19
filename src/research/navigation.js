export const dataSciencePath = '/experience/progress/science'
export const performanceProfilePath = '/performance'
export const clientPerformancePath = '/experience/performance'
export const workoutPath = '/experience/training/session'
export const messagesPath = '/experience/messages'

export function performanceReturnPath(pathname, returnTo) {
  return pathname === performanceProfilePath && returnTo === '/experience' ? '/experience' : dataSciencePath
}

export const memberSections = [
  { id: 'today', path: '/experience', label: 'Today' },
  { id: 'train', path: '/experience/training', label: 'Train' },
  { id: 'progress', path: '/experience/progress', label: 'Progress' },
  { id: 'nutrition', path: '/experience/nutrition', label: 'Nutrition' },
  { id: 'assessment', path: '/experience/assessment', label: 'Assessment' },
]

export const clientMenuItems = [
  { label: 'Today', path: '/experience', group: 'today', icon: 'home' },
  { label: 'Training plan', path: '/experience/training/plan', group: 'routine', icon: 'plan' },
  { label: 'Exercise library', path: '/experience/training/library', group: 'routine', icon: 'dumbbell' },
  { label: 'Workout history', path: '/experience/training/history', group: 'routine', icon: 'history' },
  { label: 'Nutrition', path: '/experience/nutrition', group: 'routine', icon: 'utensils' },
  { label: 'Coach guidance', path: '/experience/guidance', group: 'care', icon: 'message', mobileWide: true },
  { label: 'Progress', path: '/experience/progress', group: 'progress', icon: 'chart' },
  { label: 'Goals & milestones', path: '/experience/progress/goals', group: 'progress', icon: 'target' },
  { label: 'Body measurements', path: '/experience/evidence?group=body&detail=overview', group: 'progress', icon: 'ruler' },
  { label: 'Performance & AI insights', path: clientPerformancePath, group: 'insights', icon: 'radar', mobileWide: true },
  { label: 'Assessment', path: '/experience/assessment', group: 'care', icon: 'clipboard' },
  { label: 'Physio', path: '/experience/physio', group: 'care', icon: 'heart' },
  { label: 'Photo check-ins', path: '/experience/progress/photos', group: 'progress', icon: 'image' },
  { label: 'Data & science', path: dataSciencePath, group: 'insights', icon: 'flask' },
  { label: 'Leaderboard', path: '/experience/leaderboard', group: 'insights', icon: 'trophy' },
  { label: 'My profile', path: '/experience/profile', group: 'account', icon: 'user' },
  { label: 'Membership & billing', path: '/experience/membership', group: 'account', icon: 'credit' },
  { label: 'Settings', path: '/experience/settings', group: 'account', icon: 'settings' },
]

export const mobileMenuGroups = [
  { id: 'routine', label: 'Train & fuel', tone: 'brand' },
  { id: 'care', label: 'Your care', tone: 'brand' },
  { id: 'progress', label: 'Your progress', tone: 'brand' },
  { id: 'insights', label: 'Insights & community', tone: 'brand' },
  { id: 'account', label: 'Your account', tone: 'quiet' },
].map(group => ({ ...group, items: clientMenuItems.filter(item => item.group === group.id) }))

export function clientMenuItemSelected(item, pathname, search = '') {
  const [path, query] = item.path.split('?')
  const actual = new URLSearchParams(search)
  return pathname === path && [...new URLSearchParams(query)].every(([key, value]) => key === 'detail' || actual.get(key) === value)
}

export function memberSection(pathname) {
  if (pathname === '/experience') return 'today'
  if (pathname === '/experience/training' || pathname.startsWith('/experience/training/')) return 'train'
  if (['/experience/progress', '/experience/evidence', clientPerformancePath, '/experience/leaderboard'].some(path => pathname === path || pathname.startsWith(`${path}/`))) return 'progress'
  if (pathname === '/experience/nutrition') return 'nutrition'
  if (['/experience/assessment', '/experience/assessment/report', '/experience/physio', '/experience/physio/report'].includes(pathname)) return 'assessment'
  return null
}

export function clientReturnPath(value, fallback = '/experience') {
  if (typeof value !== 'string' || !value.startsWith('/experience') || value.includes('\\')) return fallback
  const url = new URL(value, 'https://client.invalid')
  const paths = [...clientMenuItems.map(item => item.path.split('?')[0]), '/experience/assessment/report', '/experience/physio/report', '/experience/training', '/experience/training/calendar', workoutPath, messagesPath, '/experience/progress/trends', '/experience/progress/studies', `${dataSciencePath}/original`, '/experience/setup']
  if (url.origin !== 'https://client.invalid' || !paths.includes(url.pathname) && !/^\/experience\/training\/history\/[^/]+$/.test(url.pathname)) return fallback
  return `${url.pathname}${url.search}`
}

export function assessmentReturnPath(pathname) {
  return ['/experience', '/experience/progress', '/experience/care', '/experience/guidance', '/experience/physio', clientPerformancePath, dataSciencePath].includes(pathname) ? pathname : '/experience/progress'
}

export function clientPageLabel(value) {
  const path = clientReturnPath(value).split('?')[0]
  const labels = {
    '/experience/evidence': 'My measurements',
    [clientPerformancePath]: 'Data & AI insights',
    '/experience/training': 'Training',
    '/experience/training/calendar': 'Training calendar',
    [workoutPath]: 'Workout',
    [messagesPath]: 'Conversation',
    '/experience/assessment/report': 'Assessment report',
    '/experience/physio/report': 'Movement report',
    '/experience/progress/trends': 'Training trends',
    '/experience/progress/studies': 'Studies & methods',
    [`${dataSciencePath}/original`]: 'Source examples',
    '/experience/setup': 'Your setup',
  }
  if (/^\/experience\/training\/history\/[^/]+$/.test(path)) return 'Saved workout'
  return labels[path] || clientMenuItems.find(item => item.path.split('?')[0] === path)?.label || 'Today'
}

export function clientPageOrigin(value, currentPath, fallback = '/experience') {
  const proposed = clientReturnPath(value, fallback)
  const path = proposed.split('?')[0] === currentPath ? fallback : proposed
  return { path, label: clientPageLabel(path) }
}

export function clientJourneyState(location) {
  return {
    returnTo: clientReturnPath(`${location.pathname}${location.search}`),
    returnState: location.state,
  }
}

function isQueryOverlayChange(previous, current, key) {
  if (!previous || current.pathname !== previous.pathname || previous.search === current.search) return false
  const before = new URLSearchParams(previous.search)
  const after = new URLSearchParams(current.search)
  before.delete(key)
  after.delete(key)
  return before.toString() === after.toString()
}

export function isWorkoutGuideChange(previous, current) {
  const path = previous?.pathname || ''
  return (['/experience/training', '/experience/training/plan', workoutPath].includes(path) || /^\/experience\/training\/history\/[^/]+$/.test(path)) && isQueryOverlayChange(previous, current, 'guide')
}

export const isClientMenuChange = (previous, current) => isQueryOverlayChange(previous, current, 'menu')
export const isExerciseGuideChange = (previous, current) => previous?.pathname === '/experience/training/library' && isQueryOverlayChange(previous, current, 'exercise')

export function isPhotoComparisonChange(previous, current) {
  if (previous?.pathname !== '/experience/progress/photos' || current.pathname !== previous.pathname || previous.search === current.search) return false
  const before = new URLSearchParams(previous.search)
  const after = new URLSearchParams(current.search)
  for (const key of ['pose', 'before', 'after']) {
    before.delete(key)
    after.delete(key)
  }
  return before.toString() === after.toString()
}

export function isNutritionSelectionChange(previous, current) {
  if (previous?.pathname !== '/experience/nutrition' || current.pathname !== previous.pathname || previous.search === current.search) return false
  const before = new URLSearchParams(previous.search)
  const after = new URLSearchParams(current.search)
  for (const key of ['meal', 'food', 'topic', 'refWeek', 'refDay', 'refMeal', 'refTopic']) {
    before.delete(key)
    after.delete(key)
  }

  return before.toString() === after.toString()
}

export function isAssessmentSelectionChange(previous, current) {
  if (previous?.pathname !== '/experience/assessment' || current.pathname !== previous.pathname || previous.search === current.search) return false
  const before = new URLSearchParams(previous.search)
  const after = new URLSearchParams(current.search)
  for (const key of ['metric', 'date']) {
    before.delete(key)
    after.delete(key)
  }
  return before.toString() === after.toString()
}
