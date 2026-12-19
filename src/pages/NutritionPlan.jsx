import { useEffect, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Download, Droplets, Info, Lightbulb } from 'lucide-react'
import clsx from 'clsx'
import { useNutrition } from '../hooks/useApi'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const WEEK_CONFIGS = [
  { phase: 'Foundation', focus: 'Establish meal rhythm and training-day fuel', schedule: ['heavy', 'skill', 'rest', 'heavy', 'skill', 'rest', 'rest'] },
  { phase: 'Foundation', focus: 'Build consistent pre-session carbohydrate intake', schedule: ['skill', 'heavy', 'rest', 'skill', 'heavy', 'rest', 'rest'] },
  { phase: 'Foundation', focus: 'Support higher strength volume', schedule: ['heavy', 'rest', 'heavy', 'skill', 'heavy', 'rest', 'skill'] },
  { phase: 'Foundation', focus: 'Consolidate recovery habits', schedule: ['skill', 'heavy', 'rest', 'heavy', 'skill', 'rest', 'rest'] },
  { phase: 'Build', focus: 'Increase fuel around power sessions', schedule: ['heavy', 'skill', 'heavy', 'rest', 'heavy', 'skill', 'rest'] },
  { phase: 'Build', focus: 'Match nutrition to the highest training volume', schedule: ['heavy', 'heavy', 'rest', 'skill', 'heavy', 'skill', 'rest'] },
  { phase: 'Build', focus: 'Maintain protein while cycling carbohydrate', schedule: ['skill', 'heavy', 'rest', 'heavy', 'heavy', 'rest', 'skill'] },
  { phase: 'Build', focus: 'Recover from accumulated training load', schedule: ['heavy', 'rest', 'skill', 'heavy', 'skill', 'rest', 'rest'] },
  { phase: 'Performance', focus: 'Fuel speed and high-quality power output', schedule: ['heavy', 'skill', 'heavy', 'rest', 'skill', 'heavy', 'rest'] },
  { phase: 'Performance', focus: 'Practice competition-day fueling', schedule: ['skill', 'heavy', 'rest', 'skill', 'heavy', 'rest', 'rest'] },
  { phase: 'Peak', focus: 'Maintain output while training volume tapers', schedule: ['heavy', 'rest', 'skill', 'rest', 'heavy', 'rest', 'skill'] },
  { phase: 'Peak', focus: 'Arrive at reassessment recovered and well fueled', schedule: ['skill', 'rest', 'heavy', 'rest', 'skill', 'rest', 'rest'] },
]

function mealForDay(meal, dayType) {
  return { ...meal, ...(meal.dayTypeAdjustments?.[dayType] ?? {}) }
}

export default function NutritionPlan({ illustrative = false, compact = false, view = 'plan', onViewChange, selection, onSelectionChange, children }) {
  const { data: plan, loading } = useNutrition()
  const [localWeekIndex, setLocalWeekIndex] = useState(compact ? 0 : 5)
  const [localDayIndex, setLocalDayIndex] = useState(0)
  const [openMeal, setOpenMeal] = useState(null)
  const [weekPickerOpen, setWeekPickerOpen] = useState(false)
  const [mobileView, setMobileView] = useState('meals')
  const [localMealIndex, setLocalMealIndex] = useState(0)
  const [localGuidanceView, setLocalGuidanceView] = useState('hydration')
  const weekIndex = selection?.week ?? localWeekIndex
  const dayIndex = selection?.day ?? localDayIndex
  const mealIndex = selection?.meal ?? localMealIndex
  const guidanceView = selection?.guidance ?? localGuidanceView
  const setMealIndex = value => onSelectionChange ? onSelectionChange({ meal: value }) : setLocalMealIndex(value)
  const setGuidanceView = value => onSelectionChange ? onSelectionChange({ guidance: value }) : setLocalGuidanceView(value)
  useEffect(() => {
    if (!compact || selection) return
    const main = document.getElementById('research-content')
    if (main) main.scrollTop = 0
  }, [compact, selection, weekIndex, dayIndex, mobileView, mealIndex, guidanceView])

  if (loading || !plan) {
    return <div className="space-y-4">{[...Array(4)].map((_, index) => <div key={index} className="skeleton h-24 rounded-xl" />)}</div>
  }

  const week = WEEK_CONFIGS[weekIndex]
  const dayType = week.schedule[dayIndex]
  const dayPlan = plan.dayTypes[dayType]
  const meals = plan.meals.map((meal) => mealForDay(meal, dayType)).filter((meal) => meal.calories > 0)

  const changeWeek = (nextIndex) => {
    const week = Math.max(0, Math.min(WEEK_CONFIGS.length - 1, nextIndex))
    if (onSelectionChange) onSelectionChange({ week, day: 0, meal: 0 })
    else { setLocalWeekIndex(week); setLocalDayIndex(0); setLocalMealIndex(0) }
    setOpenMeal(null)
  }
  const changeDay = (day) => {
    if (onSelectionChange) onSelectionChange({ day, meal: 0 })
    else { setLocalDayIndex(day); if (compact) setLocalMealIndex(0) }
    setOpenMeal(null)
  }

  return (
    <div className={clsx('animate-fade-in nutrition-print-area', compact ? 'rp-nutrition-example' : 'space-y-6')}>
      <section className="card p-5 border-red-glow">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="label block mb-1">{illustrative ? 'Plan library reference' : 'Coach-Prescribed Nutrition'}</span>
            <h2 className="text-tp-white font-bold text-lg">{plan.name}</h2>
            <p className="text-tp-soft text-xs mt-1">{illustrative ? '12-week cricket example · Discuss suitability and portions before using this plan.' : `12-week plan · Assigned by ${plan.assignedBy}`}</p>
          </div>
          <button type="button" onClick={() => window.print()} className="w-10 h-10 shrink-0 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-lg border border-tp-border text-tp-soft hover:text-tp-white hover:border-tp-border-bright inline-flex items-center justify-center gap-2 print:hidden" aria-label={illustrative ? 'Print sample selected day and guidance, or save as PDF' : 'Print selected day or save as PDF'}>
            <Download size={15} />
            <span className="hidden sm:inline text-xs font-semibold">{illustrative ? 'Print sample' : 'Download PDF'}</span>
          </button>
        </div>
      </section>

      {compact && children}
      {!compact && <nav className="lg:hidden sticky top-0 z-20 grid grid-cols-3 gap-1 bg-tp-surface/95 backdrop-blur-sm border border-tp-border rounded-xl p-1" aria-label="Nutrition views">
        {[
          ['schedule', 'Schedule'],
          ['meals', 'Meals'],
          ['guidance', 'Guidance'],
        ].map(([id, label]) => (
          <button key={id} type="button" onClick={() => setMobileView(id)} className={clsx('min-h-10 rounded-lg text-xs font-semibold', mobileView === id ? 'bg-tp-red text-white' : 'text-tp-muted')}>
            {label}
          </button>
        ))}
      </nav>}

      {compact && view !== 'guidance' && <section className="rp-nutrition-controls print:hidden">
        <div className="rp-nutrition-selectors">
          <label className="rp-field">Sample week<select className="rp-input" value={weekIndex} onChange={(event) => changeWeek(Number(event.target.value))}>{WEEK_CONFIGS.map((item, index) => <option key={index} value={index}>Week {index + 1} · {item.phase}</option>)}</select></label>
          <label className="rp-field">Sample day<select className="rp-input" value={dayIndex} onChange={(event) => changeDay(Number(event.target.value))}>{week.schedule.map((type, index) => <option key={index} value={index}>{DAYS[index]} · {plan.dayTypes[type].label}</option>)}</select></label>
        </div>
        <p className="rp-muted text-xs">{week.phase} · {week.focus}</p>
      </section>}

      <section className={clsx('card p-5', compact ? 'rp-nutrition-screen-hidden' : mobileView !== 'schedule' && 'hidden lg:block')}>
        <div className="flex items-center justify-between gap-3 mb-4">
          <button type="button" disabled={weekIndex === 0} onClick={() => changeWeek(weekIndex - 1)} className="w-9 h-9 rounded-lg bg-tp-raised text-tp-soft disabled:opacity-30 flex items-center justify-center print:hidden" aria-label="Previous week">
            <ChevronLeft size={16} />
          </button>
          <div className="text-center">
            <p className="text-tp-white font-bold">Week {weekIndex + 1} of 12</p>
            <p className="text-tp-red text-xs font-semibold mt-0.5">{week.phase} · {week.focus}</p>
          </div>
          <button type="button" disabled={weekIndex === 11} onClick={() => changeWeek(weekIndex + 1)} className="w-9 h-9 rounded-lg bg-tp-raised text-tp-soft disabled:opacity-30 flex items-center justify-center print:hidden" aria-label="Next week">
            <ChevronRight size={16} />
          </button>
        </div>

        {!compact && <button type="button" onClick={() => setWeekPickerOpen(true)} className="sm:hidden w-full min-h-11 rounded-lg border border-tp-border bg-tp-raised text-tp-white text-xs font-semibold flex items-center justify-center gap-2 print:hidden">
          Choose another week <ChevronDown size={14} />
        </button>}

        <div className={clsx('gap-1.5 print:hidden', compact ? 'hidden' : 'hidden sm:grid sm:grid-cols-12')} aria-label="Nutrition plan weeks">
          {WEEK_CONFIGS.map((item, index) => (
            <button key={index} type="button" onClick={() => changeWeek(index)} title={`${item.phase}: ${item.focus}`} className={clsx('h-9 rounded-lg border text-xs font-mono font-bold transition-colors', index === weekIndex ? 'border-tp-red bg-tp-red text-white' : 'border-tp-border bg-tp-raised text-tp-muted hover:text-tp-white')}>
              {index + 1}
            </button>
          ))}
        </div>
      </section>

      {weekPickerOpen && (
        <div className="sm:hidden fixed inset-0 z-[70] bg-black/75 flex items-end print:hidden" onClick={(event) => event.target === event.currentTarget && setWeekPickerOpen(false)}>
          <section className="w-full bg-tp-surface border-t border-tp-border rounded-t-xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between mb-4"><div><h2 className="text-tp-white font-semibold">Choose plan week</h2><p className="text-tp-muted text-xs mt-1">Your coach's 12-week nutrition progression</p></div><button type="button" onClick={() => setWeekPickerOpen(false)} className="text-tp-red text-xs font-semibold">Done</button></div>
            <div className="grid grid-cols-4 gap-2">{WEEK_CONFIGS.map((item, index) => <button key={index} type="button" onClick={() => { changeWeek(index); setWeekPickerOpen(false) }} className={clsx('min-h-14 rounded-lg border text-left px-3', index === weekIndex ? 'border-tp-red bg-tp-red/10' : 'border-tp-border bg-tp-raised')}><span className={clsx('font-mono text-sm font-bold', index === weekIndex ? 'text-tp-red' : 'text-tp-white')}>W{index + 1}</span><span className="block text-tp-muted text-[9px] mt-1">{item.phase}</span></button>)}</div>
          </section>
        </div>
      )}

      <section className={compact ? view !== 'plan' ? 'rp-nutrition-screen-hidden rp-nutrition-week' : 'rp-nutrition-week' : mobileView !== 'schedule' ? 'hidden lg:block' : undefined}>
        <div className="flex items-end justify-between gap-3 mb-3">
          <div>
            <h3 className="text-tp-white font-semibold">Weekly schedule</h3>
            <p className="text-tp-soft text-xs mt-1">{compact ? `Week ${weekIndex + 1} · Select a day to compare sample targets.` : 'Select a day to see its full meal schedule.'}</p>
          </div>
          <span className="text-tp-muted text-xs">Read only</span>
        </div>
        <div className={clsx(compact ? 'rp-nutrition-schedule grid' : 'flex sm:grid sm:grid-cols-4 lg:grid-cols-7', 'gap-2 overflow-x-auto pb-2 snap-x')}>
          {week.schedule.map((type, index) => (
            <button key={`${DAYS[index]}-${type}`} type="button" aria-pressed={dayIndex === index} onClick={() => { changeDay(index); if (!compact) setMobileView('meals') }} className={clsx('min-w-[112px] sm:min-w-0 min-h-20 sm:min-h-24 rounded-lg border p-3 text-left transition-colors snap-start', dayIndex === index ? 'border-tp-red bg-tp-red/10' : 'border-tp-border bg-tp-card hover:border-tp-border-bright')}>
              <span className={clsx('text-xs font-bold', dayIndex === index ? 'text-tp-red' : 'text-tp-white')}>{DAYS[index]}</span>
              <p className="text-tp-soft text-[11px] leading-tight mt-2">{plan.dayTypes[type].label}</p>
              <p className="text-tp-muted text-[10px] font-mono mt-1">{plan.dayTypes[type].calories.toLocaleString()} kcal</p>
            </button>
          ))}
        </div>
      </section>

      <section className={clsx('grid gap-6 items-start', !compact && 'lg:grid-cols-[minmax(0,1fr)_300px]')}>
        <div className={clsx('space-y-4', compact ? view === 'guidance' && 'rp-nutrition-screen-hidden' : mobileView !== 'meals' && 'hidden lg:block')}>
          <div className={clsx('card p-5', compact && 'rp-nutrition-targets')}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <span className="label block mb-1">{compact && 'Sample targets · '}{DAYS[dayIndex]} · Week {weekIndex + 1}</span>
                <h3 className="text-tp-white font-bold text-lg">{dayPlan.label}</h3>
                <p className="text-tp-soft text-xs leading-relaxed mt-1">{dayPlan.description}</p>
              </div>
              <div className="grid grid-cols-4 gap-3 text-center flex-shrink-0">
                {[['kcal', dayPlan.calories], [compact ? 'Protein' : 'P', `${dayPlan.protein}g`], [compact ? 'Carbs' : 'C', `${dayPlan.carbs}g`], [compact ? 'Fat' : 'F', `${dayPlan.fat}g`]].map(([label, value]) => (
                  <div key={label}><p className="text-tp-white font-mono font-bold text-sm">{value}</p><p className="text-tp-muted text-[10px]">{label}</p></div>
                ))}
              </div>
            </div>
          </div>

          {compact && view === 'plan' && <button type="button" className="rp-secondary print:hidden" onClick={() => onViewChange?.('meals')}>View sample meals & quantities <ChevronRight size={17} /></button>}
          {compact && view === 'meals' && selection && mealIndex >= meals.length && <p className="rp-notice print:hidden" role="status">That reference meal is unavailable on this day. <button className="rp-link" type="button" onClick={() => setMealIndex(0)}>Reset reference meal</button></p>}
          {compact && view === 'meals' && <label className="rp-field print:hidden">Sample meal · {Math.min(mealIndex + 1, meals.length)} of {meals.length}<select className="rp-input" value={Math.min(mealIndex, Math.max(0, meals.length - 1))} onChange={(event) => { setMealIndex(Number(event.target.value)); setOpenMeal(null) }}>{meals.map((meal, index) => <option key={meal.id} value={index}>{meal.time} · {meal.name}</option>)}</select></label>}
          <div className={clsx('space-y-3', compact && view !== 'meals' && 'rp-nutrition-screen-hidden')}>
            {meals.map((meal, index) => (
              <article key={meal.id} className={clsx('card p-4 break-inside-avoid', compact && index !== Math.min(mealIndex, meals.length - 1) && 'rp-nutrition-screen-hidden')}>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3">
                  <div>
                    <div className="flex items-center gap-2"><h4 className="text-tp-white font-semibold text-sm">{meal.name}</h4><span className="text-tp-muted text-xs">{meal.time}</span></div>
                    <p className="text-tp-soft text-xs mt-1">{meal.purpose}</p>
                  </div>
                  <p className="text-tp-white text-xs font-mono flex-shrink-0 whitespace-nowrap">{meal.calories} kcal · P {meal.protein}g · C {meal.carbs}g · F {meal.fat}g</p>
                </div>
                <ul className={clsx('mt-3', compact ? 'rp-nutrition-food-list' : 'flex flex-wrap gap-1.5')}>
                  {meal.items.map((item) => <li key={item} className={compact ? 'text-tp-soft' : 'bg-tp-raised border border-tp-border rounded px-2 py-1 text-tp-soft text-xs'}>{item}</li>)}
                </ul>
                {meal.alternatives?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-tp-border">
                    <button type="button" aria-expanded={openMeal === meal.id} onClick={() => setOpenMeal(openMeal === meal.id ? null : meal.id)} className="flex items-center gap-1.5 text-tp-red text-xs font-semibold print:hidden">
                      <ChevronDown size={13} className={clsx('transition-transform', openMeal === meal.id && 'rotate-180')} /> {illustrative ? 'Sample alternatives' : 'Coach-approved alternatives'}
                    </button>
                    <div className={clsx('mt-2 space-y-1.5', openMeal !== meal.id && 'hidden print:block')}>
                      {meal.alternatives.map((alternative) => <p key={alternative} className="text-tp-soft text-xs">· {alternative}</p>)}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>

        <aside className={clsx('space-y-4', compact ? view !== 'guidance' && 'rp-nutrition-screen-hidden' : mobileView !== 'guidance' && 'hidden lg:block')}>
          {compact && <label className="rp-field print:hidden">Sample guidance topic<select className="rp-input" value={guidanceView} onChange={event => setGuidanceView(event.target.value)}><option value="hydration">Hydration</option><option value="note">Sample coach note</option><option value="why">Why this sample plan</option>{plan.suggestions?.length > 0 && <option value="practical">Practical notes</option>}</select></label>}
          <div className={clsx('card p-4 border-tp-amber/30', compact && guidanceView !== 'note' && 'rp-nutrition-screen-hidden')}>
            <div className="flex items-center gap-2 mb-2"><Info size={14} className="text-tp-amber" /><h3 className="text-tp-amber font-semibold text-sm">{compact && illustrative ? 'Sample coach note' : "Coach's note"}</h3></div>
            <p className="text-tp-soft text-xs leading-relaxed">{plan.trainerNote}</p>
          </div>
          <div className={clsx('card p-4', compact && guidanceView !== 'why' && 'rp-nutrition-screen-hidden')}>
            <div className="flex items-center gap-2 mb-3"><Lightbulb size={14} className="text-tp-red" /><h3 className="text-tp-white font-semibold text-sm">{compact && illustrative ? 'Why this sample plan' : 'Why this plan'}</h3></div>
            <div className="space-y-3">{plan.planReasoning.map((item) => <div key={item.title}><p className="text-tp-white text-xs font-semibold">{item.title}</p><p className="text-tp-soft text-xs leading-relaxed mt-1">{item.text}</p></div>)}</div>
          </div>
          <div className={clsx('card p-4', compact && guidanceView !== 'hydration' && 'rp-nutrition-screen-hidden')}>
            <div className="flex items-center gap-2 mb-3"><Droplets size={14} className="text-tp-green" /><h3 className="text-tp-white font-semibold text-sm">{compact && illustrative ? 'Sample hydration guidance' : 'Hydration'}</h3></div>
            <ul className="space-y-2">{plan.hydration.map((item) => <li key={item} className="text-tp-soft text-xs leading-relaxed">· {item}</li>)}</ul>
          </div>
          {compact && plan.suggestions?.length > 0 && <div className={clsx('card p-4', guidanceView !== 'practical' && 'rp-nutrition-screen-hidden')}><h3 className="text-tp-white font-semibold text-sm mb-3">Sample practical notes</h3><ul className="space-y-2">{plan.suggestions.map((item) => <li key={item} className="text-tp-soft text-xs leading-relaxed">· {item}</li>)}</ul></div>}
        </aside>
      </section>
    </div>
  )
}