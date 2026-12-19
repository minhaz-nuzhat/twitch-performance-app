import { useState } from 'react'
import { bodyMetrics, bodySummary, formatBodyValue, recordedBodyMetrics } from './bodyMeasurements'
import { localDate } from './model'
import BodyMeasurementViews from './BodyMeasurementViews'
import MethodInfo from './MethodInfo'
import BodyGoals from './BodyGoals'
import { MeasurementChange } from './MeasurementTile'
import { formatGoal } from './measurementChanges'

export default function BodyMeasurementForm({ member, act }) {
  const [view, setView] = useState('latest')
  const [metricId, setMetricId] = useState('weightKg')
  const [date, setDate] = useState(localDate)
  const [values, setValues] = useState({ weightKg: '', heightCm: '', bodyFatPercent: '' })
  const [note, setNote] = useState('')
  const today = localDate()
  function record(event) {
    event.preventDefault()
    if (act({ type: 'RECORD_BODY_MEASUREMENTS', memberId: member.id, date, values, note }, `Body measurements recorded for ${member.name}.`)) {
      setValues({ weightKg: '', heightCm: '', bodyFatPercent: '' })
      setNote('')
      setView('latest')
    }
  }
  return <section className="rp-stack">
    <div className="rp-compact-heading"><nav className="rp-choice-row rp-body-task-tabs flex-1" aria-label="Coach body measurement task">{[['latest', 'Latest'], ['record', 'Record'], ['history', 'History'], ['goals', 'Goals']].map(([value, label]) => <button key={label} type="button" aria-pressed={view === value} onClick={() => setView(value)}>{label}</button>)}</nav><MethodInfo id="body" /></div>
    {view === 'latest' && <dl className="rp-body-latest">{bodyMetrics.map(metric => {
      const { latest, previous } = bodySummary(member.bodyMeasurements, metric.id, today)
      const goal = member.bodyGoals?.[metric.id] || null
      return <div key={metric.id}><dt>{metric.label}{metric.id === 'bmi' ? ' (calculated)' : ''}<small>{formatGoal(goal, metric.unit)}</small></dt><dd>{formatBodyValue(latest?.value)}{latest ? ` ${metric.unit}` : ''}<small>{latest?.date || 'No dated record'}</small><MeasurementChange current={latest?.value} previous={previous?.value} goal={goal} unit={metric.unit} compact /></dd></div>
    })}</dl>}
    {view === 'goals' && <BodyGoals member={member} act={act} />}
    {view === 'history' && <><label className="rp-field">Body measurement<select className="rp-input" value={metricId} onChange={event => setMetricId(event.target.value)}>{bodyMetrics.map(metric => <option key={metric.id} value={metric.id}>{metric.label}</option>)}</select></label><BodyMeasurementViews member={member} metric={bodyMetrics.find(metric => metric.id === metricId)} tab="history" showContact={false} /></>}
    {view === 'record' && <form className="rp-stack" onSubmit={record} noValidate>
      <p className="rp-muted text-xs">Fictional demo data only. Fill only measured values; blank is not zero.</p>
      <label className="rp-field">Measurement date<input className="rp-input" type="date" min="1900-01-01" max={today} value={date} onChange={event => setDate(event.target.value)} /></label>
      <div className="rp-body-fields">{recordedBodyMetrics.map(metric => <label key={metric.id} className="rp-field">{metric.label} ({metric.unit})<input className="rp-input" type="number" step="any" min={metric.min} max={metric.max} value={values[metric.id]} onChange={event => setValues({ ...values, [metric.id]: event.target.value })} /></label>)}</div>
      <label className="rp-field">Method / conditions note<textarea className="rp-input" rows={2} maxLength={2000} value={note} onChange={event => setNote(event.target.value)} placeholder="Equipment, timing, clothing, body-fat method if used" /></label>
      <p className="rp-muted text-xs">BMI is calculated only when this entry has both weight and height. No diagnosis or automatic interpretation is generated.</p>
      <button className="rp-button" type="submit">Save body measurements</button>
    </form>}
  </section>
}
