import { Link } from 'react-router-dom'
import { bodyMetrics, bodySummary, calculateBmi, formatBodyChange, formatBodyValue } from './bodyMeasurements'
import { localDate } from './model'
import MeasurementTrend from './MeasurementTrend'

export function BodyOverview({ member, choose }) {
  const today = localDate()
  return <section className="rp-stack" aria-labelledby="body-overview">
    <h2 id="body-overview" className="sr-only">Body measurements overview</h2>
    {(member.bodyMeasurements || []).some(record => record.date > today) && <p className="rp-error" role="alert">Future-dated entries are excluded from comparisons. Check the recording date and device clock.</p>}
    <div className="rp-table-scroll"><table className="rp-measurement-overview">
      <caption className="sr-only">Latest body measurements and change since the preceding recorded date</caption>
      <thead><tr><th>Measure</th><th>Latest</th><th>Change</th></tr></thead>
      <tbody>{bodyMetrics.map(metric => {
        const { latest, previous, change } = bodySummary(member.bodyMeasurements, metric.id, today)
        return <tr key={metric.id}>
          <th scope="row"><button className="rp-link" type="button" onClick={() => choose(metric.id, 'result')}>{metric.label}</button><small>{metric.unit}{metric.id === 'bmi' ? ' · calculated' : ''}</small></th>
          <td>{formatBodyValue(latest?.value)}<small>{latest?.date || 'No date'}</small></td>
          <td>{formatBodyChange(change)}<small>{previous ? `Since ${previous.date}` : 'Two dates needed'}</small></td>
        </tr>
      })}</tbody>
    </table></div>
    <p className="rp-muted text-xs">Changes are comparisons, not good/bad scores. BMI uses weight and height from the same entry.</p>
    <Link className="rp-menu-row justify-between" to="/experience/progress/science/original"><span><strong>See the original numbers</strong><small>Original profile & score samples, kept separate</small></span><span aria-hidden="true">&rarr;</span></Link>
  </section>
}

export default function BodyMeasurementViews({ member, metric, tab, choose, showContact = true }) {
  const today = localDate()
  const { latest, previous, change, points } = bodySummary(member.bodyMeasurements, metric.id, today)
  const records = (member.bodyMeasurements || []).map((record, savedOrder) => ({ ...record, savedOrder })).filter(record => record.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date) || b.savedOrder - a.savedOrder)
  return <section className="rp-stack" aria-label={metric.label}>
    {(member.bodyMeasurements || []).some(record => record.date > today) && <p className="rp-error" role="alert">Future-dated entries are excluded from comparisons. Check the recording date and device clock.</p>}
    {tab === 'result' && <>
      <div><h2>{metric.label}</h2><p className="rp-measurement-value">{formatBodyValue(latest?.value)} {latest && <span>{metric.unit}</span>}</p>
        <p className="rp-muted text-sm">{latest ? `${latest.date} · ${metric.id === 'bmi' ? 'Calculated from a coach-recorded pair' : latest.source}` : 'Your coach has not recorded this measurement.'}</p>
      </div>
      {previous && <p>{formatBodyChange(change)} {metric.unit}<span className="rp-muted"> since {previous.date}</span></p>}
      {latest && metric.id === 'bmi' && <p className="rp-muted text-xs">Calculated from {latest.weightKg} kg and {latest.heightCm} cm saved together in one entry.</p>}
      <MeasurementTrend points={points} label={metric.label} unit={metric.unit} />
      {latest && <p className="rp-muted text-sm">{latest.note}</p>}
      <button className="rp-secondary" type="button" onClick={() => choose(metric.id, 'history')}>Dated comparison table</button>
    </>}
    {tab === 'history' && <>
      <h2>{metric.label} history</h2>
      <p className="rp-muted text-xs">Every saved entry containing this measure. Same-date charts use the last saved value; earlier entries stay here.</p>
      <div className="rp-table-scroll rp-measurement-history" tabIndex={0} role="region" aria-label={`${metric.label} dated records`}>
        <table><caption className="sr-only">{metric.label} dated comparison table</caption><thead><tr><th>Date</th><th>{metric.unit}</th><th>Source / conditions</th></tr></thead>
          <tbody>{records.filter(record => metric.id === 'bmi' ? Number.isFinite(record.weightKg) && Number.isFinite(record.heightCm) : Number.isFinite(record[metric.id])).map(record => {
            const value = metric.id === 'bmi' ? calculateBmi(record.weightKg, record.heightCm) : record[metric.id]
            return <tr key={record.id}><td>{record.date}</td><td>{formatBodyValue(value)}</td><td>{metric.id === 'bmi' ? 'Calculated' : record.source}<small>{record.note}</small>{metric.id === 'bmi' && <small>{record.weightKg} kg / ({record.heightCm} cm / 100) squared</small>}</td></tr>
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
    {showContact && <Link className="rp-secondary" to="/experience/coach">Discuss with my coach</Link>}
  </section>
}
