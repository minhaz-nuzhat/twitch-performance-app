import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, MessageCircle, Ruler, Utensils } from 'lucide-react'
import { useResearch } from './ResearchContext'

export default function Care() {
  const { member } = useResearch()
  const pending = member.reviewRequested || member.workout.feedback.status === 'pending'
  return <div className="rp-page rp-stack">
    <header><p className="rp-eyebrow">Your gym team</p><h1>Care</h1></header>
    <section className="rp-card rp-stack">
      <div className="rp-compact-heading"><h2>Coach Ravi</h2><MessageCircle size={23} aria-hidden="true" /></div>
      <p className="rp-muted text-sm">Training plans, technique and session feedback.</p>
      {pending && <p className="rp-pill">Your check-in is awaiting review</p>}
      <Link to="/experience/coach" className="rp-button">Message Ravi <ArrowRight size={18} /></Link>
    </section>
    <Link to="/experience/assessment/report?section=physio" state={{ returnTo: '/experience/care' }} className="rp-menu-row"><Ruler size={23} /><span className="flex-1"><strong>Physio & movement assessment</strong><small>Your movement findings and joint measurements</small></span><ArrowRight size={18} /></Link>
    <Link to="/experience/nutrition" className="rp-menu-row"><Utensils size={23} /><span className="flex-1"><strong>Nutrition</strong><small>Meal ideas, plan example & team guidance</small></span><ArrowRight size={18} /></Link>
    <Link to="/experience/coach" className="rp-menu-row"><CalendarDays size={23} /><span className="flex-1"><strong>Discuss your schedule</strong><small>Message Ravi; no booking system is connected</small></span><ArrowRight size={18} /></Link>
  </div>
}
