import { Link } from 'react-router-dom'
import { Activity, Archive, ArrowLeft, ArrowRight, BookOpen, ClipboardList } from 'lucide-react'
import { dataSciencePath } from './navigation'

const destinations = [
  { title: 'My measurements', description: 'Body & performance numbers, trends & history', path: '/experience/evidence', icon: Activity },
  { title: 'Full assessment', description: 'Printable coach + physio sample report', path: '/experience/assessment', icon: ClipboardList },
  { title: 'Studies & methods', description: 'Grouped papers, calculations & their limits', path: '/experience/progress/studies', icon: BookOpen },
  { title: 'Original data', description: 'Preserved profile, dimension matrix & score history samples', path: '/experience/progress/science/original', icon: Archive },
]

export default function DataScience() {
  return <div className="rp-page rp-stack rp-task-page">
    <header>
      <Link className="rp-link text-sm" to="/experience/progress"><ArrowLeft size={17} aria-hidden="true" /> Progress</Link>
      <h1>Data & science</h1>
    </header>
    <p className="rp-muted text-sm">Explore your data and the science behind your plan.</p>
    <nav className="rp-stack" aria-label="Data and science destinations">
      {destinations.map(({ title, description, path, icon: Icon }) => <Link key={path} className="rp-menu-row" to={path} state={{ returnTo: dataSciencePath }}>
        <Icon size={23} className="shrink-0" aria-hidden="true" />
        <span className="flex-1 min-w-0"><strong>{title}</strong><small>{description}</small></span>
        <ArrowRight size={18} className="shrink-0" aria-hidden="true" />
      </Link>)}
    </nav>
  </div>
}
