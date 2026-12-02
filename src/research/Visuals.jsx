import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

export function DetailSheet({ open, onClose, title, children }) {
  const dialog = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const element = dialog.current
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
    return () => { if (element.open) element.close() }
  }, [open])
  return (
    <dialog ref={dialog} className="rp-sheet" aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="rp-sheet-panel">
        <header className="rp-sheet-heading"><h2 id={titleId}>{title}</h2><button type="button" className="rp-icon-button" onClick={onClose} aria-label={`Close ${title}`}><X size={21} /></button></header>
        <div className="rp-sheet-body">{children}</div>
      </div>
    </dialog>
  )
}

export function ProgressRing({ value, max, label, detail, size = 96 }) {
  const valid = Number.isFinite(value) && Number.isFinite(max) && max > 0
  const fraction = valid ? Math.max(0, Math.min(1, value / max)) : 0
  const circumference = 2 * Math.PI * 40
  return (
    <figure className="rp-ring" style={{ '--ring-size': `${size}px` }} aria-label={`${label}: ${valid ? `${value} of ${max}` : 'Not set'}${detail ? `. ${detail}` : ''}`}>
      <div className="rp-ring-dial">
        <svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="40" fill="none" stroke="var(--rp-border)" strokeWidth="7" /><circle cx="48" cy="48" r="40" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - fraction)} transform="rotate(-90 48 48)" /></svg>
        <strong aria-hidden="true">{valid ? value : '—'}{valid && <small>/{max}</small>}</strong>
      </div>
      <figcaption><span>{label}</span>{detail && <small>{detail}</small>}</figcaption>
    </figure>
  )
}

export function MetricBars({ baseline, current, target, unit = '', label, higherIsBetter }) {
  const entries = [['Baseline', baseline], ['Current', current], ['Target', target]]
  const maximum = Math.max(1, ...entries.map(([, value]) => Number.isFinite(value) ? Math.abs(value) : 0))
  return (
    <figure className="rp-comparison" aria-label={`${label}. ${entries.map(([name, value]) => `${name}: ${Number.isFinite(value) ? `${value} ${unit}` : 'not recorded'}`).join('. ')}`}>
      <div className="rp-comparison-bars" aria-hidden="true">
        {entries.map(([name, value]) => <div key={name} className={`rp-comparison-row ${name.toLowerCase()}`}><span>{name}</span><div className="rp-comparison-track"><i style={{ width: `${Number.isFinite(value) ? Math.abs(value) / maximum * 100 : 0}%` }} /></div><strong>{Number.isFinite(value) ? value : '—'} <small>{unit}</small></strong></div>)}
      </div>
      <figcaption>{typeof higherIsBetter === 'boolean' ? `${higherIsBetter ? 'Higher' : 'Lower'} is the intended direction` : 'Recorded values and planned target'}</figcaption>
    </figure>
  )
}
