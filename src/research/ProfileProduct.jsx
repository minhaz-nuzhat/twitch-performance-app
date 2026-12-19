import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Activity, ArrowRight, CalendarDays, Check, Compass, Dumbbell, Info, MessageCircle, Ruler, Settings } from 'lucide-react'
import { demoPersonas } from '../data/demoPersonas.js'
import { CLIENT_PROFILE_SECTIONS } from '../pages/ClientProfiling'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import { assessmentDate } from './assessmentJourney'
import { memberReports } from './memberReports'
import { clientJourneyState, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'
import { answeredQuestions, personalProfileSections, preferredProfileGoal, profileAnswerLabel, profileAnswers, profileDraftPatch, profilePath, profileReviewDate, profileSelection, profileUrl } from './clientProfile'
import { ProfileGoalArt, ProfileSectionIcon, profileSectionLabels } from './ProfileVisuals.jsx'
import './profileProduct.css'

const sections = personalProfileSections(CLIENT_PROFILE_SECTIONS)
const questions = sections.flatMap(section => section.questions)
const trainingFacts = [
  { label: 'Main activity', key: 'q01', section: 'sport', Icon: Activity },
  { label: 'Training context', key: 'q02b', section: 'sport', Icon: Compass },
  { label: 'Experience', key: 'q03', section: 'sport', Icon: Dumbbell },
  { label: 'Gym availability', key: 'q31', section: 'training', Icon: CalendarDays },
]

export default function ProfileProduct() {
  const { member } = useResearch()
  return member ? <MemberProfile key={member.id} member={member} /> : null
}

function MemberProfile({ member }) {
  const { dispatch, storageError, today } = useResearch()
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { view, section, invalid } = profileSelection(params, sections)
  const [about, setAbout] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const heading = useRef(null)
  const persona = demoPersonas.find(item => item.id === member.id)
  const answers = profileAnswers(member, persona)
  const answered = answeredQuestions(questions, answers)
  const reviewDate = profileReviewDate(member.onboarding.profileReviewedAt)
  const preferredGoal = preferredProfileGoal(member, answers)
  const report = memberReports(member, today)
  const returnState = clientJourneyState(location)
  const sectionIndex = sections.findIndex(item => item.id === section.id)
  const reviewState = member.onboarding.profileReviewedAt && !reviewDate ? 'Your review date could not be read. You can review your answers again.' : reviewDate ? `Last checked by you · ${assessmentDate(reviewDate)}` : 'Your answers are ready to check.'
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [view, section.id])
  function persist(next, changedKey, healthNotes, final = false) {
    setError('')
    try {
      const patch = profileDraftPatch(next, changedKey, healthNotes)
      patch.profileReviewedAt = final ? new Date().toISOString() : ''
      dispatch({ type: 'SET_ONBOARDING', memberId: member.id, patch })
      setStatus(final ? 'Your review is saved. No message has been sent to Ravi.' : 'Draft saved.')
      if (final) navigate(profilePath, { state: location.state })
    } catch (failure) { setError(failure.message) }
  }
  const displayAnswer = (key, value) => profileAnswerLabel(key, value)?.trim() || 'Not provided'
  return <div className="rp-page rp-stack pf-product">
    <ClientBackLink className="pf-back" />
    <header className="rp-compact-heading"><h1>My profile</h1><button type="button" className="rp-icon-button" aria-label="About your profile and privacy" onClick={() => setAbout(true)}><Info size={20} /></button></header>
    <nav className="pf-navigation" aria-label="Profile pages">{[['overview', 'Overview'], ['details', 'My details']].map(([id, label]) => <Link key={id} to={profileUrl(id, id === 'details' ? section.id : undefined)} state={location.state} aria-current={view === id ? 'page' : view === 'review' && id === 'details' ? 'location' : undefined}>{label}</Link>)}</nav>
    {invalid && <p className="rp-notice" role="status">That profile selection is unavailable. <Link className="rp-link" to={profilePath} state={location.state} replace>Reset profile view</Link></p>}
    {view === 'overview' && <>
      <section className="pf-identity" aria-label="Your identity"><span className="pf-avatar" aria-hidden="true">{member.initials}</span><div><h2>{member.name}</h2><p>{Number.isFinite(member.age) ? `${member.age} years · ` : ''}Training with Ravi</p></div></section>
      <section className="pf-goal rp-stack"><p className="pf-eyebrow">{member.hasPlan ? 'Your agreed training goal' : 'Your starting goal'}</p>
        <div className="pf-goal-heading"><h2>{member.goal}</h2><ProfileGoalArt memberId={member.id} /></div>
        <p>{member.goalWhy}</p>
        {!member.hasPlan && <p className="pf-caption">Agree your starting plan with Ravi before your first session.</p>}
        {preferredGoal && <div className="pf-preference"><h3>Goal you’d like to discuss</h3><p>{preferredGoal}</p><small>Saved preference · your training goal and plan are unchanged</small></div>}
        <Link className="rp-link" to={messagesPath} state={returnState}>Discuss my goal with Ravi<MessageCircle size={16} /></Link>
      </section>
      <section className="rp-stack pf-about">
        <h2>About your training</h2>
        <div className="pf-facts">{trainingFacts.map(({ label, key, section: targetSection, Icon }) => <Link className={`pf-fact pf-fact-${key}`} key={key} to={profileUrl('details', targetSection)} state={location.state}>
          <span className="pf-fact-top"><Icon size={22} aria-hidden="true" /><ArrowRight size={14} aria-hidden="true" /></span>
          <span className="pf-fact-label">{label}</span><strong>{displayAnswer(key, answers[key])}</strong>
        </Link>)}</div>
        <p className="pf-caption">Your availability, not your prescribed schedule.</p>
      </section>
      <section className="pf-details-summary rp-stack">
        <div className="rp-compact-heading"><h2>Your profile details</h2><span className="pf-caption">{answered} answers saved</span></div>
        <div className="pf-detail-tiles">{sections.map(item => <Link key={item.id} className={`pf-detail-tile pf-topic-${item.id}`} to={profileUrl('details', item.id)} state={location.state} aria-label={`${profileSectionLabels[item.id]}: edit ${item.label.toLowerCase()}`}>
          <ProfileSectionIcon section={item.id} /><span>{profileSectionLabels[item.id]}</span>
        </Link>)}</div>
        <p className="pf-caption">{reviewState} Optional questions may stay blank.</p>
        <Link className="rp-secondary" to={profileUrl('review', section.id)} state={location.state}>Review my details<ArrowRight size={17} /></Link>
      </section>
      <section className="pf-team" aria-label="Your team"><h2>Your team</h2>
        <Link className="pf-row" to="/experience/guidance" state={returnState}><span className="pf-team-avatar pf-team-coach" aria-hidden="true">R</span><span><strong>Coach Ravi</strong><small>Training, technique & feedback</small></span><ArrowRight size={17} /></Link>
        <Link className="pf-row" to="/experience/physio" state={returnState}><span className="pf-team-avatar pf-team-physio" aria-hidden="true">{report ? 'NR' : <Ruler size={20} />}</span><span><strong>{report ? 'Nisha Rao · Physio' : 'Movement support'}</strong><small>{report ? 'Your movement review, coordinated with Ravi' : 'Arrange a conversation through Ravi'}</small></span><ArrowRight size={17} /></Link>
      </section>
      <div className="pf-account-links"><Link className="rp-link" to="/experience/settings" state={returnState}><Settings size={16} />Settings & privacy</Link><Link className="rp-link" to="/experience/membership" state={returnState}>Membership<ArrowRight size={16} /></Link></div>
    </>}
    {view === 'details' && <>
      <div className="rp-compact-heading"><h2>Your details</h2><span className="pf-caption">{answered}/{questions.length} answered</span></div>
      <label className="rp-field">Profile section<select className="rp-input" value={section.id} onChange={event => navigate(profileUrl('details', event.target.value), { state: location.state })}>{sections.map((item, index) => <option key={item.id} value={item.id}>{index + 1}. {item.label}</option>)}</select></label>
      <section className={`rp-stack pf-editor pf-topic-${section.id}`} aria-labelledby="pf-section-heading"><div className="rp-compact-heading"><h2 id="pf-section-heading" ref={heading} tabIndex={-1}><ProfileSectionIcon section={section.id} />{section.label}</h2><span className="pf-caption">{sectionIndex + 1} of {sections.length}</span></div><p className="pf-caption">{section.description}</p><form className="pf-fields" onSubmit={event => { event.preventDefault(); navigate(profileUrl('review', section.id), { state: location.state }) }}>{section.questions.map(({ key, label, long, type }) => {
        const field = { id: `profile-${key}`, className: 'rp-input', value: profileAnswerLabel(key, answers[key]) ?? '', maxLength: 1000, onChange: event => persist({ ...answers, [key]: event.target.value }, key) }
        return <label className="rp-field" key={key} htmlFor={field.id}><span>{label}</span>{long ? <textarea {...field} rows={3} /> : <input {...field} type={type || 'text'} />}</label>
      })}{section.id === 'health' && <label className="rp-field">Additional health context for your team<textarea className="rp-input" rows={3} maxLength={1000} value={member.onboarding.healthNotes || ''} onChange={event => persist(answers, null, event.target.value)} /></label>}</form></section>
      <div className="pf-section-actions"><button className="rp-secondary" type="button" disabled={sectionIndex === 0} onClick={() => navigate(profileUrl('details', sections[sectionIndex - 1].id), { state: location.state })}>Previous section</button>{sectionIndex < sections.length - 1 ? <Link className="rp-button" to={profileUrl('details', sections[sectionIndex + 1].id)} state={location.state}>Next section<ArrowRight size={16} /></Link> : <Link className="rp-button" to={profileUrl('review', section.id)} state={location.state}>Review my details<ArrowRight size={16} /></Link>}</div>
      {sectionIndex < sections.length - 1 && <Link className="rp-link pf-review-link" to={profileUrl('review', section.id)} state={location.state}>Review all my details<ArrowRight size={16} /></Link>}
    </>}
    {view === 'review' && <>
      <header className="rp-stack pf-review-heading"><h2 ref={heading} tabIndex={-1}>Review your details</h2><p>{answered} of {questions.length} questions answered. Leave anything you would rather discuss in person blank.</p></header>
      <div className="pf-review-sections">{sections.map(item => <details key={item.id} open={item.id === section.id}><summary><span>{item.label}</span><small>{answeredQuestions(item.questions, answers)}/{item.questions.length}</small></summary><dl className="pf-review-facts">{item.questions.map(({ key, label }) => <div key={key}><dt>{label}</dt><dd>{displayAnswer(key, answers[key])}</dd></div>)}{item.id === 'health' && <div><dt>Additional health context</dt><dd>{member.onboarding.healthNotes?.trim() || 'Not provided'}</dd></div>}</dl><Link className="rp-link" to={profileUrl('details', item.id)} state={location.state}>Edit {item.label.toLowerCase()}<ArrowRight size={16} /></Link></details>)}</div>
      <p className="pf-caption">This records your own review—not coach approval or medical clearance. It does not send a message or change your plan.</p><button className="rp-button" type="button" onClick={() => persist(answers, null, undefined, true)}><Check size={17} />Save my review</button>
    </>}
    {(view === 'details' || status || storageError) && <p className={storageError ? 'rp-error pf-save-state' : 'pf-caption pf-save-state'} role={storageError ? 'alert' : 'status'}>{storageError ? 'Your profile changes are only in this tab and may be lost on refresh. See the storage warning.' : status || 'Changes save as a draft as you type. You can leave questions blank.'}</p>}
    {error && <p className="rp-error" role="alert">{error}</p>}
    <DetailSheet open={about} onClose={() => setAbout(false)} title="Your profile & privacy"><h3>Help your team understand you</h3><p>Your answers give context for conversations about your goal, availability and support. Updating a preferred goal does not change Ravi’s training prescription.</p><h3>Your choice</h3><p>Unknown or optional answers can stay blank. Discuss sensitive health context with your team at the gym. Saving your own review is not coach approval, medical clearance or a message to Ravi.</p><h3>Stored on this device</h3><p>This prototype keeps profile answers in this browser; no live profile-submission service is connected. Use fictional details only, not real sensitive information.</p><Link className="rp-secondary" to="/experience/settings?view=privacy" state={returnState}>Settings & privacy<ArrowRight size={17} /></Link></DetailSheet>
  </div>
}
