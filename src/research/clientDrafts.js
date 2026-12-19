const messageKey = memberId => `tp_client_message_draft_v1:${memberId}`

export function readMessageDraft(storage, memberId) {
  const text = storage.getItem(messageKey(memberId)) || ''
  if (text.length > 2000) throw new Error('The saved message draft is too long. It has not been overwritten.')
  return text
}

export function saveMessageDraft(storage, memberId, text) {
  if (typeof text !== 'string' || text.length > 2000) throw new Error('Keep your message within 2,000 characters.')
  if (text) storage.setItem(messageKey(memberId), text)
  else storage.removeItem(messageKey(memberId))
}
