import { Link, useLocation } from 'react-router-dom'
import { Activity, Archive, ArrowRight, BookOpen, ClipboardList } from 'lucide-react'
import { clientJourneyState } from './navigation'
import ClientBackLink from './ClientBackLink'

const destinations = [
  { title: 'Data & AI insights', description: 'Results, radar, dimension explanations & score history', path: '/experience/performance', icon: Activity },
  { title: 'My measurements', description: 'Body & performance numbers, trends & history', path: '/experience/evidence', icon: Activity },
  { title: 'Full assessment', description: 'Your complete coach + physio report and PDF', path: '/experience/assessment/report', icon: ClipboardList },
  { title: 'Studies & methods', description: 'Grouped papers, calculations & their limits', path: '/experience/progress/studies', icon: BookOpen },
  { title: 'Source examples', description: 'Preserved original profile, dimension matrix & score datasets', path: '/experience/progress/science/original', icon: Archive },
]

export default function DataScience() {
  const location = useLocation()
  return <div className="rp-page rp-stack rp-task-page">
    <header>
      <ClientBackLink fallback="/experience/progress" />
      <h1>Data & science</h1>
    </header>
    <p className="rp-muted text-sm">Explore your data and the science behind your plan.</p>
    <nav className="rp-stack" aria-label="Data and science destinations">
      {destinations.map(({ title, description, path, icon: Icon }) => <Link key={path} className="rp-menu-row" to={path} state={clientJourneyState(location)}>
        <Icon size={23} className="shrink-0" aria-hidden="true" />
        <span className="flex-1 min-w-0"><strong>{title}</strong><small>{description}</small></span>
        <ArrowRight size={18} className="shrink-0" aria-hidden="true" />
      </Link>)}
    </nav>
  </div>
}
