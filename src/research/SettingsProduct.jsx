import { useId, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Bell, BookOpen, Check, ChevronRight, ClipboardList, CreditCard, FlaskConical, Image, Info, LogOut, Mail, MessageCircle, Moon, Shield, Smartphone, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import { notificationPreferences, settingsAccountEmail, settingsOrigin, settingsPath, settingsSelection, settingsUrl, settingsViews } from './clientSettings'
import './settingsProduct.css'

function SettingSwitch({ label, description, checked, onChange }) {
  const descriptionId = useId()
  return <label className="st-setting">
    <span><strong>{label}</strong><small id={descriptionId}>{description}</small></span>
    <span className="st-switch"><input type="checkbox" role="switch" aria-label={label} aria-describedby={descriptionId} checked={checked} onChange={event => onChange(event.target.checked)} /><span className="st-switch-track" aria-hidden="true" /></span>
  </label>
}

const viewIcons = { experience: BookOpen, privacy: Shield, account: UserRound }

export default function SettingsProduct() {
  const { member } = useResearch()
  return member ? <MemberSettings key={member.id} member={member} /> : null
}

function MemberSettings({ member }) {
  const { dispatch, storageError } = useResearch()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const { view, invalid } = settingsSelection(params.get('view'))
  const origin = settingsOrigin(location.state?.returnTo)
  const [sheet, setSheet] = useState(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const returnState = { returnTo: `${location.pathname}${location.search}`, returnState: location.state }
  const email = settingsAccountEmail(member, user)
  function preference(patch) {
    setError('')
    try {
      dispatch({ type: 'SET_PREFERENCES', memberId: member.id, patch })
      setStatus('Preference saved on this browser.')
    } catch (failure) { setError(failure.message) }
  }
  function signOut() {
    setError('')
    try {
      logout()
      navigate('/', { replace: true })
    } catch (failure) {
      setSheet(null)
      setError(`Could not finish signing out. ${failure.message}`)
    }
  }
  const toggle = (key, label, description) => <SettingSwitch key={key} label={label} description={description} checked={member.preferences[key] === true} onChange={value => preference({ [key]: value })} />
  return <div className="rp-page rp-stack st-product">
    <Link className="rp-link st-back" to={origin.path} state={{ ...location.state?.returnState, restoreScroll: true }}><ArrowLeft size={16} />Back to {origin.label}</Link>
    <header className="rp-compact-heading"><h1>Settings & privacy</h1><button type="button" className="rp-icon-button" aria-label="About settings and storage" onClick={() => setSheet('about')}><Info size={20} /></button></header>
    <nav className="st-navigation" aria-label="Settings pages">{settingsViews.map(item => {
      const Icon = viewIcons[item.id]
      return <Link key={item.id} to={settingsUrl(item.id)} state={location.state} aria-current={view === item.id ? 'page' : undefined}><Icon size={18} aria-hidden="true" />{item.label}</Link>
    })}</nav>
    {invalid && <p className="rp-notice" role="status">That settings view is unavailable. <Link className="rp-link" to={settingsPath} state={location.state} replace>Reset settings view</Link></p>}
    {view === 'experience' && <>
      <section className="st-section" aria-labelledby="st-detail-heading">
        <div className="st-section-heading"><span className="st-icon st-lilac"><BookOpen size={22} aria-hidden="true" /></span><div><h2 id="st-detail-heading">How much detail feels right?</h2><p>Choose how a measurement opens. Both views keep all the evidence.</p></div></div>
        <div className="st-mode-options" role="group" aria-label="Default measurement view">{[
          { id: 'guided', label: 'Guided', detail: 'Your result first', Icon: ClipboardList },
          { id: 'advanced', label: 'Advanced', detail: 'The method first', Icon: FlaskConical },
        ].map(({ id, label, detail, Icon }) => <button key={id} type="button" className="st-mode" aria-pressed={member.preferences.insightMode === id} onClick={() => preference({ insightMode: id })}>
          <span className="st-mode-top"><Icon size={28} aria-hidden="true" /><span className="st-mode-selected" aria-hidden="true">{member.preferences.insightMode === id && <Check size={14} />}</span></span><strong>{label}</strong><span>{detail}</span>
        </button>)}</div>
        <Link className="rp-link st-inline-link" to="/experience/evidence" state={returnState}>Explore my measurements<ArrowRight size={16} /></Link>
      </section>
      <section className="st-section" aria-labelledby="st-progress-heading">
        <div className="st-section-heading"><span className="st-icon st-mint"><Image size={22} aria-hidden="true" /></span><div><h2 id="st-progress-heading">Make progress personal</h2><p>Optional ways to see your journey.</p></div></div>
        <div className="st-setting-group">
          {toggle('photoCheckIns', 'Photo check-ins', 'View and add images in Progress. Turning this off hides saved images there; it does not delete them.')}
          {toggle('showAthleteAge', 'Athletic-age section', 'Show the section in Data & AI insights. No athletic-age estimate is recorded.')}
        </div>
        <Link className="rp-link st-inline-link" to="/experience/progress/photos" state={returnState}>Open photo check-ins<ArrowRight size={16} /></Link>
      </section>
      <section className="st-section" aria-labelledby="st-notifications-heading">
        <div className="st-section-heading"><span className="st-icon st-amber"><Bell size={22} aria-hidden="true" /></span><div><h2 id="st-notifications-heading">Notifications & updates</h2><p>Choose what you would like to hear about.</p></div></div>
        <p className="st-service-note"><Info size={16} aria-hidden="true" /><span>Preference only · delivery is not connected. No notifications, reminders or emails are sent.</span></p>
        <div className="st-setting-group">{notificationPreferences.map(({ key, label, description }) => toggle(key, label, description))}</div>
      </section>
      <div className="st-appearance"><Moon size={20} aria-hidden="true" /><span>Appearance</span><strong>Dark</strong></div>
    </>}
    {view === 'privacy' && <>
      <section className="st-storage-card" aria-labelledby="st-storage-heading">
        <span className="st-device" aria-hidden="true"><Smartphone size={32} /></span><h2 id="st-storage-heading">Your records, on this browser</h2>
        <div className="st-data-types" aria-label="Records stored here"><span><ClipboardList size={17} aria-hidden="true" />Intake</span><span><BookOpen size={17} aria-hidden="true" />Training</span><span><Image size={17} aria-hidden="true" />Images</span><span><MessageCircle size={17} aria-hidden="true" />Messages</span></div>
        <p>Records and preferences stay here after sign-out. Someone using the same browser may be able to access them. Use fictional information only.</p>
        <button className="rp-link" type="button" onClick={() => setSheet('storage')}>What is stored here?<ArrowRight size={16} /></button>
      </section>
      <section className="st-section" aria-labelledby="st-research-heading">
        <div className="st-section-heading"><span className="st-icon st-lilac"><FlaskConical size={22} aria-hidden="true" /></span><div><h2 id="st-research-heading">Research choices</h2><p>Separate from your coaching and training plan.</p></div></div>
        {toggle('researchConsent', 'Research participation preference', 'This records a preference, not consent or enrollment. No data is sent for research.')}
        <button className="rp-link st-inline-link" type="button" onClick={() => setSheet('research')}>About this choice<ArrowRight size={16} /></button>
      </section>
      <button className="st-action-row" type="button" onClick={() => setSheet('data')}><span className="st-icon st-blue"><Shield size={22} aria-hidden="true" /></span><span><strong>Data export & deletion</strong><small>Services not connected</small></span><ChevronRight size={18} aria-hidden="true" /></button>
    </>}
    {view === 'account' && <>
      <section className="st-account-card" aria-label="Your account"><span className="st-avatar" aria-hidden="true">{member.initials}</span><div><h2>{member.name}</h2><p>Training with Coach Ravi</p></div></section>
      <div className="st-email"><Mail size={18} aria-hidden="true" /><div><span>Email</span><p>{email || 'No email recorded for this member.'}</p></div></div>
      <Link className="st-action-row" to="/experience/profile?view=details" state={returnState}><span className="st-icon st-lilac"><UserRound size={22} aria-hidden="true" /></span><span><strong>My profile details</strong><small>Goals, availability & coaching preferences</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
      <Link className="st-action-row" to="/experience/membership" state={returnState}><span className="st-icon st-amber"><CreditCard size={22} aria-hidden="true" /></span><span><strong>Membership & billing</strong><small>View available membership information</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
      <div className="st-sign-out"><button type="button" className="rp-secondary" onClick={() => setSheet('signout')}><LogOut size={18} aria-hidden="true" />Sign out</button><p>Ends your session, not your saved records.</p></div>
    </>}
    {(status || storageError) && <p role={storageError ? 'alert' : 'status'} className={storageError ? 'rp-error' : 'st-save-state'}>{storageError ? 'Your changes are only in this tab and may be lost on refresh. They have not been saved to browser storage.' : status}</p>}
    {error && <p className="rp-error" role="alert">{error}</p>}
    <DetailSheet open={sheet === 'about'} onClose={() => setSheet(null)} title="Settings & storage"><h3>Your view, your choice</h3><p>Guided opens a measurement at its result; Advanced opens its method when no specific detail view was requested. Explicit links and saved selections take priority. Both keep every detail available.</p><h3>Display preferences</h3><p>Photo check-ins and the optional athletic-age section change what is shown, not the underlying records. Athletic age has not been assessed.</p><h3>Choices that are not live services</h3><p>Notifications, reminders, email updates and research preferences are saved only in this browser. No delivery, research enrollment, billing or data-request service is connected. Appearance is fixed to dark.</p></DetailSheet>
    <DetailSheet open={sheet === 'storage'} onClose={() => setSheet(null)} title="What stays on this browser"><p>This prototype stores intake answers, training and assessment records, preferences, saved images, conversations and unsent message drafts locally.</p><p>Sign-out does not erase those records. This is not a private device vault or a guarantee of anonymisation or legal compliance. Use fictional information, not real health details or personal images.</p><p>Browser data can be lost when storage is cleared or unavailable. No cloud backup or cross-device sync is connected.</p></DetailSheet>
    <DetailSheet open={sheet === 'research'} onClose={() => setSheet(null)} title="Your research preference"><p>This choice does not enroll you in a study, authorize sharing or change your coaching consent, workout or plan. No research data is transmitted.</p><p>A real research service would need its own study information and informed consent process. You can change this stored preference at any time.</p></DetailSheet>
    <DetailSheet open={sheet === 'data'} onClose={() => setSheet(null)} title="Data export & deletion"><p>No export or account-deletion service is connected. Opening this information has not submitted a request or deleted anything.</p><p>Sign-out only removes the local session. Clearing this site’s browser storage can remove records for every persona on this browser, including images and unsent drafts; there is no recovery service here.</p><button className="rp-secondary" type="button" onClick={() => setSheet(null)}>Back to privacy</button></DetailSheet>
    <DetailSheet open={sheet === 'signout'} onClose={() => setSheet(null)} title={`Sign out, ${member.name.split(' ')[0]}?`}><p>Your session will end. Saved training, profile answers, images and unsent messages will remain on this browser.</p>{storageError && <p className="rp-error" role="alert">Some changes are only in this tab and may be lost when you leave.</p>}<div className="st-signout-actions"><button type="button" className="rp-secondary" onClick={() => setSheet(null)}>Stay signed in</button><button type="button" className="rp-button" onClick={signOut}>Sign out</button></div></DetailSheet>
  </div>
}
