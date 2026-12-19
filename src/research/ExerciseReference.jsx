import { Link } from 'react-router-dom'
import { ArrowUpRight, PlayCircle } from 'lucide-react'
import { DetailSheet } from './Visuals'

export default function ExerciseReference({ entry, onClose, context, inWorkout = false, returnLabel = 'Back to my set' }) {
  return <DetailSheet open={Boolean(entry)} onClose={onClose} title={entry?.name || 'Exercise guide'}>
    {entry && <>
      <p className="rp-muted text-sm">{context || (entry.inSession ? 'In your current session' : 'Library reference only')}</p>
      {entry.instructions ? <><h3>Coach's cues</h3><p>{entry.instructions}</p></> :
        <p>Ask your coach which setup and variation fit your plan. This reference does not prescribe sets or loads.</p>}
      {entry.video.url ? <>
        <a className="rp-button" href={entry.video.url} target="_blank" rel="noopener noreferrer"><PlayCircle size={20} /> Watch demo on YouTube <ArrowUpRight size={18} /></a>
        <p className="rp-muted text-sm">{entry.videoSource}. Opens in a new tab. Playback and the exact variation still need checking with your coach; this is not a gym-coach recording.</p>
      </> : <>
        <p className="rp-notice">{entry.video.status === 'unsupported' ? 'The attached link is not a supported YouTube video URL. Ask your coach to correct it.' : 'No video is attached for this exact variation. Ask your coach for a demonstration or an exercise-specific link.'}</p>
        <Link className="rp-link" to="/experience/coach">Ask my coach</Link>
      </>}
      {inWorkout ? <button className="rp-secondary" type="button" onClick={onClose}>{returnLabel}</button> :
        <Link className="rp-secondary" to="/experience/training">Return to my workout</Link>}
      <p className="rp-muted text-xs">Your actual entries, selected set and rest deadline stay saved while you view a reference.</p>
    </>}
  </DetailSheet>
}
