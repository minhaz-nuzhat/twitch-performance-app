import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useResearch } from './ResearchContext'

const steps = ['Your goal', 'Starting point', 'Your week', 'Health context', 'Your view', 'Review']
const goalOptions = ['Build strength and feel fitter', 'Perform better in my sport', 'Stay strong and active for life', 'Return to a steady training routine', 'I would like help choosing a goal']

export default function ResearchOnboarding() {
  const { member, dispatch } = useResearch()
  const { updateUser } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const form = member.onboarding
  const set = (patch) => dispatch({ type: 'SET_ONBOARDING', memberId: member.id, patch })
  const next = () => {
    setError('')
    if (form.step === 0 && !form.goal.trim()) return setError('Choose a goal or ask your coach to help you choose.')
    if (form.step === 1 && !form.sport.trim()) return setError('Enter an activity, or use "Not sure yet".')
    if (form.step < 5) { set({ step: form.step + 1 }); window.scrollTo(0, 0); return }
    try {
      dispatch({ type: 'COMPLETE_ONBOARDING', memberId: member.id })
      updateUser({ onboardingCompleted: true, sport: form.sport })
      navigate('/experience', { replace: true })
    } catch (failure) { setError(failure.message) }
  }
  return (
    <div className="rp-page rp-stack max-w-3xl">
      <header><p className="rp-eyebrow">Welcome, {member.name.split(' ')[0]} · Invited by Coach Ravi</p><h1>Make this feel like your training.</h1><p className="rp-subtitle">About 3 minutes. Your coach will discuss your choices with you at the gym. Use fictional details in this prototype.</p></header>
      <div><p className="text-sm rp-muted mb-3">Step {form.step + 1} of {steps.length} · {steps[form.step]} · Answers saved in this browser</p><div className="rp-progress" role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={6} aria-valuenow={form.step + 1}><div style={{ width: `${(form.step + 1) / 6 * 100}%` }} /></div></div>
      <section className="rp-card rp-stack" aria-labelledby="setup-question">
        {form.step === 0 && <><h2 id="setup-question">What would you like training to help with?</h2><p className="rp-muted">Your fictional profile has a starting goal. Keep it, choose another, or ask your coach for help.</p><label className="rp-field">Your goal<textarea className="rp-input min-h-24" value={form.goal} maxLength={500} onChange={(event) => set({ goal: event.target.value })} /></label><div className="rp-stack !gap-2">{goalOptions.map((goal) => <button key={goal} className="rp-step" aria-pressed={form.goal === goal} onClick={() => set({ goal })}>{goal}</button>)}</div></>}
        {form.step === 1 && <><h2 id="setup-question">Where are you starting?</h2><label className="rp-field">Main activity or sport<input className="rp-input" value={form.sport} maxLength={100} onChange={(event) => set({ sport: event.target.value })} /></label><label className="rp-field">Training experience<select className="rp-input" value={form.experience} onChange={(event) => set({ experience: event.target.value })}>{['Less than 1 year', '1-3 years', '3-6 years', '6+ years', 'Not sure yet'].map((value) => <option key={value}>{value}</option>)}</select></label><p className="rp-muted">There is no fitness test to pass before joining. These answers give your coach a place to start.</p></>}
        {form.step === 2 && <><h2 id="setup-question">What fits into your week?</h2><label className="rp-field">Likely gym availability<select className="rp-input" value={form.schedule} onChange={(event) => set({ schedule: event.target.value })}>{['1-2 days a week', '2-3 days a week', '3-4 days a week', 'My week varies', 'I would like help planning'].map((value) => <option key={value}>{value}</option>)}</select></label><p className="rp-muted">This is availability, not a prescription. Ravi will agree on sessions and recovery with you. If work or travel changes, message him rather than adding workouts yourself.</p></>}
        {form.step === 3 && <><h2 id="setup-question">Anything you want your coach to account for?</h2><p className="rp-muted">Optional. You can discuss this privately in person instead. This is not a diagnosis or medical clearance.</p><label className="rp-field">Notes for Ravi (optional)<textarea className="rp-input min-h-32" maxLength={1000} value={form.healthNotes} onChange={(event) => set({ healthNotes: event.target.value })} placeholder="Use a fictional note, or leave this blank." /></label><p className="rp-notice">If you have an injury or new symptoms, agree on appropriate professional advice before using a training plan.</p></>}
        {form.step === 4 && <><h2 id="setup-question">How much detail would you like first?</h2><p className="rp-muted">Both views use the same evidence. You can change this anytime.</p><div className="rp-grid">{[['guided', 'Guided', 'Meaning and coaching action first. For example: your latest test improved; keep the current practice.'], ['advanced', 'Advanced', 'Measurements, units, dates and protocols first. The coach interpretation is still included.']].map(([value, title, description]) => <button key={value} className="rp-step" aria-pressed={form.insightMode === value} onClick={() => set({ insightMode: value })}><span className="block font-bold mb-2">{title}</span><span className="rp-muted text-sm">{description}</span></button>)}</div></>}
        {form.step === 5 && <><h2 id="setup-question">Ready to meet your next step?</h2><dl className="rp-stack !gap-3"><div><dt className="rp-muted text-sm">Your goal</dt><dd>{form.goal}</dd></div><div><dt className="rp-muted text-sm">Your week</dt><dd>{form.schedule}</dd></div><div><dt className="rp-muted text-sm">Default detail</dt><dd className="capitalize">{form.insightMode}</dd></div></dl><div className="border-t border-slate-600 pt-4 rp-stack">
          <label className="flex items-start gap-3 min-h-12"><input type="checkbox" checked={form.coachingConsent} onChange={(event) => set({ coachingConsent: event.target.checked })} /><span>Allow my assigned coach to use my setup, assessment, and session information for coaching. <strong>Required for this demo.</strong></span></label>
          <label className="flex items-start gap-3 min-h-12"><input type="checkbox" checked={form.researchConsent} onChange={(event) => set({ researchConsent: event.target.checked })} /><span>Optional: allow de-identified results to inform research. This prototype records only your fictional choice, not real research consent.</span></label>
          <label className="flex items-start gap-3 min-h-12"><input type="checkbox" checked={form.photoCheckIns} onChange={(event) => set({ photoCheckIns: event.target.checked })} /><span>Optional: show visual milestone check-ins. Images stay in this browser; use sample images only.</span></label>
        </div><p className="rp-notice">Next: Ravi reviews your setup with you in person, records a baseline, and assigns your first plan. Until then, your home screen explains how to reach him.</p></>}
      </section>
      {error && <p role="alert" className="rp-error">{error}</p>}
      <div className="rp-row"><button type="button" className="rp-secondary" disabled={form.step === 0} onClick={() => { setError(''); set({ step: form.step - 1 }); window.scrollTo(0, 0) }}><ChevronLeft size={17} /> Back</button><button type="button" className="rp-button" onClick={next}>{form.step === 5 ? <><Check size={17} /> Save my setup</> : <>Continue <ChevronRight size={17} /></>}</button></div>
    </div>
  )
}
