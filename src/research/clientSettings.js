import { clientPageOrigin } from './navigation.js'

export const settingsPath = '/experience/settings'
export const settingsViews = [
  { id: 'experience', label: 'Experience' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'account', label: 'Account' },
]

export const notificationPreferences = [
  { key: 'pushNotifications', label: 'In-app notifications', description: 'Plans, messages and progress updates.' },
  { key: 'sessionReminders', label: 'Session reminders', description: 'A reminder before a planned session.' },
  { key: 'scoreAlerts', label: 'Score change alerts', description: 'A drop greater than 10 profile points—not a medical alert.' },
  { key: 'marketingEmails', label: 'Updates & offers', description: 'Tips, product news and offers by email.' },
]

export function settingsSelection(value) {
  return {
    view: settingsViews.some(item => item.id === value) ? value : 'experience',
    invalid: value !== null && !settingsViews.some(item => item.id === value),
  }
}

export function settingsUrl(view = 'experience') {
  return view === 'experience' ? settingsPath : `${settingsPath}?view=${encodeURIComponent(view)}`
}

export function settingsOrigin(value) {
  return clientPageOrigin(value, settingsPath)
}

export function settingsAccountEmail(member, user) {
  return user?.demoPersonaId === member.id && user.name === member.name && typeof user.email === 'string'
    ? user.email.trim() || null : null
}
