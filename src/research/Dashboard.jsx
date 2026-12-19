import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Check, ChevronRight, Clock, Coffee, Dumbbell, MessageCircle, Radar, Ruler, ShieldCheck, Target, Utensils } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet, ProgressRing } from './Visuals'
import MethodInfo from './MethodInfo'
import { bodyMetrics, bodySummary, formatBodyValue } from './bodyMeasurements'
import { localDate } from './model'
import { MeasurementChange } from './MeasurementTile'
import { clientPerformancePath, messagesPath, workoutPath } from './navigation'
import './dashboard.css'
import { isTrainingScheduledToday, trainingAction } from './trainingProduct'
import { LeaderboardSpotlight } from './LeaderboardProduct.jsx'

export default function ResearchDashboard() {
  const { member, today } = useResearch()
  const [detail, setDetail] = useState(null)
  const { workout, program } = member
  const finished = ['completed', 'partial'].includes(workout.status)
  const active = workout.status === 'active'
  const awaiting = workout.feedback.status === 'pending'
  const reviewed = workout.feedback.status === 'reviewed'
  const pendingReview = member.reviewRequested || awaiting
  const scheduledToday = isTrainingScheduledToday(member, today)
  const trainingDay = scheduledToday || active || finished
  const session = finished && workout.snapshot ? workout.snapshot : program
  const currentExercise = session.exercises[active ? workout.currentExercise : 0] || session.exercises[0]
  const date = (value, options = { day: 'numeric', month: 'short' }) => new Date(value).toLocaleDateString('en-IN', options)
  const title = active ? session.sessionName : finished ? 'Your workout is saved' : !member.hasPlan ? 'Your first step, together' : member.restDay ? 'Make room for recovery' : !scheduledToday ? 'No workout scheduled' : session.sessionName
  const status = active ? 'In progress' : finished ? workout.status === 'partial' ? 'Partial session' : 'Session complete' : !member.hasPlan ? 'Plan not assigned' : member.restDay ? 'Rest day' : scheduledToday ? 'Today’s workout' : 'Your training plan'
  const plannedAction = trainingAction(member, today)
  const action = plannedAction?.label || (!member.hasPlan ? 'Ask about my first session' : member.restDay ? 'Check in with Ravi' : 'View training plan')
  const actionPath = plannedAction?.to || (!member.hasPlan || member.restDay ? messagesPath : '/experience/training/plan')
  const feedbackLabel = awaiting ? 'Feedback awaiting review' : reviewed ? 'Feedback reviewed by Ravi' : 'Feedback not shared'
  const HeroIcon = active ? Dumbbell : finished ? Check : !member.hasPlan ? MessageCircle : member.restDay ? Coffee : !scheduledToday ? CalendarDays : Dumbbell
  const notePreview = member.coachReview.note.split(/(?<=[.!?])\s/)[0]

  return (
    <div className="vt-today">
      <header className="vt-greeting">
        <div><p className="vt-kicker">{date(`${today}T12:00:00`, { weekday: 'short', day: 'numeric', month: 'short' })}</p><h1>Hi, {member.name.split(' ')[0]}.</h1></div>
      </header>

      <section className="vt-session" aria-labelledby="vt-next-step">
        <div className="vt-session-top"><span className="vt-status">{active && trainingDay ? <Clock size={14} /> : null}{status}</span><span>{trainingDay ? `${session.duration} min` : 'Coach-led'}</span></div>
        <div className="vt-session-body">
          <div className="vt-session-copy">
            <h2 id="vt-next-step">{title}</h2>
            {finished ? <p>{workout.status === 'partial' ? 'Unfinished work stays unfinished.' : 'All prescribed sets recorded.'}<br />{feedbackLabel}</p> :
              !member.hasPlan && !active ? <p>{member.hasBaseline ? 'Your baseline is ready. Meet Ravi to agree your first training plan.' : 'Meet Ravi to agree your starting point and baseline assessment.'}</p> :
              member.restDay && !active ? <p>Next session · {date(`${member.nextSession}T12:00:00`, { weekday: 'short', day: 'numeric', month: 'short' })}<br />Follow your agreed recovery plan.</p> :
              !scheduledToday && !active ? <p>Your program is available.<br />View your calendar to plan your next session.</p> :
                  <p>{session.phase}<br />Week {session.week} / {session.totalWeeks} · {session.exercises.length} exercises</p>}
          </div>
          <div className="vt-session-art">
            <HeroIcon size={48} strokeWidth={1.5} aria-hidden="true" />
            {trainingDay && !finished && <span>{active ? 'Now' : 'First up'}<strong>{currentExercise?.name}</strong></span>}
          </div>
        </div>
        <Link className="vt-primary" to={actionPath} state={{ returnTo: '/experience' }}>{action}<ArrowRight size={19} aria-hidden="true" /></Link>
        {trainingDay && !finished && <button type="button" className="vt-session-why" onClick={() => setDetail('session')}>Why this workout? <ChevronRight size={15} aria-hidden="true" /></button>}
      </section>

      <nav className="rp-quick-actions" aria-label="Quick access">
        <Link to={workoutPath}><Dumbbell size={21} /><span>Workout</span></Link>
        <Link to="/experience/nutrition"><Utensils size={21} /><span>Nutrition</span></Link>
        <Link to="/experience/assessment" state={{ returnTo: '/experience' }}><Ruler size={21} /><span>Assessment</span></Link>
        <Link to="/experience/guidance"><MessageCircle size={21} /><span>Guidance</span></Link>
      </nav>
      <section className="vt-direction" aria-labelledby="vt-goal">
        <div className="vt-goal">
          <p className="vt-kicker"><Target size={13} aria-hidden="true" /> Your direction</p>
          <h2 id="vt-goal">{member.goal}</h2>
          <button type="button" className="vt-text-button" onClick={() => setDetail('goal')}>Why this goal <ChevronRight size={16} aria-hidden="true" /></button>
        </div>
        <div>
        <Link className="vt-attendance" to="/experience/progress" aria-label={`${member.completedSessions} of ${member.plannedSessions} planned sessions attended. View progress.`}>
          <ProgressRing value={member.completedSessions} max={member.plannedSessions} size={86} label="Attendance" />
        </Link>
        <div className="vt-attendance-meta"><span>4-week block</span><MethodInfo id="attendance" /></div>
        </div>
      </section>
      <Link className="vt-numbers" to="/experience/evidence" state={{ returnTo: '/experience' }} aria-label="Your numbers: weight, BMI and all measurements">
        <span className="vt-numbers-heading"><strong>Your numbers</strong><ChevronRight size={17} aria-hidden="true" /></span>
        <span className="vt-numbers-grid">{bodyMetrics.filter(metric => ['weightKg', 'bmi'].includes(metric.id)).map(metric => {
          const { latest, previous } = bodySummary(member.bodyMeasurements, metric.id, localDate())
          return <span key={metric.id}><span>{metric.label} <strong>{latest ? formatBodyValue(latest.value) : '--'}</strong>{latest && <span className="rp-muted"> {metric.unit}</span>}</span><small>{latest ? <><time dateTime={latest.date}>{date(`${latest.date}T12:00:00`)}</time>{previous ? ` · vs ${date(`${previous.date}T12:00:00`)}` : ' · First record'}</> : 'Not recorded'}</small>{previous && <MeasurementChange current={latest?.value} previous={previous.value} goal={member.bodyGoals?.[metric.id]} unit={metric.unit} compact />}</span>
        })}</span>
      </Link>

      <div className="vt-performance">
        <Link className="vt-performance-link" to={clientPerformancePath} state={{ returnTo: '/experience' }}>
          <Radar size={25} aria-hidden="true" />
          <span><strong>Data & AI insights</strong><small>Your results, radar & reasoning</small></span>
          <ChevronRight size={17} aria-hidden="true" />
        </Link>
        <MethodInfo id="scores" title="How data and AI insights are determined" />
      </div>

      <LeaderboardSpotlight member={member} />
      <section className="vt-care" aria-labelledby="vt-care-heading">
        <div className="vt-care-heading"><h2 id="vt-care-heading">Your care team</h2>{pendingReview && <span className="vt-pending"><Clock size={13} aria-hidden="true" /> Check-in pending</span>}</div>
        <div className="vt-care-people">
          <Link to={messagesPath} state={{ returnTo: '/experience' }}><span className="vt-person-icon"><MessageCircle size={19} aria-hidden="true" /></span><span><strong>Coach Ravi</strong><small>{pendingReview ? 'Check-in awaiting review' : 'Message your coach'}</small></span><ChevronRight size={16} aria-hidden="true" /></Link>
          <Link to="/experience/physio" state={{ returnTo: '/experience' }}><span className="vt-person-icon vt-physio"><ShieldCheck size={19} aria-hidden="true" /></span><span><strong>Physio</strong><small>Movement assessment</small></span><ChevronRight size={16} aria-hidden="true" /></Link>
        </div>
        <button type="button" className="vt-note" onClick={() => setDetail('coach')} aria-label="Read Ravi’s full coach note">
          <span><strong>Ravi’s note · {date(member.coachReview.at)}</strong><span className="vt-note-preview">{notePreview}</span></span><ChevronRight size={18} aria-hidden="true" />
        </button>
      </section>
      <Link className="vt-guidance-link" to="/experience/guidance">Coach guidance & reasoning <ChevronRight size={16} aria-hidden="true" /></Link>

      <DetailSheet open={detail !== null} onClose={() => setDetail(null)} title={detail === 'coach' ? 'Ravi’s coach note' : detail === 'session' ? 'Why this workout?' : 'Your direction'}>
        {detail === 'coach' ? <div className="vt-sheet-content">
          <p className="vt-kicker">Coach Ravi · {date(member.coachReview.at)}</p>
          <blockquote>{member.coachReview.note}</blockquote>
          {pendingReview && <p className="rp-notice">Your latest check-in is awaiting review. This note is not a response to that check-in.</p>}
          {finished && <p>{feedbackLabel}.</p>}
          <Link className="vt-primary" to={messagesPath} state={{ returnTo: '/experience' }} onClick={() => setDetail(null)}>Talk to Ravi <ArrowRight size={18} /></Link>
        </div> : detail === 'session' ? <div className="vt-sheet-content"><h3>{session.sessionName}</h3><p>{session.why}</p><h3>Coach instructions</h3><p>{session.coachNote}</p><Link className="vt-primary" to="/experience/training/plan" onClick={() => setDetail(null)}>Explore your training plan <ArrowRight size={18} /></Link></div> : <div className="vt-sheet-content">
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
