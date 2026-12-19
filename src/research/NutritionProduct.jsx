import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Download, Droplets, Info, MessageCircle, Utensils } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { DetailSheet } from './Visuals'
import NutritionPlan from '../pages/NutritionPlan'
import { mealChoice, memberNutrition, nutritionSelection } from './nutritionJourney'
import { clientJourneyState, messagesPath } from './navigation'
import ClientBackLink from './ClientBackLink'
import './nutrition.css'
import './nutritionProduct.css'

const topics = [
  ['timing', 'Eating around training'], ['hydration', 'Hydration'],
  ['targets', 'Portions & targets'], ['support', 'Preferences & specialist support'],
]

function CoachLink({ children = 'Message Ravi', className = 'rp-link' }) {
  const location = useLocation()
  return <Link className={className} to={messagesPath} state={clientJourneyState(location)}>{children}</Link>
}

export default function NutritionProduct() {
  const { member } = useResearch()
  return member ? <MemberNutrition key={member.id} member={member} /> : null
}

function MemberNutrition({ member }) {
  const location = useLocation()
  const nutrition = memberNutrition(member)
  const [params, setParams] = useSearchParams()
  const selection = nutritionSelection(params, nutrition.meals.length)
  const { view, meal: mealIndex, food, topic } = selection
  const [about, setAbout] = useState(null)
  const meal = nutrition.meals[mealIndex]
  const items = mealChoice(meal, food)
  const focusMeal = Math.min(nutrition.focusMeal || 0, Math.max(0, nutrition.meals.length - 1))
  function choose(patch) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) next.set(key, String(value))
    setParams(next, { state: location.state })
  }
  const viewPath = (id, patch = {}) => { const next = new URLSearchParams(params); next.set('view', id); for (const [key, value] of Object.entries(patch)) next.set(key, String(value)); return `/experience/nutrition?${next}` }
  const referenceSelection = patch => {
    const keys = { week: 'refWeek', day: 'refDay', meal: 'refMeal', guidance: 'refTopic' }
    choose(Object.fromEntries(Object.entries(patch).map(([key, value]) => [keys[key], value])))
  }
  return <div className="rp-page rp-stack rp-nutrition np-product">
    <ClientBackLink optional />
    <header className="np-header"><div><h1>Nutrition</h1><p>{member.name.split(' ')[0]} · Coach Ravi</p></div><button className="rp-icon-button" type="button" aria-label="About your nutrition service" onClick={() => setAbout('service')}><Info size={20} /></button></header>
    <nav className="np-product-nav" aria-label="Nutrition pages">{[['overview', 'Overview'], ['meals', 'Meals'], ['guidance', 'Guidance']].map(([id, label]) => <Link key={id} to={viewPath(id)} state={location.state} aria-current={view === id ? 'page' : view === 'reference' && id === 'guidance' ? 'location' : undefined}>{label}</Link>)}</nav>
    {selection.invalid && <p className="rp-notice" role="status">That Nutrition selection is unavailable. <button className="rp-link" type="button" onClick={() => setParams({}, { state: location.state })}>Reset Nutrition view</button></p>}
    <div id="nutrition-view" className="rp-stack">
      {view === 'overview' && <>
        <section className="np-focus rp-stack" aria-labelledby="nutrition-focus"><div className="rp-compact-heading"><p className="np-eyebrow">Your nutrition focus</p><button className="rp-icon-button" type="button" aria-label="Why this nutrition focus?" onClick={() => setAbout('focus')}><Info size={18} /></button></div><h2 id="nutrition-focus">{nutrition.title}</h2><p>{nutrition.focus}</p><Link className="rp-button" to={viewPath('meals', { meal: focusMeal })} state={location.state}>Find a meal that fits<ArrowRight size={17} aria-hidden="true" /></Link></section>
        <section className="np-coach rp-stack" aria-label="Ravi's nutrition guidance"><header><span aria-hidden="true">R</span><div><p className="np-eyebrow">Your training coach</p><h2>A note from Ravi</h2></div><CoachLink><MessageCircle size={19} /><span className="sr-only">Message Ravi about nutrition</span></CoachLink></header><p>{nutrition.note}</p><CoachLink>Discuss what works for me<ArrowRight size={16} aria-hidden="true" /></CoachLink></section>
        <section className="np-next-links" aria-label="Nutrition support"><Link to={viewPath('guidance')} state={location.state}><Droplets size={18} /><span><strong>Make it work day to day</strong><small>Timing, hydration and portions</small></span><ArrowRight size={17} /></Link><Link to={viewPath('reference')} state={location.state}><BookOpen size={18} /><span><strong>Plan library</strong><small>Explore the 12-week cricket fueling reference</small></span><ArrowRight size={17} /></Link></section>
      </>}
      {view === 'meals' && <section className="nutrition-print-area np-meal-workspace rp-stack">
        <div className="np-print-heading"><h2>{member.name} · Meal ideas</h2><p>{member.goal}</p><p>{nutrition.note}</p></div>
        <div className="rp-stack np-screen-meal">
          <div className="rp-compact-heading"><div><h2>Meals that fit your routine</h2><p className="rp-muted text-xs">Choose a meal to explore, not a food log.</p></div><button className="rp-icon-button" type="button" aria-label="Print meal ideas or save as PDF" onClick={() => window.print()}><Download size={19} /></button></div>
          <div className="np-meal-selectors"><label className="rp-field">Meal<select className="rp-input" value={mealIndex} disabled={!nutrition.meals.length} onChange={event => choose({ meal: event.target.value })}>{nutrition.meals.map((entry, index) => <option key={`${entry.name}-${index}`} value={index}>{entry.name}</option>)}</select></label><label className="rp-field">Browse choices<select className="rp-input" value={food} onChange={event => choose({ food: event.target.value })}><option value="all">All choices</option><option value="vegetarian">Vegetarian</option></select></label></div>
          {meal ? <article className="np-meal-card rp-stack"><p className="np-eyebrow">{meal.time}</p><h3>{meal.name}</h3>{items ? <p className="np-meal-food">{items}</p> : <p className="rp-notice">A vegetarian alternative has not been added for this meal. Ask Ravi to help find a suitable choice.</p>}<div className="np-meal-why"><h4>Why this fits</h4><p>{meal.why}</p></div><CoachLink>Ask about this meal<ArrowRight size={16} aria-hidden="true" /></CoachLink></article> : <section className="rp-card rp-stack"><h3>Your meal choices start with a conversation</h3><p>No meals have been added yet. Tell Ravi what your day, food preferences and access to meals look like.</p><CoachLink className="rp-button">Discuss my meals</CoachLink></section>}
          <Link className="rp-link np-portions-link" to={viewPath('guidance', { topic: 'targets' })} state={location.state}>What about portions and targets?<ArrowRight size={16} /></Link>
        </div>
        <div className="np-print-meals">{nutrition.meals.map((entry, index) => <article key={index}><h3>{entry.name} · {entry.time}</h3><p>{mealChoice(entry, food) || 'Vegetarian alternative not added. Discuss a suitable choice with Ravi.'}</p><p>{entry.why}</p></article>)}<p>Meal ideas, not recorded intake. Portions and any numerical targets need individual agreement. Check ingredients and discuss allergies or medical needs with a qualified professional.</p></div>
      </section>}
      {view === 'guidance' && <section className="rp-stack np-guidance" aria-labelledby="nutrition-guidance"><h2 id="nutrition-guidance">Make it work for you</h2><label className="rp-field">Guidance topic<select className="rp-input" value={topic} onChange={event => choose({ topic: event.target.value })}>{topics.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        <article className="np-guidance-card rp-stack">
          {topic === 'timing' && <><Utensils size={21} aria-hidden="true" /><h3>Fit food around your actual day</h3><p>{nutrition.focus}</p><p>Keep regular meals as the starting point. If a session overlaps your usual meal, plan a familiar option you tolerate rather than making a snack compulsory.</p><Link className="rp-link" to={viewPath('meals')} state={location.state}>Explore my meal choices<ArrowRight size={16} /></Link></>}
          {topic === 'hydration' && <><Droplets size={21} aria-hidden="true" /><h3>Keep water within reach</h3><p>Keep water available through your day and gym session. Hot weather, long sessions and heavy sweating can change your needs.</p><p>Discuss a suitable plan for those conditions with a qualified professional. Follow any existing clinical advice about fluids rather than using a general target.</p></>}
          {topic === 'targets' && <><h3>Portions & numerical targets</h3><p>No personal calorie, macro or fluid targets have been added here.</p><p>Your meal choices are a starting point for the conversation, not measured intake or fixed portions. Ask Ravi to coordinate individual targets with a qualified nutrition professional, taking your routine and any medical needs into account.</p><p className="rp-muted text-sm">Browsing another plan does not assign its numbers to you.</p></>}
          {topic === 'support' && <><h3>Tell us what needs to fit</h3><ul><li>Foods you enjoy, avoid or cannot eat.</li><li>Allergies, intolerances and relevant clinical advice.</li><li>Your budget, work hours, cooking access and travel.</li></ul><p>Vegetarian browsing shows meal alternatives, not an allergy check or a claim that portions and nutrients are equivalent.</p><p>Ravi can help coordinate support. Medical diets, symptoms and individual prescriptions need the appropriate qualified professional.</p></>}
          <CoachLink className="rp-secondary">Discuss with Ravi<MessageCircle size={17} /></CoachLink>
        </article><Link className="np-library-link" to={viewPath('reference')} state={location.state}><BookOpen size={19} /><span><strong>Explore the plan library</strong><small>12 weeks · day types · targets · meals · guidance</small></span><ArrowRight size={17} /></Link>
      </section>}
      {view === 'reference' && <section className="nutrition-print-area np-reference rp-stack">
        <Link className="rp-link print:hidden" to={viewPath('guidance')} state={location.state}><ArrowLeft size={17} />Back to nutrition guidance</Link>
        <NutritionPlan illustrative compact view={selection.section} onViewChange={section => choose({ section })} selection={selection.reference} onSelectionChange={referenceSelection}>
          <nav className="rp-choice-row print:hidden" aria-label="Reference planner pages">{[['plan', 'Schedule'], ['meals', 'Meals'], ['guidance', 'Guidance']].map(([id, label]) => <button key={id} type="button" aria-pressed={selection.section === id} onClick={() => choose({ section: id })}>{label}</button>)}</nav>
        </NutritionPlan>
      </section>}
    </div>
    <DetailSheet open={Boolean(about)} onClose={() => setAbout(null)} title={about === 'focus' ? 'Why this nutrition focus?' : 'Your nutrition service'}>
      <h3>Your goal</h3><p>{member.goal}</p><h3>How this helps</h3><p>{nutrition.why}</p><h3>Your care team</h3><p>Ravi supports practical habits alongside your training. For individual portions, numerical targets, allergies or medical diets, ask him to coordinate with a qualified nutrition professional.</p><p>Meal choices are not a record of what you ate. This page does not calculate compliance or infer calorie needs from your training or body measurements.</p><CoachLink className="rp-secondary">Discuss my nutrition</CoachLink>
    </DetailSheet>
  </div>
}
