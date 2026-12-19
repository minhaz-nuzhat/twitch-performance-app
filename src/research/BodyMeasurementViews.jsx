import { Link, useLocation } from 'react-router-dom'
import { Activity, Percent, Ruler, Scale } from 'lucide-react'
import { bodyMetrics, bodySummary, calculateBmi, formatBodyValue } from './bodyMeasurements'
import { localDate } from './model'
import MeasurementTrend from './MeasurementTrend'
import MeasurementTile, { MeasurementChange } from './MeasurementTile'
import { formatGoal } from './measurementChanges'
import { clientJourneyState, messagesPath } from './navigation'

const bodyIcons = { weightKg: Scale, bmi: Activity, heightCm: Ruler, bodyFatPercent: Percent }
const bodyInfo = {
  weightKg: 'Coach-recorded weight in kilograms. Compare the same scale, clothing and timing.',
  bmi: 'Calculated as weight (kg) / height (m) squared, using a pair saved in the same entry. BMI is not measured body fat or a diagnosis.',
  heightCm: 'Standing height in centimetres. Height is context, not a training outcome with an automatic good/bad direction.',
  bodyFatPercent: 'Coach-recorded body-fat percentage. Different devices and methods are not interchangeable; a change alone does not establish a real composition change.',
}

export function BodyOverview({ member, choose }) {
  const location = useLocation()
  const today = localDate()
  return <section className="rp-stack" aria-labelledby="body-overview">
    <h2 id="body-overview" className="sr-only">Body measurements overview</h2>
    {(member.bodyMeasurements || []).some(record => record.date > today) && <p className="rp-error" role="alert">Future-dated entries are excluded from comparisons. Check the recording date and device clock.</p>}
    <div className="rp-number-grid">{bodyMetrics.map(metric => {
      const { latest, previous } = bodySummary(member.bodyMeasurements, metric.id, today)
      return <MeasurementTile key={metric.id} label={metric.label} unit={metric.unit} value={latest?.value} date={latest?.date} previousValue={previous?.value} previousDate={previous?.date} goal={member.bodyGoals?.[metric.id]} icon={bodyIcons[metric.id]} info={bodyInfo[metric.id]} onOpen={() => choose(metric.id, 'result')} />
    })}</div>
    <p className="rp-muted text-xs">Arrows show direction. Colours compare changes with the current coach-set goal, not health.</p>
    <Link className="rp-menu-row justify-between" to="/experience/progress/science/original" state={clientJourneyState(location)}><span><strong>See the original numbers</strong><small>Original profile & score samples, kept separate</small></span><span aria-hidden="true">&rarr;</span></Link>
  </section>
}

export default function BodyMeasurementViews({ member, metric, tab, choose, showContact = true }) {
  const location = useLocation()
  const today = localDate()
  const { latest, previous, points } = bodySummary(member.bodyMeasurements, metric.id, today)
  const goal = member.bodyGoals?.[metric.id] || null
  const records = (member.bodyMeasurements || []).map((record, savedOrder) => ({ ...record, savedOrder })).filter(record => record.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date) || b.savedOrder - a.savedOrder)
  return <section className="rp-stack" aria-label={metric.label}>
    {(member.bodyMeasurements || []).some(record => record.date > today) && <p className="rp-error" role="alert">Future-dated entries are excluded from comparisons. Check the recording date and device clock.</p>}
    {tab === 'result' && <>
      <div><h2>{metric.label}</h2><p className="rp-measurement-value">{formatBodyValue(latest?.value)} {latest && <span>{metric.unit}</span>}</p>
        <p className="rp-muted text-sm">{latest ? `${latest.date} · ${metric.id === 'bmi' ? 'Calculated from a coach-recorded pair' : latest.source}` : 'Your coach has not recorded this measurement.'}</p>
      </div>
      <div className="rp-stack !gap-1"><MeasurementChange current={latest?.value} previous={previous?.value} goal={goal} unit={metric.unit} />{previous && <p className="rp-muted text-xs">Since {previous.date}</p>}<p className="rp-muted text-xs">{formatGoal(goal, metric.unit)}</p>{goal?.note && <p className="rp-muted text-xs">Coach: {goal.note}</p>}</div>
      {latest && metric.id === 'bmi' && <p className="rp-muted text-xs">Calculated from {latest.weightKg} kg and {latest.heightCm} cm saved together in one entry.</p>}
      <MeasurementTrend points={points} label={metric.label} unit={metric.unit} />
      {latest && <p className="rp-muted text-sm">{latest.note}</p>}
      <button className="rp-secondary" type="button" onClick={() => choose(metric.id, 'history')}>Dated comparison table</button>
    </>}
    {tab === 'history' && <>
      <h2>{metric.label} history</h2>
      <p className="rp-muted text-xs">Every saved entry. Changes use the preceding recorded date and current goal; same-date charts keep the last entry.</p>
      <div className="rp-table-scroll rp-measurement-history" tabIndex={0} role="region" aria-label={`${metric.label} dated records`}>
        <table><caption className="sr-only">{metric.label} dated comparison table</caption><thead><tr><th>Date</th><th>{metric.unit}</th><th>Source / conditions</th></tr></thead>
          <tbody>{records.filter(record => metric.id === 'bmi' ? Number.isFinite(record.weightKg) && Number.isFinite(record.heightCm) : Number.isFinite(record[metric.id])).map(record => {
            const value = metric.id === 'bmi' ? calculateBmi(record.weightKg, record.heightCm) : record[metric.id]
            const preceding = points.filter(point => point.date < record.date).at(-1)
            return <tr key={record.id}><td>{record.date}</td><td>{formatBodyValue(value)}<MeasurementChange current={value} previous={preceding?.value} goal={goal} unit={metric.unit} compact />{preceding && <small>Since {preceding.date}</small>}</td><td>{metric.id === 'bmi' ? 'Calculated' : record.source}<small>{record.note}</small>{metric.id === 'bmi' && <small>{record.weightKg} kg / ({record.heightCm} cm / 100) squared</small>}</td></tr>
          })}
          {!points.length && <tr><td colSpan={3}>Not recorded. No dates or changes have been invented.</td></tr>}</tbody>
        </table>
      </div>
    </>}
    {tab === 'method' && <>
      <h2>{metric.label}: method & limits</h2>
      {metric.id === 'bmi' ? <>
        <p>BMI = weight (kg) / height (m) squared.</p>
        <p>Only weight and height saved together in one entry are paired. Missing either value means no BMI for that entry; older height is not silently carried forward.</p>
        <p className="rp-notice">BMI does not measure body fat or distinguish muscle from fat. No diagnostic category, ideal weight or automatic training advice is assigned.</p>
      </> : <>
        <p>{metric.id === 'weightKg' ? 'Record weight in kilograms using a consistent scale and comparable clothing and timing.' : metric.id === 'heightCm' ? 'Record standing height in centimetres without shoes; document the equipment and setup.' : 'Record body-fat percentage only when a measurement and its method are available. Different devices and methods are not interchangeable.'}</p>
        <p>Coach entry includes the measurement date and a method/conditions note. Blank fields stay unrecorded; a body-composition score is never converted into a body-fat percentage.</p>
      </>}
      <p className="rp-muted text-sm">These are local prototype records, not a medical assessment. A numerical change alone does not establish cause. Confirm results with the coach or physio.</p>
      <p className="rp-muted text-xs">Sources: manual coach entry; BMI arithmetic only. No clinical validation study or automatic scoring is claimed.</p>
    </>}
    {showContact && <Link className="rp-secondary" to={messagesPath} state={clientJourneyState(location)}>Discuss with my coach</Link>}
  </section>
}
