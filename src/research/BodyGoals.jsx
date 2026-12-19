import { useState } from 'react'
import { goalBodyMetrics } from './bodyMeasurements'
import { formatGoal } from './measurementChanges'

function GoalForm({ member, metric, act }) {
  const current = member.bodyGoals?.[metric.id] || null
  const [kind, setKind] = useState(current?.min != null && current?.max != null ? 'range' : current?.min != null ? 'minimum' : current?.max != null ? 'maximum' : 'range')
  const [lower, setLower] = useState(current?.min ?? '')
  const [upper, setUpper] = useState(current?.max ?? '')
  const [note, setNote] = useState(current?.note || '')
  function save(event) {
    event.preventDefault()
    act({ type: 'SET_BODY_GOAL', memberId: member.id, metricId: metric.id, goal: { min: kind === 'maximum' ? null : lower, max: kind === 'minimum' ? null : upper }, note }, `${metric.label} goal saved for ${member.name}.`)
  }
  function clear() {
    if (act({ type: 'CLEAR_BODY_GOAL', memberId: member.id, metricId: metric.id }, `${metric.label} goal cleared. Changes remain recorded, without goal colours.`)) {
      setLower('')
      setUpper('')
      setNote('')
    }
  }
  return <form className="rp-stack" onSubmit={save} noValidate>
    <p className="rp-muted text-xs">Current: {formatGoal(current, metric.unit)}. Fictional, coach-agreed targets only; no automatic medical ranges.</p>
    <label className="rp-field">Goal type<select className="rp-input" value={kind} onChange={event => setKind(event.target.value)}><option value="range">Stay within a range</option><option value="minimum">Reach at least</option><option value="maximum">Reach at most</option></select></label>
    <div className="rp-body-fields">
      {kind !== 'maximum' && <label className="rp-field">{kind === 'range' ? 'Lower end' : 'Minimum'} ({metric.unit})<input className="rp-input" type="number" step="any" min={metric.min} max={metric.max} value={lower} onChange={event => setLower(event.target.value)} /></label>}
      {kind !== 'minimum' && <label className="rp-field">{kind === 'range' ? 'Upper end' : 'Maximum'} ({metric.unit})<input className="rp-input" type="number" step="any" min={metric.min} max={metric.max} value={upper} onChange={event => setUpper(event.target.value)} /></label>}
    </div>
    <label className="rp-field">Goal context<textarea className="rp-input" rows={2} maxLength={2000} value={note} onChange={event => setNote(event.target.value)} placeholder="Why this target was agreed; review conditions" /></label>
    <p className="rp-muted text-xs">Colours compare changes with this current goal. They do not diagnose health or establish that a body-fat change is real.</p>
    <div className="rp-grid"><button className="rp-button" type="submit">Save goal</button><button className="rp-secondary" type="button" disabled={!current} onClick={clear}>Clear goal</button></div>
  </form>
}

export default function BodyGoals({ member, act }) {
  const [metricId, setMetricId] = useState('weightKg')
  const metric = goalBodyMetrics.find(item => item.id === metricId)
  return <section className="rp-stack" aria-label="Body measurement goals">
    <label className="rp-field">Goal measurement<select className="rp-input" value={metric.id} onChange={event => setMetricId(event.target.value)}>{goalBodyMetrics.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
    <GoalForm key={metric.id} member={member} metric={metric} act={act} />
  </section>
}
