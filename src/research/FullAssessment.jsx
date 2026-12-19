import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Activity, ArrowLeft, ArrowRight, ClipboardCheck, Dumbbell, Printer, Ruler, UserRound } from 'lucide-react'
import { AssessmentDomain, PrintReport } from '../pages/Assessment'
import { assessmentDomains, assessmentPrintTables, originalPerformanceReport, originalPhysioReport, physioCounts } from './assessmentReport'
import { memberReports } from './memberReports'
import { DetailSheet } from './Visuals'
import './assessment.css'
import { clientJourneyState, clientPageOrigin, messagesPath } from './navigation'
import MethodInfo from './MethodInfo'
import { assessmentDomainMethods } from '../data/scientificReferences'
import { useResearch } from './ResearchContext'
import AssessmentNavigation from './AssessmentNavigation'
import { assessmentPath, assessmentReportPath } from './assessmentJourney'
import PhysioNavigation from './PhysioNavigation'
import { physioPath, physioReportPath } from './physioJourney'
import { clientAssessmentVisuals, clientChartMaximum, clientReportCaveat, clientSourceColumnLabels, clientSourceTableTitle } from './clientAssessment'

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

function ClientDomainNotes({ section, printable = false }) {
  const notes = <div className="ar-domain-notes">
    {section.protocol && <p><strong>Protocol:</strong> {section.protocol}</p>}
    {section.alert?.text && <p>{section.alert.text}</p>}
    {section.dropJumpNote && <p>{section.dropJumpNote}</p>}
    {section.dsiNote && <p>{section.dsiNote}</p>}
    <p>No matched population norm is supplied. Recorded baselines and planned targets are different comparisons. Side difference (%) = absolute left–right difference / larger side × 100.</p>
    <p>Every bar starts at zero; scales are local to each chart, not normative ranges. Exact values and units are shown beside each bar.</p>
  </div>
  return printable ? notes : <details className="ar-science-disclosure"><summary>Test setup & comparison notes</summary>{notes}</details>
}

function SourceTables({ domain, report, client = false, printable = false }) {
  const section = report.sections[domain]
  if (section.status === 'not-assessed') return <AssessmentDomain id={domain} report={report} />
  const tables = assessmentPrintTables(report).filter((table) => table.id.startsWith(`${domain}-`))
  return <div className="ar-source-tables">{client && <><h2>{section.title}</h2><ClientDomainNotes section={section} printable={printable} /><p className="ar-caption">Swipe a wide table sideways or focus it and use the arrow keys. All saved chart values are retained below.</p></>}{tables.map((table) => {
    const title = client ? clientSourceTableTitle(table, section) : table.title
    return <section key={table.id}><h3>{title}</h3><div className="ar-table-scroll" tabIndex={0} role="region" aria-label={`${title} values`}><table><caption className="ar-visually-hidden">{title}</caption><thead><tr>{table.columns.map((column) => <th scope="col" key={column}>{client ? clientSourceColumnLabels[column] || column : column}</th>)}</tr></thead><tbody>{table.rows.map((row, index) => <tr key={index}>{row.map((value, cell) => <td key={cell}>{String(value)}</td>)}</tr>)}</tbody></table></div></section>
  })}</div>
}

function ClientAssessmentDomain({ domain, report }) {
  const section = report.sections[domain]
  if (section.status === 'not-assessed') return <AssessmentDomain id={domain} report={report} />
  const measurements = section.table || section.cmjTable || []
  return <section className="ar-client-domain rp-stack">
    <h2>{section.title}</h2>
    <ClientDomainNotes section={section} />
    <p className="ar-caption">No matched norms. Bars start at zero; each chart has its own scale.</p>
    {clientAssessmentVisuals(report, domain).map(chart => {
      const maximum = clientChartMaximum(chart)
      return <section className="ar-client-chart" key={chart.title} aria-label={`${chart.title} in ${chart.unit}`}>
        <h3>{chart.title} <small>({chart.unit})</small></h3>
        <p className="ar-chart-scale">Scale: 0–{maximum} {chart.unit}</p>
        <ul>{chart.rows.map(row => <li key={row.name}><strong>{row.name}</strong>{chart.series.map((series, index) => <div className={`ar-chart-series ar-series-${index}`} key={series.key}><span>{series.label}</span><div className="ar-chart-track" aria-hidden="true"><i style={{ width: `${row[series.key] / maximum * 100}%` }} /></div><b>{row[series.key]} <small>{chart.unit}</small></b></div>)}</li>)}</ul>
      </section>
    })}
    {domain === 'imtp' && <dl className="ar-client-summary">{section.summary.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>}
    {measurements.length > 0 && <details className="ar-client-measurements"><summary>Measurements, derivations & comparison notes</summary><dl>{measurements.map(item => <div key={item.factor}><dt>{item.factor}</dt><dd><strong>{item.result}</strong><span>{item.norm} · {item.statusLabel}</span></dd></div>)}</dl></details>}
  </section>
}

function ClientPrintReport({ report, physio }) {
  return <div className="assessment-print-only hidden">
    <h1>Twitch Performance Assessment</h1><p>{clientReportCaveat}</p>
    <p>{report.member.name} · {report.member.sport} · {report.member.position}</p><p>{report.member.assessmentDate} · Performance review: {report.member.coach} · {physio.assessor}</p>
    <h2>Your goal</h2><p>{report.goal}</p>
    <h2>Coach priorities</h2>{report.priorities.map(priority => <section key={priority.id}><h3>{priority.priority}: {priority.title}</h3><p>{priority.description}</p></section>)}
    <h2>Key performance indicators</h2><table><thead><tr>{['Metric','Result','Planned target','Status'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{report.kpis.map(item => <tr key={item.label}><td>{item.label}</td><td>{item.value} {item.unit}</td><td>{item.target}</td><td>{item.statusLabel}</td></tr>)}</tbody></table>
    <h2>Recorded goal checks at this visit</h2><table><thead><tr>{['Measure','Result','Source','Protocol'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{report.recordedChecks.map(check => <tr key={check.evidenceId}><td>{check.label}</td><td>{check.value} {check.unit}</td><td>{check.source}</td><td>{check.protocol}</td></tr>)}</tbody></table>
    <h2>Complete results</h2><table><thead><tr>{['Assessment','Factor','Result','Comparison / planned target','Status'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{report.fullResultsSummary.map((item,index) => <tr key={index}><td>{item.assessment}</td><td>{item.factor}</td><td>{item.result}</td><td>{item.norm}</td><td>{item.statusLabel}</td></tr>)}</tbody></table>
    <h2>Detailed performance measurements</h2>{assessmentDomains.map(item => <section key={item.id}><h3>{report.sections[item.id].title}</h3><SourceTables domain={item.id} report={report} client printable /></section>)}
    <h2>Physio range-of-motion screen</h2><p>{physio.measurementType} · {physio.protocol} · {physio.unit}</p><p>{physio.assessor} · reviewed with {physio.reviewedBy}</p><p>{physio.summary.primaryFinding}</p><p>{physio.summary.programResponse}</p>
    <table><thead><tr>{['Joint','Movement','Right (°)','Left (°)','Difference (°)','Comparison','Status'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead><tbody>{physio.joints.flatMap(joint => joint.movements.map(movement => <tr key={`${joint.id}-${movement.movement}`}><td>{joint.label}</td><td>{movement.movement}</td><td>{movement.right}</td><td>{movement.left}</td><td>{Math.abs(movement.right - movement.left)}</td><td>{movement.reference}</td><td>{movement.status === 'review' ? 'Physio review' : 'Recorded'}</td></tr>))}</tbody></table>
  </div>
}

export default function FullAssessment() {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const { member, today } = useResearch()
  const coach = location.pathname.startsWith('/coach')
  const bundle = coach ? null : memberReports(member, today)
  const report = bundle?.performance || originalPerformanceReport
  const physio = bundle?.physio || originalPhysioReport
  const physioOnly = !coach && location.pathname === physioReportPath
  const library = location.pathname === assessmentReportPath
  const origin = coach ? null : clientPageOrigin(location.state?.returnTo, location.pathname, physioOnly ? physioPath : assessmentPath)
  const back = coach ? '/coach' : origin.path
  const backState = coach ? undefined : { ...location.state?.returnState, restoreScroll: true }
  const [staffTab, setStaffTab] = useState(['summary', 'performance', 'physio'].includes(params.get('section')) ? params.get('section') : 'summary')
  const [staffDomain, setStaffDomain] = useState('bess')
  const [staffView, setStaffView] = useState('charts')
  const [staffJoint, setStaffJoint] = useState('hip')
  const tab = coach ? staffTab : physioOnly ? params.get('view') === 'results' ? 'physio' : 'findings' : ['summary', 'performance', 'physio'].includes(params.get('section')) ? params.get('section') : 'summary'
  const domain = coach ? staffDomain : assessmentDomains.some(item => item.id === params.get('domain')) ? params.get('domain') : 'bess'
  const view = coach ? staffView : params.get('detail') === 'values' ? 'values' : 'charts'
  const jointId = coach ? staffJoint : physio.joints.some(item => item.id === params.get('joint')) ? params.get('joint') : 'hip'
  const selection = patch => setParams(current => {
    const next = new URLSearchParams(current)
    Object.entries(patch).forEach(([key, value]) => next.set(key, value))
    return next
  }, { state: { ...location.state, returnTo: back } })
  const setTab = value => coach ? setStaffTab(value) : selection(physioOnly ? { view: value === 'physio' ? 'results' : 'findings' } : { section: value })
  const setDomain = value => coach ? setStaffDomain(value) : selection({ domain: value })
  const setView = value => coach ? setStaffView(value) : selection({ detail: value })
  const setJointId = value => coach ? setStaffJoint(value) : selection({ joint: value })
  const [about, setAbout] = useState(false)
  if (!coach && !bundle) return <div className="rp-page rp-stack"><Link className="rp-link" to={back} state={backState}><ArrowLeft size={17} />Back to {origin.label}</Link><h1>{member.name.split(' ')[0]}’s assessment</h1><h2>Your report is awaiting assessment</h2><p>Your coach and physio will record the agreed tests and review them with you before a complete report is available.</p><Link className="rp-button" to={physioOnly ? `${physioPath}?view=visit` : `${assessmentPath}?view=visit`}>Arrange my assessment<ArrowRight size={17} /></Link></div>
  const counts = physioCounts(physio)
  const joint = physio.joints.find((item) => item.id === jointId)
  const openDomain = id => {
    if (coach) { setStaffDomain(id); setStaffTab('performance') }
    else selection({ domain: id, section: 'performance' })
  }
  return (
    <div className={`rp-page ar-page assessment-screen${!coach ? ' ar-client' : ''}${library ? ' ar-library' : ''}${physioOnly ? ' ar-physio-library' : ''}`}>
      {coach ? <PrintReport report={report} physio={physio} /> : <ClientPrintReport report={report} physio={physio} />}
      <header className="rp-compact-heading">
        <div className="ar-title"><Link className="rp-icon-button" to={back} state={backState} aria-label={coach ? 'Back from full assessment' : `Back to ${origin.label}`}><ArrowLeft size={20} /></Link><h1>{library ? 'Your report' : physioOnly ? 'Movement report' : 'Assessment'}</h1></div>
        <div className="ar-title"><MethodInfo id={physioOnly || tab === 'physio' ? 'physio' : tab === 'performance' ? report.sections[domain].methodId || assessmentDomainMethods[domain] : 'assessment'} title="Assessment calculation and sources" /><button type="button" className="rp-icon-button ar-print" onClick={() => window.print()} aria-label="Print full assessment or save PDF"><Printer size={21} /></button></div>
      </header>
      {library && <AssessmentNavigation view="report" />}
      {physioOnly && <PhysioNavigation view="report" />}
      <div className="ar-identity"><span className="rp-pill">{coach ? 'Original sample report' : 'Coach + physio review'}</span><strong>{report.member.name}</strong><small>{report.member.assessmentDate} · {report.member.sport}{report.member.position ? ` · ${report.member.position}` : ''}</small></div>
      {!coach && <div className="ar-data-caveat"><p>Illustrative demo results. No matched population norms; personal targets are not clinical cut-offs.</p><details className="ar-science-disclosure"><summary>Full report limitations & data sources</summary><p>{clientReportCaveat}</p></details></div>}
      <nav className="rp-choice-row" aria-label="Full assessment sections">{(physioOnly ? [['findings', 'Findings'], ['physio', 'Joint results']] : [['summary', 'Overview'], ['performance', 'Performance'], ['physio', 'Physio ROM']]).map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}</nav>
      {tab === 'findings' && <section className="rp-card rp-stack">
        <h2>Movement findings</h2><p>{physio.summary.primaryFinding}</p><h3>Recorded training response</h3><p>{physio.summary.programResponse}</p>
        <p className="rp-muted text-sm">{physio.assessor} · reviewed with {physio.reviewedBy}</p>
        <button type="button" className="rp-button" onClick={() => setTab('physio')}>Explore joint measurements <ArrowRight size={16} /></button>
        <button type="button" className="rp-link" onClick={() => setAbout(true)}>How this was assessed <ArrowRight size={16} /></button>
        <Link className="rp-link" to={messagesPath} state={clientJourneyState(location)}>Discuss the findings with Ravi <ArrowRight size={16} /></Link>
      </section>}
      {tab === 'summary' && <div className="ar-overview">
        {!coach && <section className="rp-stack"><h2>{report.priorities[0].title}</h2><p>{report.coachNote}</p><p className="ar-caption">{report.goal}</p></section>}
        <button type="button" className="ar-team" onClick={() => setAbout(true)}><span className="ar-team-icon"><Dumbbell size={18} /><Ruler size={18} /></span><span><strong>Coach + physio</strong><small>Manually prepared & evaluated</small></span><ArrowRight size={17} /></button>
        <div className="ar-overview-grid">
          <button type="button" className="ar-highlight" onClick={() => openDomain('imtp')}><Activity size={21} /><span>Peak force</span><strong>{report.kpis[0].value}<small> {report.kpis[0].unit}</small></strong><div className="ar-reference-bar"><i style={{ width: `${Math.min(100, Number(report.kpis[0].value) / Number.parseFloat(report.kpis[0].target) * 100)}%` }} /></div><small>Report target {report.kpis[0].target}</small></button>
          <button type="button" className="ar-highlight ar-rom-highlight" onClick={() => setTab('physio')}><Ruler size={21} /><span>ROM screen</span><strong>{counts.total}<small> measures</small></strong><div className="ar-dot-grid" aria-hidden="true">{Array.from({ length: counts.total }, (_, index) => <i key={index} className={index < counts.review ? 'review' : ''} />)}</div><small>{counts.review} marked for physio review</small></button>
        </div>
        <section className="ar-domains"><h2>Explore all test domains</h2><div>{assessmentDomains.map((item, index) => <button type="button" key={item.id} onClick={() => openDomain(item.id)}><span aria-hidden="true">{index + 1}</span>{item.label}</button>)}</div></section>
        <button type="button" className="rp-secondary ar-print-action" onClick={() => window.print()}><Printer size={17} /> Print / save complete PDF</button>
        <p className="ar-caption">{coach ? 'Sample values; not your personal results.' : 'Your dated assessment snapshot. Planned targets are not population cut-offs; results do not change your plan automatically.'}</p>
      </div>}
      {tab === 'performance' && <div className="ar-performance">
        <label className="rp-field">Test domain<select className="rp-input" value={domain} onChange={(event) => setDomain(event.target.value)}>{assessmentDomains.map((item) => <option key={item.id} value={item.id}>{report.sections[item.id].title || item.fullLabel}</option>)}</select></label>
        <nav className="rp-choice-row" aria-label="Performance detail view"><button type="button" aria-pressed={view === 'charts'} onClick={() => setView('charts')}>Visuals</button><button type="button" aria-pressed={view === 'values'} onClick={() => setView('values')}>All source values</button></nav>
        <div className="ar-domain-detail" key={`${report.member.id}-${domain}-${view}`}>{view === 'charts' ? coach ? <AssessmentDomain id={domain} report={report} /> : <ClientAssessmentDomain domain={domain} report={report} /> : <SourceTables domain={domain} report={report} client={!coach} />}</div>
      </div>}
      {tab === 'physio' && <div className="ar-physio">
        <div className="ar-joint-picker"><BodyMap joint={jointId} /><div><p className="ar-caption">Choose a joint · active ROM</p><nav aria-label="Physio joint">{physio.joints.map((item) => <button type="button" key={item.id} aria-pressed={jointId === item.id} onClick={() => setJointId(item.id)}>{item.label}{item.movements.some((movement) => movement.status === 'review') && <span aria-label="Contains a review flag">•</span>}</button>)}</nav></div></div>
        <div className="ar-measure-header"><h2>{joint.label}</h2><span><i className="ar-right-key" />Right <i className="ar-left-key" />Left · degrees</span></div>
        {!coach && <p className="ar-caption">Bars start at 0 and share a scale within each joint. Labels identify each side; review flags are team observations, not a normative range.</p>}
        <div className="ar-movements" role="region" aria-label={`${joint.label} movement measurements`} tabIndex={0}>{joint.movements.map((movement) => {
          const maximum = coach ? Math.max(1, movement.right, movement.left, ...(movement.reference.match(/\d+(?:\.\d+)?/g) || []).map(Number)) : Math.max(1, ...joint.movements.flatMap(item => [item.right, item.left]))
          return <article className="ar-movement" key={movement.movement}><div><strong>{movement.movement}</strong><small>{movement.reference}{/\d/.test(movement.reference) ? '°' : ''}{movement.status === 'review' ? ' · Review flagged' : movement.status === 'within' ? ' · Within reference' : ' · Recorded'}</small>{!coach && <small>Side difference: {Math.abs(movement.right - movement.left)}° · scale 0–{maximum}°</small>}</div><div className="ar-lr-bars" aria-label={`Right ${movement.right} degrees, left ${movement.left} degrees; difference ${Math.abs(movement.right - movement.left)} degrees`}><span>{!coach && <em>R</em>}<i aria-hidden="true" style={{ width: `${movement.right / maximum * 100}%` }} /><b>{movement.right}°</b></span><span>{!coach && <em>L</em>}<i aria-hidden="true" style={{ width: `${movement.left / maximum * 100}%` }} /><b>{movement.left}°</b></span></div></article>
        })}</div>
        <div className="rp-method-link"><button type="button" className="ar-physio-note" onClick={() => setAbout(true)}><UserRound size={17} /> Physio interpretation & protocol <ArrowRight size={16} /></button><MethodInfo id="physio" /></div>
      </div>}
      <DetailSheet open={about} onClose={() => setAbout(false)} title="Assessment team & process">
        <h3>Who evaluates it today?</h3>
        <div className="rp-menu-row"><Dumbbell size={22} /><div><strong>{report.member.coach} · Coach</strong><small>Performance assessment and training priorities</small></div></div>
        <div className="rp-menu-row"><Ruler size={22} /><div><strong>{physio.assessor}</strong><small>Movement assessment · reviewed with {physio.reviewedBy}</small></div></div>
        <p>{coach ? 'These are the original manually prepared example reports.' : `Your review was recorded on ${report.member.assessmentDate}.`} Review flags and recorded observations are not automatic diagnoses or clearance.</p>
        <h3>Physio findings</h3><p>{physio.summary.primaryFinding}</p><p>{physio.summary.programResponse}</p>
        <p><strong>Protocol:</strong> {physio.protocol} · {physio.measurementType} · {physio.unit}</p>
        {coach && <><h3>Calculation roadmap</h3>
        <ol className="ar-process"><li><ClipboardCheck size={18} /><span><strong>Today</strong>Coach + physio calculate and evaluate</span></li><li><Activity size={18} /><span><strong>Future</strong>Backend calculates; team interpretation stays explicit</span></li></ol>
        <p>The prototype displays saved sample measurements. No backend calculation service is connected.</p></>}
        <p>Printing includes every domain, its test-selection notes and all 26 ROM measurements, regardless of the open screen.</p>
      </DetailSheet>
    </div>
  )
}
