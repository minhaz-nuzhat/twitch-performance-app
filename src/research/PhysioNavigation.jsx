import { Link, useLocation } from 'react-router-dom'
import { physioPath } from './physioJourney'
import './physioProduct.css'

export default function PhysioNavigation({ view, state }) {
  const location = useLocation()
  const returnState = view === 'report' && location.state?.returnTo?.split('?')[0] === physioPath ? location.state.returnState : state || location.state
  return <nav className="ps-product-nav" aria-label="Physio pages">{[['overview', 'Overview'], ['visit', 'Your visit'], ['reports', 'Reports']].map(([id, label]) => <Link key={id} state={returnState} to={`${physioPath}?view=${id}`} aria-current={view === id ? 'page' : view === 'report' && id === 'reports' ? 'location' : undefined}>{label}</Link>)}</nav>
}
