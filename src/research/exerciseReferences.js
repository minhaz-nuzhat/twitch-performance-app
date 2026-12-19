import { mockExerciseLibrary } from '../data/mockTrainerData.js'

const normalizedName = name => name.trim().replace(/\s+/g, ' ').toLowerCase()

export function referenceVideo(value) {
  if (!value) return { url: null, status: 'missing' }
  if (typeof value !== 'string' || !URL.canParse(value.trim())) return { url: null, status: 'unsupported' }
  const url = new URL(value.trim())
  const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) :
    url.pathname === '/watch' ? url.searchParams.get('v') :
      /^\/(shorts|embed|live)\/[^/]+$/.test(url.pathname) ? url.pathname.split('/')[2] : null
  const allowed = url.protocol === 'https:' && !url.username && !url.password && !url.port &&
    ['www.youtube.com', 'youtube.com', 'm.youtube.com', 'youtu.be'].includes(url.hostname) &&
    /^[A-Za-z0-9_-]{11}$/.test(id || '')
  return allowed ? { url: url.href, status: 'available' } : { url: null, status: 'unsupported' }
}

export function exerciseLibrary(program) {
  const current = program?.exercises || []
  const names = new Set(current.map(item => normalizedName(item.name)))
  const entries = current.map(item => {
    const source = mockExerciseLibrary.find(entry => normalizedName(entry.name) === normalizedName(item.name))
    return {
      key: `session:${item.id}`, name: item.name, inSession: true,
      category: source?.category || 'Your session',
      instructions: item.instructions || '',
      video: referenceVideo(item.videoUrl || source?.videoUrl),
      videoSource: item.videoUrl ? 'Coach-attached YouTube reference' : 'Catalog YouTube reference',
    }
  })
  return [...entries, ...mockExerciseLibrary.filter(item => !names.has(normalizedName(item.name))).map(item => ({
    key: `library:${item.id}`, name: item.name, inSession: false, category: item.category,
    instructions: '', video: referenceVideo(item.videoUrl), videoSource: 'Catalog YouTube reference',
  }))]
}
