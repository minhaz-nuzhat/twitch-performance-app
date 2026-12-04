export const scienceGroups = [
  { id: 'strength', title: 'Strength & power', detail: 'Force, jumps, throws and grip', methods: ['imtp', 'strength', 'jump', 'throw', 'grip', 'dsi'] },
  { id: 'movement', title: 'Movement & balance', detail: 'ROM, balance and side differences', methods: ['physio', 'balance', 'asymmetry'] },
  { id: 'conditioning', title: 'Conditioning', detail: 'Aerobic capacity and sprint timing', methods: ['aerobic', 'sprint'] },
  { id: 'everyday', title: 'Everyday function', detail: 'Chair stands and walking', methods: ['chair', 'walk'] },
  { id: 'training', title: 'Training & recovery', detail: 'RIR and workload interpretation', methods: ['rir', 'load'] },
  { id: 'calculations', title: 'Calculations & limits', detail: 'Body measurements, attendance, targets and sample scores', methods: ['body', 'attendance', 'target-distance', 'assessment', 'scores'] },
]

export const dateOnly = value => typeof value === 'string' ? value.slice(0, 10) : ''
export const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value
export const pastDate = (value, today) => validDate(dateOnly(value)) && dateOnly(value) <= today
export const displayNumber = value => Number.isFinite(value) ? value.toLocaleString(undefined, { maximumFractionDigits: 2 }) : 'Not recorded'

export function measurementSummary(metric, today) {
  const baselineReady = Number.isFinite(metric.baseline) && pastDate(metric.baselineDate, today)
  const currentReady = Number.isFinite(metric.current) && pastDate(metric.date, today)
  const chronological = baselineReady && currentReady && dateOnly(metric.date) >= dateOnly(metric.baselineDate)
  const distance = metric.target - metric.baseline
  const directional = Number.isFinite(metric.target) && distance !== 0 && (metric.higherIsBetter ? distance > 0 : distance < 0)
  return {
    baselineReady, currentReady,
    change: chronological ? metric.current - metric.baseline : null,
    percent: chronological && directional ? Math.round(Math.max(0, Math.min(1, (metric.current - metric.baseline) / distance)) * 100) : null,
  }
}

export const rirOptions = ['', '0', '1', '2', '3', '4', '5+', 'unsure']
export const supportsRir = exercise => ['squat', 'press', 'row', 'lunge', 'split', 'stand', 'step', 'box', 'bridge'].includes(exercise?.id)
export const rirLabel = value => value == null || value === '' ? 'Not recorded' : value === 'unsure' ? 'Not sure' : value

export function nextOpenSet(program, logs, exerciseIndex, setIndex) {
  const positions = program.exercises.flatMap((exercise, index) => Array.from({ length: exercise.sets }, (_, set) => ({ index, set, log: logs[exercise.id]?.[set] })))
  const current = positions.findIndex(item => item.index === exerciseIndex && item.set === setIndex)
  const ordered = [...positions.slice(current + 1), ...positions.slice(0, current + 1)]
  return ordered.find(item => !item.log?.done && !item.log?.skipped) || null
}
