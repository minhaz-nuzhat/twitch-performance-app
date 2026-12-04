import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Activity, ArrowLeft, ArrowRight, ClipboardCheck, Dumbbell, Printer, Ruler, UserRound } from 'lucide-react'
import { AssessmentDomain, PrintReport } from '../pages/Assessment'
import { assessmentDomains, assessmentPrintTables, originalPerformanceReport as report, originalPhysioReport as physio, physioCounts } from './assessmentReport'
import { DetailSheet } from './Visuals'
import './assessment.css'
import { assessmentReturnPath } from './navigation'
import MethodInfo from './MethodInfo'
import { assessmentDomainMethods } from '../data/scientificReferences'

function BodyMap({ joint }) {
  const positions = { shoulder: [57, 57], elbow: [41, 96], wrist: [29, 130], hip: [75, 125], knee: [70, 172], ankle: [65, 216] }
  const [x, y] = positions[joint]
  return <svg viewBox="0 0 180 235" className="ar-body" aria-hidden="true">
    <circle cx="90" cy="21" r="15" fill="#65788c" />
    <path d="M90 39V48M58 56Q90 42 122 56L111 124H69Z" fill="#334455" stroke="#718499" strokeWidth="3" />
    <path d="M58 57L41 96 29 130M122 57L139 96 151 130M76 124L70 172 65 216M104 124L110 172 115 216" fill="none" stroke="#718499" strokeWidth="13" strokeLinecap="round" />
    <circle cx={x} cy={y} r="13" fill="#e6394640" stroke="#e63946" strokeWidth="3" /><circle cx={180 - x} cy={y} r="7" fill="#92d6f1" />
  </svg>
}

function SourceTables({ domain }) {
  const tables = assessmentPrintTables().filter((table) => table.id.startsWith(`${domain}-`))
  return <div className="ar-source-tables">{tables.map((table) => <section key={table.id}><h3>{table.title}</h3><div className="ar-table-scroll" tabIndex={0} role="region" aria-label={`${table.title} values`}><table><thead><tr>{table.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{table.rows.map((row, index) => <tr key={index}>{row.map((value, cell) => <td key={cell}>{String(value)}</td>)}</tr>)}</tbody></table></div></section>)}</div>
}

export default function FullAssessment() {
  const location = useLocation()
  const [params] = useSearchParams()
  const coach = location.pathname.startsWith('/coach')
  const back = coach ? '/coach' : assessmentReturnPath(location.state?.returnTo)
  const [tab, setTab] = useState(['summary', 'performance', 'physio'].includes(params.get('section')) ? params.get('section') : 'summary')
  const [domain, setDomain] = useState('bess')
  const [view, setView] = useState('charts')
  const [jointId, setJointId] = useState('hip')
  const [about, setAbout] = useState(false)
  const counts = physioCounts()
  const joint = physio.joints.find((item) => item.id === jointId)
  const openDomain = (id) => { setDomain(id); setTab('performance') }
  return (
    <div className="rp-page ar-page assessment-screen">
      <PrintReport />
      <header className="rp-compact-heading">
        <div className="ar-title"><Link className="rp-icon-button" to={back} aria-label="Back from full assessment"><ArrowLeft size={20} /></Link><h1>Assessment</h1></div>
        <div className="ar-title"><MethodInfo id={tab === 'physio' ? 'physio' : tab === 'performance' ? assessmentDomainMethods[domain] : 'assessment'} title="Assessment calculation and sources" /><button type="button" className="rp-icon-button ar-print" onClick={() => window.print()} aria-label="Print full assessment or save PDF"><Printer size={21} /></button></div>
      </header>
      <div className="ar-identity"><span className="rp-pill">Original sample report</span><strong>{report.member.name}</strong><small>{report.member.assessmentDate} · {report.member.sport}</small></div>
      <nav className="rp-choice-row" aria-label="Full assessment sections">{[['summary', 'Overview'], ['performance', 'Performance'], ['physio', 'Physio ROM']].map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}</nav>
      {tab === 'summary' && <div className="ar-overview">
        <button type="button" className="ar-team" onClick={() => setAbout(true)}><span className="ar-team-icon"><Dumbbell size={18} /><Ruler size={18} /></span><span><strong>Coach + physio</strong><small>Manually prepared & evaluated</small></span><ArrowRight size={17} /></button>
        <div className="ar-overview-grid">
          <button type="button" className="ar-highlight" onClick={() => openDomain('imtp')}><Activity size={21} /><span>Peak force</span><strong>{report.kpis[0].value}<small> {report.kpis[0].unit}</small></strong><div className="ar-reference-bar"><i style={{ width: `${Math.min(100, Number(report.kpis[0].value) / Number.parseFloat(report.kpis[0].target) * 100)}%` }} /></div><small>Report target {report.kpis[0].target}</small></button>
          <button type="button" className="ar-highlight ar-rom-highlight" onClick={() => setTab('physio')}><Ruler size={21} /><span>ROM screen</span><strong>{counts.total}<small> measures</small></strong><div className="ar-dot-grid" aria-hidden="true">{Array.from({ length: counts.total }, (_, index) => <i key={index} className={index < counts.review ? 'review' : ''} />)}</div><small>{counts.review} marked for physio review</small></button>
        </div>
        <section className="ar-domains"><h2>Explore all test domains</h2><div>{assessmentDomains.map((item, index) => <button type="button" key={item.id} onClick={() => openDomain(item.id)}><span aria-hidden="true">{index + 1}</span>{item.label}</button>)}</div></section>
        <button type="button" className="rp-secondary ar-print-action" onClick={() => window.print()}><Printer size={17} /> Print / save complete PDF</button>
        <p className="ar-caption">Sample values; not your personal results.</p>
      </div>}
      {tab === 'performance' && <div className="ar-performance">
        <label className="rp-field">Test domain<select className="rp-input" value={domain} onChange={(event) => setDomain(event.target.value)}>{assessmentDomains.map((item) => <option key={item.id} value={item.id}>{item.fullLabel}</option>)}</select></label>
        <nav className="rp-choice-row" aria-label="Performance detail view"><button type="button" aria-pressed={view === 'charts'} onClick={() => setView('charts')}>Visuals</button><button type="button" aria-pressed={view === 'values'} onClick={() => setView('values')}>All source values</button></nav>
        <div className="ar-domain-detail" key={`${domain}-${view}`}>{view === 'charts' ? <AssessmentDomain id={domain} /> : <SourceTables domain={domain} />}</div>
      </div>}
      {tab === 'physio' && <div className="ar-physio">
        <div className="ar-joint-picker"><BodyMap joint={jointId} /><div><p className="ar-caption">Choose a joint · active ROM</p><nav aria-label="Physio joint">{physio.joints.map((item) => <button type="button" key={item.id} aria-pressed={jointId === item.id} onClick={() => setJointId(item.id)}>{item.label}{item.movements.some((movement) => movement.status === 'review') && <span aria-label="Contains a review flag">•</span>}</button>)}</nav></div></div>
        <div className="ar-measure-header"><h2>{joint.label}</h2><span><i className="ar-right-key" />Right <i className="ar-left-key" />Left · degrees</span></div>
        <div className="ar-movements" role="region" aria-label={`${joint.label} movement measurements`} tabIndex={0}>{joint.movements.map((movement) => {
          const maximum = Math.max(1, movement.right, movement.left, ...movement.reference.match(/\d+(?:\.\d+)?/g).map(Number))
          return <article className="ar-movement" key={movement.movement}><div><strong>{movement.movement}</strong><small>Reference {movement.reference}°{movement.status === 'review' ? ' · Review flagged' : ' · Within reference'}</small></div><div className="ar-lr-bars" aria-label={`Right ${movement.right} degrees, left ${movement.left} degrees; difference ${Math.abs(movement.right - movement.left)} degrees`}><span><i style={{ width: `${movement.right / maximum * 100}%` }} /><b>{movement.right}°</b></span><span><i style={{ width: `${movement.left / maximum * 100}%` }} /><b>{movement.left}°</b></span></div></article>
        })}</div>
        <div className="rp-method-link"><button type="button" className="ar-physio-note" onClick={() => setAbout(true)}><UserRound size={17} /> Physio interpretation & protocol <ArrowRight size={16} /></button><MethodInfo id="physio" /></div>
      </div>}
      <DetailSheet open={about} onClose={() => setAbout(false)} title="Assessment team & process">
        <h3>Who evaluates it today?</h3>
        <div className="rp-menu-row"><Dumbbell size={22} /><div><strong>{report.member.coach} · Coach</strong><small>Performance assessment and training priorities</small></div></div>
        <div className="rp-menu-row"><Ruler size={22} /><div><strong>{physio.assessor}</strong><small>Movement assessment · reviewed with {physio.reviewedBy}</small></div></div>
        <p>These are the original manually prepared example reports. Their reference flags and authored comments are not automatic diagnoses or clearance.</p>
        <h3>Physio findings</h3><p>{physio.summary.primaryFinding}</p><p>{physio.summary.programResponse}</p>
        <p><strong>Protocol:</strong> {physio.protocol} · {physio.measurementType} · {physio.unit}</p>
        <h3>Calculation roadmap</h3>
        <ol className="ar-process"><li><ClipboardCheck size={18} /><span><strong>Today</strong>Coach + physio calculate and evaluate</span></li><li><Activity size={18} /><span><strong>Future</strong>Backend calculates; team interpretation stays explicit</span></li></ol>
        <p>The prototype displays saved sample measurements. No backend calculation service is connected. Printing includes every domain and all 26 ROM measurements, regardless of the open screen.</p>
      </DetailSheet>
    </div>
  )
}
