import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react'
import { scienceMethods } from './scienceMethods'
import { scientificReferences } from '../data/scientificReferences'
import StudyReferences from '../components/ui/StudyReferences'
import { scienceGroups } from './mobileTasks'
import { dataSciencePath } from './navigation'
import ClientBackLink from './ClientBackLink'

export default function Studies() {
  const location = useLocation()
  const coach = location.pathname.startsWith('/coach')
  const [params, setParams] = useSearchParams()
  const selected = scienceMethods.find(item => item.id === params.get('method'))
  const group = scienceGroups.find(item => selected ? item.methods.includes(selected.id) : item.id === params.get('group'))
  const papers = params.get('view') === 'papers'
  const methods = group ? scienceMethods.filter(item => group.methods.includes(item.id)) : []
  const ids = [...new Set((selected ? [selected] : methods).flatMap(item => item.referenceIds))]
  const update = next => setParams(next, { state: location.state })
  const select = (method, showPapers = papers) => update({ group: group.id, ...(method ? { method } : {}), ...(showPapers ? { view: 'papers' } : {}) })
  return <div className="rp-page rp-stack rp-task-page">
    <header className="rp-compact-heading"><div>{coach ? <Link className="rp-link text-sm" to="/coach"><ArrowLeft size={17} /> Coach workspace</Link> : <ClientBackLink fallback={dataSciencePath} />}<h1>Studies & methods</h1></div><BookOpen size={25} aria-hidden="true" /></header>
    {(params.get('method') && !selected || params.get('group') && !group) && <p role="status" className="rp-error">That topic is not available. Choose a group below.</p>}
    {!group ? <>
      <p className="rp-muted text-sm">{scientificReferences.length} papers and guidelines, grouped by what you want to understand.</p>
      <div className="rp-topic-grid">{scienceGroups.map(item => <button key={item.id} type="button" className="rp-topic-tile" onClick={() => update({ group: item.id, ...(papers ? { view: 'papers' } : {}) })}><BookOpen size={23} aria-hidden="true" /><strong>{item.title}</strong><small>{item.detail}</small><ArrowRight size={16} aria-hidden="true" /></button>)}</div>
      <p className="rp-muted text-xs">A curated starting library, not a systematic review. Papers support specific methods, not every sample target or score.</p>
    </> : <>
      <button type="button" className="rp-link text-sm" onClick={() => update(papers ? { view: 'papers' } : {})}><ArrowLeft size={16} /> All topics</button>
      <h2>{group.title}</h2>
      <nav className="rp-choice-row" aria-label="Science library view"><button type="button" aria-pressed={!papers} onClick={() => select(selected?.id, false)}>Methods</button><button type="button" aria-pressed={papers} onClick={() => select(selected?.id, true)}>Papers ({ids.length})</button></nav>
      <label className="rp-field">Method<select className="rp-input" value={selected?.id || ''} onChange={event => select(event.target.value)}><option value="">All methods in this group</option>{methods.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      {papers ? ids.length ? <StudyReferences ids={ids} /> : <p className="rp-notice">No paper is attached to these display rules or prototype scores. Read the source status; they are not validated clinical measures.</p> : selected ? <article className="rp-card rp-stack">
        <h2>{selected.title}</h2><p>{selected.summary}</p>
        <h3>Calculation / method</h3><p>{selected.formula}</p>
        <h3>Limits</h3><p>{selected.limits}</p>
        <h3>Source status</h3><p>{selected.source}</p>
        {ids.length > 0 && <section><h3>Related research</h3><StudyReferences ids={ids} /></section>}
      </article> : <div className="rp-stack">{methods.map(item => <button type="button" key={item.id} className="rp-menu-row text-left" onClick={() => select(item.id, false)}><span className="flex-1"><strong>{item.title}</strong><small>Method, limits & sources</small></span><ArrowRight size={17} /></button>)}</div>}
    </>}
  </div>
}
