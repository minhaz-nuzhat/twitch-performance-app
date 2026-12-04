import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Info } from 'lucide-react'
import clsx from 'clsx'
import { DetailSheet } from './DetailSheet'
import StudyReferences from './StudyReferences'

export function InfoTooltip({ text, size = 16, title = 'More information', className, children, referenceIds = [] }) {
  const [open, setOpen] = useState(false)
  if (!text && !children) return null
  return (
    <span className={clsx('inline-flex items-center shrink-0', className)}>
      <button type="button" className="rp-info-trigger" onClick={event => { event.stopPropagation(); setOpen(true) }} aria-label={title} aria-haspopup="dialog" aria-expanded={open}>
        <Info size={size} aria-hidden="true" />
      </button>
      {typeof document !== 'undefined' && createPortal(<DetailSheet open={open} onClose={() => setOpen(false)} title={title}>
        {text && <p>{text}</p>}
        {children}
        {referenceIds.length > 0 && <section><h3>Related research</h3><StudyReferences ids={referenceIds} /></section>}
        {!children && referenceIds.length === 0 && <p className="rp-muted text-xs">No validated source or scoring specification is attached to this prototype measure. Do not treat it as a clinical result or a published norm.</p>}
      </DetailSheet>, document.body)}
    </span>
  )
}
