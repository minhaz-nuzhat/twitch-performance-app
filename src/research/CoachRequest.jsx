import { useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Check, MessageCircle } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { clientJourneyState, messagesPath } from './navigation'
import './coachRequest.css'

export default function CoachRequest({ text, label, title, description, buttonLabel, sentTitle = 'Your request is with Ravi', sentDetail = 'Request sent. Check your conversation for a reply; a time still needs to be agreed.' }) {
  const { member, dispatch, storageError } = useResearch()
  const location = useLocation()
  const [error, setError] = useState('')
  const lastSubmittedText = useRef(null)
  const sent = member.messages.some(message => message.sender === 'member' && message.text === text)
  function send() {
    if (sent || lastSubmittedText.current === text) return
    lastSubmittedText.current = text
    try { dispatch({ type: 'SEND_MESSAGE', memberId: member.id, sender: 'member', text }); setError('') }
    catch (failure) {
      lastSubmittedText.current = null
      setError(failure instanceof Error ? failure.message : 'Your request could not be saved.')
    }
  }
  return <section className="rp-stack rp-coach-request" aria-label={label}>
    <h3>{sent ? sentTitle : title}</h3>
    {sent ? <><p className="rp-muted text-sm"><Check size={16} aria-hidden="true" />{sentDetail}</p><Link className="rp-secondary" to={messagesPath} state={clientJourneyState(location)}>View conversation<MessageCircle size={17} /></Link></> : <><p className="rp-muted text-sm">{description}</p><button className="rp-button" type="button" onClick={send}>{buttonLabel}<ArrowRight size={17} /></button></>}
    {error && <p role="alert" className="rp-error">{error}</p>}
    {sent && storageError && <p className="rp-error" role="alert">This request is only in this tab and may be lost on refresh. See the storage warning.</p>}
  </section>
}
