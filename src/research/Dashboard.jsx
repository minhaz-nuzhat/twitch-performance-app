import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ChevronRight, Clock, Coffee, Dumbbell, MessageCircle, ShieldCheck, Target } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet, ProgressRing } from './Visuals'
import './dashboard.css'

export default function ResearchDashboard() {
  const { member, today } = useResearch()
  const [detail, setDetail] = useState(null)
  const { workout, program } = member
  const finished = ['completed', 'partial'].includes(workout.status)
  const active = workout.status === 'active'
  const awaiting = workout.feedback.status === 'pending'
  const reviewed = workout.feedback.status === 'reviewed'
  const pendingReview = member.reviewRequested || awaiting
  const trainingDay = member.hasPlan && !member.restDay
  const session = finished && workout.snapshot ? workout.snapshot : program
  const currentExercise = session.exercises[active ? workout.currentExercise : 0] || session.exercises[0]
  const date = (value, options = { day: 'numeric', month: 'short' }) => new Date(value).toLocaleDateString('en-IN', options)
  const title = !member.hasPlan ? 'Your first step, together' : member.restDay ? 'Make room for recovery' : finished ? 'Your session is saved' : session.sessionName
  const status = !member.hasPlan ? 'Plan not assigned' : member.restDay ? 'Rest day' : finished ? workout.status === 'partial' ? 'Partial session' : 'Session complete' : active ? 'In progress' : 'Today’s session'
  const action = !member.hasPlan ? 'Ask about my first session' : member.restDay ? 'Check in with Ravi' : finished ? 'View session summary' : active ? 'Continue session' : 'Open today’s session'
  const feedbackLabel = awaiting ? 'Feedback awaiting review' : reviewed ? 'Feedback reviewed by Ravi' : 'Feedback not shared'
  const HeroIcon = !member.hasPlan ? MessageCircle : member.restDay ? Coffee : finished ? Check : Dumbbell
  const notePreview = member.coachReview.note.split(/(?<=[.!?])\s/)[0]

  return (
    <div className="vt-today">
      <header className="vt-greeting">
        <div><p className="vt-kicker">{date(`${today}T12:00:00`, { weekday: 'short', day: 'numeric', month: 'short' })}</p><h1>Hi, {member.name.split(' ')[0]}.</h1></div>
        <span className="vt-avatar" aria-hidden="true">{member.initials}</span>
      </header>

      <section className="vt-session" aria-labelledby="vt-next-step">
        <div className="vt-session-top"><span className="vt-status">{active && trainingDay ? <Clock size={14} /> : null}{status}</span><span>{trainingDay ? `${session.duration} min` : 'Coach-led'}</span></div>
        <div className="vt-session-body">
          <div className="vt-session-copy">
            <h2 id="vt-next-step">{title}</h2>
            {!member.hasPlan ? <p>{member.hasBaseline ? 'Your baseline is ready. Meet Ravi to agree your first training plan.' : 'Meet Ravi to agree your starting point and baseline assessment.'}</p> :
              member.restDay ? <p>Next session · {date(`${member.nextSession}T12:00:00`, { weekday: 'short', day: 'numeric', month: 'short' })}<br />Follow your agreed recovery plan.</p> :
                finished ? <p>{workout.status === 'partial' ? 'Unfinished work stays unfinished.' : 'All prescribed sets recorded.'}<br />{feedbackLabel}</p> :
                  <p>{session.phase}<br />Week {session.week} / {session.totalWeeks} · {session.exercises.length} exercises</p>}
          </div>
          <div className="vt-session-art">
            <HeroIcon size={48} strokeWidth={1.5} aria-hidden="true" />
            {trainingDay && !finished && <span>{active ? 'Now' : 'First up'}<strong>{currentExercise?.name}</strong></span>}
          </div>
        </div>
        <Link className="vt-primary" to={trainingDay ? '/experience/training' : '/experience/coach'}>{action}<ArrowRight size={19} aria-hidden="true" /></Link>
      </section>

      <section className="vt-direction" aria-labelledby="vt-goal">
        <div className="vt-goal">
          <p className="vt-kicker"><Target size={13} aria-hidden="true" /> Your direction</p>
          <h2 id="vt-goal">{member.goal}</h2>
          <button type="button" className="vt-text-button" onClick={() => setDetail('goal')}>Why this goal <ChevronRight size={16} aria-hidden="true" /></button>
        </div>
        <Link className="vt-attendance" to="/experience/progress" aria-label={`${member.completedSessions} of ${member.plannedSessions} planned sessions attended. View progress.`}>
          <ProgressRing value={member.completedSessions} max={member.plannedSessions} size={86} label="Attendance" />
          <span>4-week block <ChevronRight size={13} aria-hidden="true" /></span>
        </Link>
      </section>

      <section className="vt-care" aria-labelledby="vt-care-heading">
        <div className="vt-care-heading"><h2 id="vt-care-heading">Your care team</h2>{pendingReview && <span className="vt-pending"><Clock size={13} aria-hidden="true" /> Check-in pending</span>}</div>
        <div className="vt-care-people">
          <Link to="/experience/coach"><span className="vt-person-icon"><MessageCircle size={19} aria-hidden="true" /></span><span><strong>Coach Ravi</strong><small>{pendingReview ? 'Check-in awaiting review' : 'Message your coach'}</small></span><ChevronRight size={16} aria-hidden="true" /></Link>
          <Link to="/experience/assessment"><span className="vt-person-icon vt-physio"><ShieldCheck size={19} aria-hidden="true" /></span><span><strong>Physio</strong><small>Movement & ROM</small></span><ChevronRight size={16} aria-hidden="true" /></Link>
        </div>
        <button type="button" className="vt-note" onClick={() => setDetail('coach')} aria-label="Read Ravi’s full coach note">
          <span><strong>Ravi’s note · {date(member.coachReview.at)}</strong><span className="vt-note-preview">{notePreview}</span></span><ChevronRight size={18} aria-hidden="true" />
        </button>
      </section>

      <nav className="vt-records" aria-label="Assessments and personal metrics">
        <Link to="/experience/assessment">Full assessment<ArrowRight size={16} aria-hidden="true" /></Link>
        <Link to="/experience/evidence">My measurements<ArrowRight size={16} aria-hidden="true" /></Link>
      </nav>

      <DetailSheet open={detail !== null} onClose={() => setDetail(null)} title={detail === 'coach' ? 'Ravi’s coach note' : 'Your direction'}>
        {detail === 'coach' ? <div className="vt-sheet-content">
          <p className="vt-kicker">Coach Ravi · {date(member.coachReview.at)}</p>
          <blockquote>{member.coachReview.note}</blockquote>
          {pendingReview && <p className="rp-notice">Your latest check-in is awaiting review. This note is not a response to that check-in.</p>}
          {finished && <p>{feedbackLabel}.</p>}
          <Link className="vt-primary" to="/experience/coach" onClick={() => setDetail(null)}>Talk to Ravi <ArrowRight size={18} /></Link>
        </div> : <div className="vt-sheet-content">
          <h3>{member.goal}</h3>
          <p>{member.goalWhy}</p>
          <h3>Current milestone</h3><p>{member.milestone}</p>
          {member.hasPlan && <><h3>How your session helps</h3><p>{program.why}</p></>}
          <h3>What attendance means</h3>
          <p>{member.plannedSessions ? `${member.completedSessions} of ${member.plannedSessions} planned sessions in your current four-week block. Partial sessions count as attendance, not completed prescriptions.` : 'Your first block starts after your coach assigns a plan.'}</p>
          <Link className="vt-primary" to="/experience/progress" onClick={() => setDetail(null)}>See my progress <ArrowRight size={18} /></Link>
        </div>}
      </DetailSheet>
    </div>
  )
}
