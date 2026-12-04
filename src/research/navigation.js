export const dataSciencePath = '/experience/progress/science'

export const memberSections = [
  { id: 'today', path: '/experience', label: 'Today' },
  { id: 'train', path: '/experience/training', label: 'Train' },
  { id: 'progress', path: '/experience/progress', label: 'Progress' },
  { id: 'care', path: '/experience/care', label: 'Care' },
]

export function memberSection(pathname) {
  if (pathname === '/experience') return 'today'
  if (pathname === '/experience/training' || pathname.startsWith('/experience/training/')) return 'train'
  if (['/experience/progress', '/experience/evidence', '/experience/assessment'].some(path => pathname === path || pathname.startsWith(`${path}/`))) return 'progress'
  if (['/experience/care', '/experience/coach', '/experience/nutrition'].includes(pathname)) return 'care'
  return null
}

export function assessmentReturnPath(pathname) {
  return ['/experience', '/experience/progress', '/experience/care', dataSciencePath].includes(pathname) ? pathname : '/experience/progress'
}
