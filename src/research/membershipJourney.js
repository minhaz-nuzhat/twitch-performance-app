import { mockSubscription } from '../data/mockData.js'
import { validMeasurementDate } from './bodyMeasurements.js'

export const membershipPath = '/experience/membership'
export const membershipViews = [
  { id: 'membership', label: 'Membership' },
  { id: 'plans', label: 'Plans' },
  { id: 'billing', label: 'Billing' },
]
export const membershipPlans = mockSubscription.availablePlans
const day = 86400000
const stamp = value => Date.parse(`${value}T00:00:00Z`)
const payment = (id, paidOn, start, end, months, amount, method) => ({ id, paidOn, start, end, months, amount, method, currency: 'INR' })
const records = {
  everyday: {
    planId: 'performance',
    payments: [
      payment('TW-MS-202611', '2026-11-01', '2026-11-01', '2026-11-30', 1, 2999, 'UPI at the gym'),
      payment('TW-MS-202612', '2026-12-01', '2026-12-01', '2026-12-31', 1, 2999, 'UPI at the gym'),
    ],
  },
  recreational: {
    planId: 'performance',
    payments: [payment('TW-RD-202611', '2026-11-15', '2026-11-15', '2027-02-14', 3, 8997, 'Card at the gym')],
  },
  competitive: {
    planId: 'elite',
    payments: [
      payment('TW-AS-202610', '2026-10-25', '2026-10-25', '2026-11-24', 1, 5999, 'Bank transfer'),
      payment('TW-AS-202611', '2026-11-25', '2026-11-25', '2026-12-24', 1, 5999, 'Bank transfer'),
    ],
  },
  longevity: {
    planId: 'performance',
    payments: [payment('TW-KR-202609', '2026-09-20', '2026-09-20', '2026-12-19', 3, 8997, 'Card at the gym')],
  },
  returning: {
    planId: 'performance',
    payments: [payment('TW-DM-202612', '2026-12-01', '2026-12-01', '2026-12-31', 1, 2999, 'UPI at the gym')],
  },
}

export function createMembership(memberId) {
  return records[memberId] ? { memberId, source: 'authored-demo', ...structuredClone(records[memberId]) } : null
}

export function membershipSelection(value) {
  return {
    view: membershipViews.some(item => item.id === value) ? value : 'membership',
    invalid: value !== null && !membershipViews.some(item => item.id === value),
  }
}

export function membershipUrl(view = 'membership') {
  return view === 'membership' ? membershipPath : `${membershipPath}?view=${encodeURIComponent(view)}`
}

export function membershipMoney(amount) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

export function membershipDate(value) {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(stamp(value)))
}

function periodEnd(start, months) {
  const date = new Date(stamp(start))
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months + 1, 0)).getUTCDate()
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, Math.min(date.getUTCDate(), lastDay)) - day).toISOString().slice(0, 10)
}

export function validMembership(record, memberId) {
  const plan = membershipPlans.find(item => item.id === record?.planId)
  if (!record || record.memberId !== memberId || record.source !== 'authored-demo' || !plan ||
    !Array.isArray(record.payments) || record.payments.length < 1 || record.payments.length > 36) return false
  const payments = record.payments
  return payments.every(item => item && typeof item.id === 'string' && /^[A-Z0-9-]{1,60}$/.test(item.id) &&
    [item.paidOn, item.start, item.end].every(validMeasurementDate) && item.paidOn <= item.start &&
    [1, 3].includes(item.months) && item.end === periodEnd(item.start, item.months) &&
    item.currency === 'INR' && item.amount === plan.price * item.months &&
    ['UPI at the gym', 'Card at the gym', 'Bank transfer'].includes(item.method)) &&
    new Set(payments.map(item => item.id)).size === payments.length &&
    [...payments].sort((a, b) => a.start.localeCompare(b.start)).every((item, index, list) => index === 0 || item.start > list[index - 1].end)
}

export function membershipJourney(member, today) {
  if (!validMeasurementDate(today)) throw new Error('Membership needs a valid scenario date.')
  const empty = { status: 'unrecorded', record: null, plan: null, payments: [], current: null, latestPayment: null, upcoming: null, daysRemaining: null }
  // Existing browser saves predate this optional field; explicit null stays empty.
  const record = member.membership === undefined
    ? (member.scenario === 'new' ? null : createMembership(member.id)) : member.membership
  if (record === null) return empty
  if (!validMembership(record, member.id)) return { ...empty, status: 'invalid' }
  const payments = record.payments.filter(item => item.paidOn <= today).sort((a, b) => b.paidOn.localeCompare(a.paidOn) || b.start.localeCompare(a.start))
  if (!payments.length) return empty
  const upcoming = [...payments].filter(item => item.start > today).sort((a, b) => a.start.localeCompare(b.start))[0] || null
  const current = payments.find(item => item.start <= today && item.end >= today) || upcoming ||
    [...payments].sort((a, b) => b.end.localeCompare(a.end))[0]
  const daysRemaining = Math.round((stamp(current.end) - stamp(today)) / day)
  const status = today < current.start ? 'upcoming' : daysRemaining < 0 ? 'expired' : daysRemaining <= 7 ? 'ending' : 'active'
  return { record, plan: membershipPlans.find(item => item.id === record.planId), payments, current, latestPayment: payments[0], upcoming, daysRemaining, status }
}
