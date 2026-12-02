import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Users, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { demoCoach, demoPersonas } from '../data/demoPersonas'
import { useResearch } from '../research/ResearchContext'
import { SCENARIOS } from '../research/model'

export default function PrototypeHome() {
  const { startDemo } = useAuth()
  const { state, dispatch, storageError } = useResearch()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [launching, setLaunching] = useState(false)
  const [scenario, setScenario] = useState('today')

  const launch = (personaId, onboarding = false, resume = false) => {
    setError('')
    setLaunching(true)
    try {
      if (personaId !== 'coach' && !resume) dispatch({ type: 'RESET_MEMBER', memberId: personaId, scenario: onboarding ? 'new' : scenario })
      const needsSetup = personaId !== 'coach' && (resume ? !state.members[personaId].onboarding.completed : onboarding || scenario === 'new')
      startDemo(personaId, { onboarding: needsSetup })
      navigate(personaId === 'coach' ? '/coach' : needsSetup ? '/experience/setup' : '/experience')
    } catch (err) {
      setError(`Could not open this prototype: ${err.message}`)
      setLaunching(false)
    }
  }

  return (
    <main className="min-h-screen bg-tp-black text-tp-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-tp-border pb-6">
          <Link to="/" className="inline-flex items-center gap-2 font-bold text-lg">
            <Zap size={22} className="text-tp-red" /> Twitch Performance
          </Link>
          <div className="flex flex-wrap gap-4"><Link to="/research" className="text-sm text-tp-soft underline underline-offset-4 hover:text-white">Research controls</Link><Link to="/login" className="text-sm text-tp-soft underline underline-offset-4 hover:text-white">Original demo sign-in</Link></div>
        </header>

        <section className="py-9 sm:py-12 max-w-3xl">
          <p className="text-tp-red text-xs font-semibold uppercase tracking-widest">Interactive research prototype</p>
          <h1 className="text-3xl sm:text-4xl font-bold mt-3">Choose an experience to explore</h1>
          <p className="text-tp-soft text-sm sm:text-base leading-relaxed mt-4">
            Start with a fictional member or explore the coach portal. Use the app freely, on your phone or desktop.
          </p>
          <p className="text-tp-soft text-xs leading-relaxed mt-4 border-l-2 border-tp-border pl-3">
            Five distinct client journeys and one connected coach workspace. All profiles, plans, assessments, and messages
            are fictional and stay in this browser. No real coaching, payments, or services are involved. Use fictional information only.
          </p>
        </section>

        {(error || storageError) && <p role="alert" className="mb-5 flex items-center gap-2 rounded-lg border border-tp-danger/40 bg-tp-danger/10 p-4 text-sm text-tp-danger"><AlertCircle size={18} />{error || storageError}</p>}

        <section className="card p-5 mb-8" aria-labelledby="study-start">
          <h2 id="study-start" className="text-lg font-semibold">Choose a research starting point</h2>
          <label className="block text-sm mt-3">Starting situation for member experiences
            <select className="input mt-2" value={scenario} onChange={(event) => setScenario(event.target.value)}>{SCENARIOS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select>
          </label>
          <p className="text-tp-soft text-sm mt-3">"Start onboarding" always starts a new joiner. "Open member experience" resets that persona to the situation above. Resume preserves their work.</p>
        </section>

        <section aria-labelledby="client-experiences">
          <h2 id="client-experiences" className="text-lg font-semibold">Client experiences</h2>
          <p className="text-tp-soft text-sm mt-2">Start with setup, or jump into an existing member account.</p>
          <div className="grid sm:grid-cols-2 gap-4 mt-5">
            {demoPersonas.map((persona) => (
              <article key={persona.id} className="card p-5 flex flex-col">
                <p className="text-tp-soft text-xs">{persona.name} · {persona.age}</p>
                <h3 className="text-lg font-semibold mt-2">{persona.title}</h3>
                <p className="text-tp-soft text-sm leading-relaxed mt-2 flex-1">{persona.description}</p>
                <div className="flex flex-col gap-2 mt-6">
                  <button type="button" disabled={launching} onClick={() => launch(persona.id, true)} className="btn-primary min-h-12 text-sm inline-flex items-center justify-center gap-2" aria-label={`Start onboarding for ${persona.name}`}>
                    Start onboarding <ArrowRight size={16} />
                  </button>
                  <button type="button" disabled={launching} onClick={() => launch(persona.id)} className="btn-ghost min-h-12 text-sm" aria-label={`Open member experience for ${persona.name}`}>
                    Open member experience
                  </button>
                  <button type="button" disabled={launching} onClick={() => launch(persona.id, false, true)} className="min-h-11 text-sm text-tp-soft underline underline-offset-4" aria-label={`Resume ${persona.name}`}>Resume saved experience</button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="coach-experience" className="mt-9">
          <h2 id="coach-experience" className="text-lg font-semibold">Coach experience</h2>
          <article className="card p-5 mt-5 sm:flex items-center gap-6">
            <div className="flex-1">
              <p className="text-tp-soft text-xs">{demoCoach.name} · Twitch gym team</p>
              <h3 className="text-lg font-semibold mt-2">{demoCoach.title}</h3>
              <p className="text-tp-soft text-sm leading-relaxed mt-2">{demoCoach.description}</p>
            </div>
            <button type="button" disabled={launching} onClick={() => launch(demoCoach.id)} className="btn-primary min-h-12 mt-5 sm:mt-0 w-full sm:w-auto text-sm inline-flex items-center justify-center gap-2">
              <Users size={16} /> Open coach experience
            </button>
          </article>
        </section>
        <footer className="border-t border-tp-border mt-9 pt-5 text-tp-soft text-xs leading-relaxed">
          Use "Demo controls" inside the app to switch roles without losing changes, find neutral task prompts, or reset local data.
          This is a research launcher, not a proposed member-facing homepage. The original demo remains available through sign-in.
        </footer>
      </div>
    </main>
  )
}
