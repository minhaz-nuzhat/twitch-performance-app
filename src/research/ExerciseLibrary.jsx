import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, PlayCircle } from 'lucide-react'
import { useResearch } from './ResearchContext'
import { exerciseLibrary } from './exerciseReferences'
import { DetailSheet } from './Visuals'

export default function ExerciseLibrary() {
  const { member } = useResearch()
  const finished = ['completed', 'partial'].includes(member.workout.status)
  const program = member.workout.snapshot || (!finished && member.hasPlan ? member.program : null)
  const entries = exerciseLibrary(program)
  const [params, setParams] = useSearchParams()
  const selectedKey = params.get('exercise')
  const selected = entries.find(item => item.key === selectedKey)
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState(program ? 'session' : 'all')
  const visible = entries.filter(item => (scope === 'all' || item.inSession) && `${item.name} ${item.category}`.toLowerCase().includes(query.trim().toLowerCase()))
  const close = () => setParams({}, { replace: true })
  return <div className="rp-page rp-stack">
    <header><Link className="rp-link" to="/experience/training"><ArrowLeft size={17} /> Back to workout</Link><h1>Exercise library</h1><p className="rp-muted text-sm">Technique references, not extra exercises to complete.</p></header>
    <label className="rp-field">Find an exercise<input className="rp-input" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Exercise or body area" /></label>
    <label className="rp-field">Show exercises<select className="rp-input" value={scope} onChange={event => setScope(event.target.value)}>{program && <option value="session">This session</option>}<option value="all">All library exercises</option></select></label>
    {selectedKey && !selected && <p role="status" className="rp-notice">That exercise reference is not available. Your workout has not changed.</p>}
    <div className="rp-stack !gap-2">{visible.map(item => <button key={item.key} type="button" className="rp-menu-row text-left" onClick={() => setParams({ exercise: item.key })}><PlayCircle size={24} aria-hidden="true" /><span className="flex-1"><strong>{item.name}</strong><small>{item.inSession ? 'In your session' : item.category} · {item.video.status === 'available' ? 'External demo' : 'Video not available'}</small></span><ArrowUpRight size={18} aria-hidden="true" /></button>)}</div>
    {!visible.length && <p role="status" className="rp-empty">No exercises match. Try another name or browse all library exercises.</p>}
    <DetailSheet open={Boolean(selected)} onClose={close} title={selected?.name || 'Exercise reference'}>
      {selected && <>
        <p className="rp-pill">{selected.inSession ? 'In your current session' : 'Library reference only'}</p>
        {selected.instructions ? <><h3>Your coach's instructions</h3><p>{selected.instructions}</p></> : <p>Ask your coach which setup and variation fit your plan. This catalog does not prescribe sets or loads.</p>}
        {selected.video.url ? <><a className="rp-button" href={selected.video.url} target="_blank" rel="noopener noreferrer">Watch external demo on YouTube <ArrowUpRight size={18} /></a><p className="rp-muted text-sm">An existing third-party reference link, not a recording by your gym coach. Opens in a new tab; your logged sets and rest deadline stay saved.</p></> : <p className="rp-notice">{selected.video.status === 'unsupported' ? 'The attached video link is unsupported. Ask your coach for a valid YouTube reference.' : 'No video is attached for this exact exercise. Ask your coach for an in-person demonstration.'}</p>}
        <Link className="rp-secondary" to="/experience/training">Return to my workout</Link>
      </>}
    </DetailSheet>
  </div>
}
