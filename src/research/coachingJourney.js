import { assessmentDate } from './assessmentJourney.js'
import { dateOnly, validDate } from './mobileTasks.js'
import { localDate } from './model.js'
import { clientPageLabel, clientReturnPath, messagesPath, workoutPath } from './navigation.js'

export const guidancePath = '/experience/guidance'

function recordedDate(value) {
  return validDate(dateOnly(value)) && Number.isFinite(Date.parse(value)) ? localDate(new Date(value)) : null
}

export function coachingReturn(value) {
  const proposed = clientReturnPath(value)
  const path = proposed.split('?')[0] === messagesPath ? '/experience' : proposed
  return { path, label: clientPageLabel(path) }
}

export function coachingJourney(member, today) {
  const review = member.coachReview
  const reviewDate = recordedDate(review?.at)
  const note = typeof review?.note === 'string' && review.note.trim() && reviewDate && reviewDate <= today
    ? { text: review.note, date: reviewDate } : null
  const feedbackPending = member.workout.feedback.status === 'pending'
  const pending = member.reviewRequested || feedbackPending
  const action = pending
    ? { label: 'View conversation', path: messagesPath }
    : !member.hasPlan ? { label: 'Agree my starting plan', path: messagesPath }
      : !note ? { label: 'Ask Ravi for guidance', path: messagesPath }
      : member.workout.status === 'active' ? { label: 'Return to my session', path: workoutPath }
        : { label: member.restDay ? 'See my next session' : 'See my training plan', path: '/experience/training/plan' }
  return {
    note, pending, feedbackPending, action,
    pendingTitle: feedbackPending ? 'Your session feedback is with Ravi' : 'Your request is with Ravi',
    pendingDetail: note ? 'Awaiting review. The guidance above is the last recorded note, not a new reply.' : 'Awaiting review. Your next recommendation appears when Ravi records it.',
    reviewed: !pending && member.workout.feedback.status === 'reviewed',
    checkpoint: validDate(member.nextCheckpoint) ? assessmentDate(member.nextCheckpoint) : 'Date to agree',
  }
}

export function conversationGroups(messages, today) {
  const groups = []
  for (const message of messages) {
    const date = recordedDate(message.at)
    const knownDate = date !== null
    const key = knownDate ? date : 'unknown'
    if (groups.at(-1)?.date !== key) groups.push({
      date: key, key: `${key}-${groups.length}`,
      label: !knownDate ? 'Date unavailable' : date === today ? 'Today' : assessmentDate(date),
      messages: [],
    })
    groups.at(-1).messages.push(message)
  }
  return groups
}

export function conversationTime(at) {
  return validDate(dateOnly(at)) && Number.isFinite(Date.parse(at))
    ? new Date(at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : 'Time unavailable'
}
