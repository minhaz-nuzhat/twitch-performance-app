import { Link, NavLink, useLocation } from 'react-router-dom'
import { trainingPaths } from './trainingProduct'
import './trainingProduct.css'

export default function TrainingNavigation() {
  const { pathname, state } = useLocation()
  const overview = pathname === trainingPaths.home ? 'page' : pathname === trainingPaths.session ? 'location' : undefined
  return <nav className="tp-product-nav" aria-label="Training pages">
    <Link to={trainingPaths.home} state={state} aria-current={overview}>Overview</Link><NavLink to={trainingPaths.plan} state={state}>My plan</NavLink>
    <NavLink to={trainingPaths.calendar} state={state}>Calendar</NavLink><NavLink to={trainingPaths.history} state={state}>History</NavLink>
  </nav>
}
