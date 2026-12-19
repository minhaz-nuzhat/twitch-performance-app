import { Link, useLocation } from 'react-router-dom'
import { assessmentPath } from './assessmentJourney'
import './assessmentProduct.css'

export default function AssessmentNavigation({ view, pathFor }) {
  const location = useLocation()
  const state = view === 'report' && location.state?.returnTo?.split('?')[0] === assessmentPath ? location.state.returnState : location.state
  return <nav className="ap-product-nav" aria-label="Assessment pages">{[['overview', 'Overview'], ['results', 'Results'], ['history', 'History'], ['visit', 'Your visit']].map(([id, label]) => <Link key={id} to={pathFor ? pathFor(id) : `${assessmentPath}?view=${id}`} state={state} aria-current={view === id ? 'page' : view === 'report' && id === 'results' ? 'location' : undefined}>{label}</Link>)}</nav>
}
