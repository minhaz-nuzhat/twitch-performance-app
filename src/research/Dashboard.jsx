import { Link } from 'react-router-dom'
import { ArrowRight, Check, Clock, MessageCircle } from 'lucide-react'
import { useResearch } from './ResearchContext'

export default function ResearchDashboard() {
  const { member, today } = useResearch()
  const { workout, program } = member
  const finished = ['completed', 'partial'].includes(workout.status)
  const awaiting = workout.feedback.status === 'pending'
  const firstMetric = member.evidence.find((item) => item.recorded)
  const day = new Date(`${today}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'long', month: 'short', day: 'numeric' })
  const title = !member.hasPlan ? 'Your coach is preparing your first step' : member.restDay ? 'A day to recover' : finished ? 'Your work is recorded' : workout.status === 'active' ? 'Pick up where you left off' : program.sessionName
  return (
    <div className="rp-page rp-stack">
      <header>
        <p className="rp-eyebrow">{day}</p>
        <h1>Hi, {member.name.split(' ')[0]}.</h1>
        <p className="rp-subtitle">A little direction. Progress that matters to you.</p>
      </header>
      <section className="rp-hero rp-stack" aria-labelledby="next-step">
        <div className="rp-row"><span className="rp-pill">{finished ? 'Session saved' : member.restDay ? 'Rest day' : 'Your next action'}</span><span className="text-sm rp-muted">{member.hasPlan && !member.restDay ? `${program.duration} min` : 'Coach-led'}</span></div>
        <h2 id="next-step" className="!text-2xl">{title}</h2>
        {!member.hasPlan ? <><p className="rp-muted">Your setup is with Coach Ravi. Meet at the gym to agree on a starting point and baseline assessment before a plan is assigned.</p><Link className="rp-button" to="/experience/coach">Ask about my first session <ArrowRight size={17} /></Link></> :
          member.restDay ? <><p className="rp-muted">No workout is prescribed today. Your next gym session is {new Date(`${member.nextSession}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}. Keep to the recovery plan you agreed with your coach.</p><Link className="rp-button" to="/experience/coach">Check in with my coach</Link></> :
            finished ? <><p className="rp-muted">{workout.status === 'partial' ? 'You recorded a partial session. Unfinished work has not been marked complete.' : 'You recorded all prescribed sets.'} {awaiting ? 'Your feedback is waiting for Coach Ravi to review.' : 'Coach Ravi has reviewed your feedback.'}</p><Link className="rp-button" to="/experience/training">View my session summary <Check size={17} /></Link></> :
              <><p className="rp-muted text-sm">{workout.status === 'active' ? `${program.sessionName} · ` : ''}{program.phase} · Week {program.week} of {program.totalWeeks}</p><p>{program.why}</p><Link className="rp-button" to="/experience/training">{workout.status === 'active' ? 'Continue my session' : 'Open today\'s session'} <ArrowRight size={17} /></Link></>}
      </section>
      <section className="rp-card rp-stack" aria-labelledby="coach-attention">
        <div className="rp-row"><div className="flex gap-3 items-center"><span className="rounded-full bg-red-400/10 border border-red-300/30 text-red-200 w-11 h-11 flex items-center justify-center font-bold">CR</span><div><p className="rp-eyebrow !mb-0">Your assigned coach</p><h2 id="coach-attention">Ravi is in your corner</h2></div></div><MessageCircle size={20} className="rp-muted" /></div>
        <blockquote className="text-base leading-relaxed">"{member.coachReview.note}"</blockquote>
        <div className="rp-row"><p className="rp-muted text-xs">Coach note · {new Date(member.coachReview.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</p><Link className="rp-link text-sm" to="/experience/coach">Talk to Ravi <ArrowRight size={15} className="ml-1" /></Link></div>
        {member.reviewRequested && <p className="rp-notice"><Clock size={16} className="inline mr-2" />Your latest check-in is awaiting review. This note is not a response to that check-in.</p>}
      </section>
      <section className="rp-stack" aria-labelledby="your-direction">
        <div><p className="rp-eyebrow">Your direction</p><h2 id="your-direction">{member.goal}</h2><p className="rp-muted mt-2">{member.goalWhy}</p></div>
        <div className="rp-grid">
          <Link to="/experience/progress" className="rp-card">
            <p className="rp-muted text-sm">Training consistency</p>
            <p className="rp-stat mt-3">{member.completedSessions}<span className="rp-muted text-base font-normal"> / {member.plannedSessions} planned</span></p>
            <p className="rp-muted text-sm mt-2">{member.plannedSessions ? 'In your current four-week block. Partial sessions count as attendance, not completed prescriptions.' : 'Your first block starts after your coach assigns a plan.'}</p>
            <span className="rp-link text-sm mt-2">See my progress <ArrowRight size={15} className="ml-1" /></span>
          </Link>
          <Link to="/experience/evidence" className="rp-card">
            <p className="rp-muted text-sm">{member.hasBaseline ? 'Understand the evidence' : 'Your starting point'}</p>
            <h3 className="mt-3">{firstMetric ? firstMetric.interpretation : 'An assessment comes before comparison'}</h3>
            <span className="rp-link text-sm mt-3">{member.hasBaseline ? 'See what was measured' : 'What happens at assessment'} <ArrowRight size={15} className="ml-1" /></span>
          </Link>
        </div>
      </section>
      <p className="rp-muted text-xs">Fictional research experience · Changes stay in this browser. Coach responses are simulated only when a researcher takes action.</p>
    </div>
  )
}
