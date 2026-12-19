import { Link, useLocation } from 'react-router-dom'
import { guidancePath } from './coachingJourney'
import { messagesPath } from './navigation'
import './coachingProduct.css'

export default function CoachingNavigation({ view, returnTo }) {
  const location = useLocation()
  return <nav className="cg-navigation" aria-label="Coaching pages">
    {[[guidancePath, 'Guidance'], [messagesPath, 'Conversation']].map(([path, label]) => <Link key={path} to={path} state={{ ...location.state, returnTo }} aria-current={view === path ? 'page' : undefined}>{label}</Link>)}
  </nav>
}
