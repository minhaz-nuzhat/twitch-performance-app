import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getDemoPersona } from '../../data/demoPersonas'

export default function PrototypeBar() {
  const { user } = useAuth()
  const persona = getDemoPersona(user?.demoPersonaId)

  return (
    <div className="border-b border-tp-border bg-tp-surface px-4 lg:px-6 py-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
      <p className="text-tp-soft">{persona ? `${persona.title} demo` : 'Frontend demo'} · Shared sample content</p>
      <Link to={persona ? '/experience/progress/science' : '/'} className="min-h-11 inline-flex items-center text-tp-white underline underline-offset-4">{persona ? 'Back to Data & science' : 'Prototype home'}</Link>
    </div>
  )
}
