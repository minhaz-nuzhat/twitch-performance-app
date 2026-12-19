import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

export function DetailSheet({ open, onClose, title, children, placement = 'bottom' }) {
  const dialog = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const element = dialog.current
    if (open && !element.open) element.showModal()
    if (!open && element.open) element.close()
    return () => { if (element.open) element.close() }
  }, [open])
  return (
    <dialog ref={dialog} className={`rp-sheet${placement === 'side' ? ' is-side' : ''}`} aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); onClose() }}
      onClick={event => { event.stopPropagation(); if (event.target === event.currentTarget) onClose() }}>
      <div className="rp-sheet-panel">
        <header className="rp-sheet-heading"><h2 id={titleId}>{title}</h2><button type="button" className="rp-icon-button" onClick={onClose} aria-label={`Close ${title}`}><X size={21} /></button></header>
        <div className="rp-sheet-body">{children}</div>
      </div>
    </dialog>
  )
}
