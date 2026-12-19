import { Link, useLocation } from 'react-router-dom'
import { InfoTooltip } from '../components/ui/InfoTooltip'
import { scienceMethods } from './scienceMethods'
import { clientJourneyState } from './navigation'

export default function MethodInfo({ id, title }) {
  const location = useLocation()
  const coach = location.pathname.startsWith('/coach')
  const returnState = coach ? undefined : clientJourneyState(location)
  const method = scienceMethods.find(item => item.id === id)
  if (!method) throw new Error('Choose a documented calculation method.')
  return <InfoTooltip title={title || `About ${method.title.toLowerCase()}`} text={method.summary} referenceIds={method.referenceIds}>
    <h3>Calculation / method</h3><p>{method.formula}</p>
    <h3>Limits</h3><p>{method.limits}</p>
    <h3>Source status</h3><p>{method.source}</p>
    <Link className="rp-secondary" to={`${coach ? '/coach/studies' : '/experience/progress/studies'}?method=${method.id}`} state={returnState}>Open Studies & methods</Link>
    <Link className="rp-link" to={`${coach ? '/coach/studies' : '/experience/progress/studies'}?view=papers`} state={returnState}>Browse all research papers</Link>
  </InfoTooltip>
}
