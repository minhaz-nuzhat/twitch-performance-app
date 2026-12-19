import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { mockClientProfile, mockPerformanceScore } from '../data/mockData'
import { calculateBmi, formatBodyValue } from './bodyMeasurements'
import { dataSciencePath } from './navigation'
import MeasurementTrend from './MeasurementTrend'
import ClientBackLink from './ClientBackLink'

export default function OriginalData() {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const select = next => setParams(next, { state: location.state })
  const view = ['body', 'dimensions', 'history'].includes(params.get('view')) ? params.get('view') : 'body'
  const showTable = params.get('display') === 'table'
  const weight = Number(mockClientProfile.weight)
  const height = Number(mockClientProfile.height)
  const profileRows = [
    ['Weight', weight, 'kg'], ['Height', height, 'cm'],
    ['BMI (calculated)', calculateBmi(weight, height), 'kg/m2'],
    ['Body fat', mockClientProfile.bodyFat.trim() ? Number(mockClientProfile.bodyFat) : null, '%'],
  ]
  return <div className="rp-page rp-stack rp-task-page">
    <header><ClientBackLink fallback={dataSciencePath} /><h1>Original data</h1></header>
    <p className="rp-muted text-sm">Original frontend samples, not the selected member's records.</p>
    <nav className="rp-choice-row" aria-label="Original data views">{[['body', 'Body'], ['dimensions', 'Dimensions'], ['history', 'Score history']].map(([id, label]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => select({ view: id })}>{label}</button>)}</nav>
    {view === 'body' && <section className="rp-stack">
      <h2>{mockClientProfile.name} · original profile</h2>
      <dl className="rp-body-latest">{profileRows.map(([label, value, unit]) => <div key={label}><dt>{label}</dt><dd>{formatBodyValue(value)}{Number.isFinite(value) ? ` ${unit}` : ''}</dd></div>)}</dl>
      <p className="rp-notice">No measurement date was supplied. These values cannot form a dated trend or be reassigned to another member.</p>
      <details><summary>BMI calculation & source limits</summary><p>{weight} kg / ({height} cm / 100) squared = {formatBodyValue(calculateBmi(weight, height))} kg/m2. BMI is not a body-fat measurement or a diagnosis.</p><p>The profile's body-fat field is blank. The separate score example lists 14.2% BF, without a measurement method. These source examples are not merged.</p></details>
    </section>}
    {view === 'dimensions' && <section className="rp-stack">
      <h2>Original dimension matrix</h2>
      <p className="rp-muted text-xs">Sample updated {mockPerformanceScore.lastUpdated}. Indexes are unvalidated prototype concepts, not clinical or injury-risk predictions.</p>
      <div className="rp-table-scroll rp-measurement-history rp-original-dimensions" tabIndex={0} role="region" aria-label="All original performance dimensions"><table><caption className="sr-only">All eleven original dimension values and prototype indexes</caption><thead><tr><th>Dimension</th><th>Source value</th><th>Index /100</th></tr></thead><tbody>{Object.entries(mockPerformanceScore.dimensions).map(([id, metric]) => <tr key={id}><th scope="row">{metric.label}</th><td>{metric.raw}</td><td>{metric.score}</td></tr>)}</tbody></table></div>
    </section>}
    {view === 'history' && <section className="rp-stack">
      <h2>Composite score history</h2>
      <p className="rp-muted text-xs">Original illustrative index, not weight or BMI history. No validated composite formula is supplied.</p>
      <nav className="rp-choice-row" aria-label="Score history display">{[['chart', 'Chart'], ['table', 'Table']].map(([id, label]) => <button key={id} type="button" aria-pressed={showTable === (id === 'table')} onClick={() => select({ view: 'history', display: id })}>{label}</button>)}</nav>
      {!showTable ? <MeasurementTrend points={mockPerformanceScore.history.map(entry => ({ date: entry.date, value: entry.composite }))} label="Prototype composite score" unit="points" /> :
        <div className="rp-table-scroll rp-measurement-history" tabIndex={0} role="region" aria-label="Original composite history"><table><caption className="sr-only">Original dated composite scores</caption><thead><tr><th>Date</th><th>Prototype index /100</th></tr></thead><tbody>{mockPerformanceScore.history.map(entry => <tr key={entry.date}><td>{entry.date}</td><td>{entry.composite}</td></tr>)}</tbody></table></div>}
    </section>}
    <details><summary>More original data views</summary><nav className="rp-stack" aria-label="Preserved original views"><Link className="rp-link" to="/performance">Radar, dimensions & score explanations</Link><Link className="rp-link" to="/progress">Original goals, training load & milestones</Link><Link className="rp-link" to="/profiling">Original profile & full coaching questionnaire</Link></nav><p className="rp-muted text-xs">These older screens use shared sample data and their original navigation. The banner returns you to Data & science.</p></details>
  </div>
}
