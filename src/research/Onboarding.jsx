import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight, Dumbbell, Heart, HelpCircle, Info, RotateCcw, Trophy } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'

const steps = ['Your goal', 'Starting point', 'Your week', 'Health context', 'Your view', 'Review']
const goalOptions = ['Build strength and feel fitter', 'Perform better in my sport', 'Stay strong and active for life', 'Return to a steady training routine', 'I would like help choosing a goal']
const goalLabels = ['Strength & fitness', 'Sport performance', 'Stay active for life', 'Return to training', 'Help me choose']
const goalIcons = [Dumbbell, Trophy, Heart, RotateCcw, HelpCircle]

export default function ResearchOnboarding() {
  const { member, dispatch } = useResearch()
  const { updateUser } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [detail, setDetail] = useState(null)
  const heading = useRef(null)
  const form = member.onboarding
  useEffect(() => { heading.current?.focus({ preventScroll: true }); heading.current?.closest('main')?.scrollTo(0, 0) }, [form.step])
  const set = (patch) => dispatch({ type: 'SET_ONBOARDING', memberId: member.id, patch })
  const next = () => {
    setError('')
    if (form.step === 0 && !form.goal.trim()) return setError('Choose a goal or ask your coach to help you choose.')
    if (form.step === 1 && !form.sport.trim()) return setError('Enter an activity, or use "Not sure yet".')
    if (form.step < 5) { set({ step: form.step + 1 }); return }
    try {
      dispatch({ type: 'COMPLETE_ONBOARDING', memberId: member.id })
      updateUser({ onboardingCompleted: true, sport: form.sport })
      navigate('/experience', { replace: true })
    } catch (failure) { setError(failure.message) }
  }
  return (
    <div className="rp-page rp-stack max-w-3xl rp-setup">
      <header className="rp-compact-heading"><div><p className="rp-eyebrow">Welcome, {member.name.split(' ')[0]} · 3-minute setup</p><h1 ref={heading} tabIndex={-1}>{steps[form.step]}</h1></div><button type="button" className="rp-icon-button" aria-label="Setup help and privacy" onClick={() => setDetail('help')}><Info size={20} /></button></header>
      <div><p className="text-sm rp-muted mb-3">Step {form.step + 1} of {steps.length} · Saved in this browser</p><div className="rp-progress" role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={6} aria-valuenow={form.step + 1}><div style={{ width: `${(form.step + 1) / 6 * 100}%` }} /></div></div>
      <section className="rp-card rp-stack" aria-labelledby="setup-question">
        {form.step === 0 && <><h2 id="setup-question">What matters to you?</h2><div className="rp-goal-choices">{goalOptions.map((goal, index) => { const Icon = goalIcons[index]; return <button key={goal} className="rp-step" aria-label={goal} aria-pressed={form.goal === goal} onClick={() => set({ goal })}><Icon size={24} /><span>{goalLabels[index]}</span></button> })}</div><button type="button" className="rp-menu-row text-left" onClick={() => setDetail('goal')}><div><small>Your starting goal · tap to edit</small><strong>{form.goal || 'Choose a goal'}</strong></div></button></>}
        {form.step === 1 && <><h2 id="setup-question">Where are you starting?</h2><label className="rp-field">Main activity or sport<input className="rp-input" value={form.sport} maxLength={100} onChange={(event) => set({ sport: event.target.value })} /></label><label className="rp-field">Training experience<select className="rp-input" value={form.experience} onChange={(event) => set({ experience: event.target.value })}>{['Less than 1 year', '1-3 years', '3-6 years', '6+ years', 'Not sure yet'].map((value) => <option key={value}>{value}</option>)}</select></label></>}
        {form.step === 2 && <><h2 id="setup-question">What fits into your week?</h2><label className="rp-field">Likely gym availability<select className="rp-input" value={form.schedule} onChange={(event) => set({ schedule: event.target.value })}>{['1-2 days a week', '2-3 days a week', '3-4 days a week', 'My week varies', 'I would like help planning'].map((value) => <option key={value}>{value}</option>)}</select></label><p className="rp-muted text-sm">Your availability—not your prescribed training schedule.</p></>}
        {form.step === 3 && <><h2 id="setup-question">What should your team account for?</h2><p className="rp-muted text-sm">Optional. You can discuss this privately at the gym.</p><label className="rp-field">Notes for Ravi (optional)<textarea className="rp-input min-h-32" maxLength={1000} value={form.healthNotes} onChange={(event) => set({ healthNotes: event.target.value })} placeholder="Fictional details only, or leave blank." /></label><p className="rp-muted text-xs">This is not medical clearance. Discuss injuries or new symptoms with an appropriate professional.</p></>}
        {form.step === 4 && <><h2 id="setup-question">Which view feels right?</h2><p className="rp-muted text-sm">Same evidence. Change anytime.</p><div className="rp-grid">{[['guided', 'Guided', 'Meaning & next action'], ['advanced', 'Advanced', 'Measurements & protocols']].map(([value, title, description]) => <button key={value} className="rp-step" aria-pressed={form.insightMode === value} onClick={() => set({ insightMode: value })}><span className="block font-bold mb-2">{title}</span><span className="rp-muted text-sm">{description}</span></button>)}</div></>}
        {form.step === 5 && <><h2 id="setup-question">Ready to meet your next step?</h2><dl className="rp-stack !gap-3"><div><dt className="rp-muted text-sm">Your goal</dt><dd>{form.goal}</dd></div><div><dt className="rp-muted text-sm">Your week</dt><dd>{form.schedule}</dd></div><div><dt className="rp-muted text-sm">Default detail</dt><dd className="capitalize">{form.insightMode}</dd></div></dl><div className="border-t border-slate-600 pt-4 rp-stack">
          <label className="flex items-start gap-3 min-h-12"><input type="checkbox" checked={form.coachingConsent} onChange={(event) => set({ coachingConsent: event.target.checked })} /><span>Allow my coach and physio to use setup, assessment and session data for my care. <strong>Required for this demo.</strong></span></label>
          <label className="flex items-start gap-3 min-h-12"><input type="checkbox" checked={form.researchConsent} onChange={(event) => set({ researchConsent: event.target.checked })} /><span>Optional demo choice: de-identified research use</span></label>
          <label className="flex items-start gap-3 min-h-12"><input type="checkbox" checked={form.photoCheckIns} onChange={(event) => set({ photoCheckIns: event.target.checked })} /><span>Optional visual check-ins · sample images only</span></label>
        </div><p className="rp-muted text-xs">No real research enrollment or data sharing. Next: meet Ravi, record a baseline, agree your plan.</p></>}
      </section>
      {error && <p role="alert" className="rp-error">{error}</p>}
      <div className="rp-row"><button type="button" className="rp-secondary" disabled={form.step === 0} onClick={() => { setError(''); set({ step: form.step - 1 }) }}><ChevronLeft size={17} /> Back</button><button type="button" className="rp-button" onClick={next}>{form.step === 5 ? <><Check size={17} /> Save my setup</> : <>Continue <ChevronRight size={17} /></>}</button></div>
      <DetailSheet open={detail !== null} onClose={() => setDetail(null)} title={detail === 'goal' ? 'Your goal' : 'Setup help & privacy'}>{detail === 'goal' ? <><label className="rp-field">Your goal<textarea className="rp-input min-h-32" value={form.goal} maxLength={500} onChange={(event) => set({ goal: event.target.value })} /></label><button type="button" className="rp-button" onClick={() => setDetail(null)}>Use this goal</button></> : <><p>Use fictional details in this prototype. Your starting answers are saved in this browser.</p><p>Ravi agrees your training plan; the physio evaluates movement and assessment findings. Availability and health notes do not automatically prescribe or clear you for exercise.</p><p>Optional research and image preferences start unchecked. These are demo choices, not actual research enrollment or data sharing.</p></>}</DetailSheet>
    </div>
  )
}
