import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { createResearchState, isResearchState, localDate, RESEARCH_STORAGE_KEY, researchReducer } from './model'

const ResearchContext = createContext(null)

function restore() {
  try {
    const stored = localStorage.getItem(RESEARCH_STORAGE_KEY)
    if (!stored) return { state: createResearchState(), error: '' }
    const parsed = JSON.parse(stored)
    if (!isResearchState(parsed)) throw new Error('The saved prototype uses an unsupported format.')
    return { state: parsed, error: '' }
  } catch (error) {
    return { state: createResearchState(), error: `Saved research state could not be restored. A fresh in-memory demo is shown. ${error.message}` }
  }
}

export function ResearchProvider({ children }) {
  const { user } = useAuth()
  const [initial] = useState(restore)
  const [state, setState] = useState(initial.state)
  const [storageError, setStorageError] = useState(initial.error)
  const current = useRef(state)
  useEffect(() => {
    const sync = (event) => {
      if (event.key !== RESEARCH_STORAGE_KEY) return
      try {
        const next = event.newValue ? JSON.parse(event.newValue) : createResearchState()
        if (!isResearchState(next)) throw new Error('Unsupported prototype state.')
        current.current = next
        setState(next)
        setStorageError('')
      } catch (error) {
        setStorageError(`Another tab changed the prototype, but its saved state could not be read. ${error.message}`)
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const dispatch = useCallback((action) => {
    const next = researchReducer(current.current, action)
    try {
      localStorage.setItem(RESEARCH_STORAGE_KEY, JSON.stringify(next))
      setStorageError('')
    } catch (error) {
      setStorageError(`Changes are only saved in this tab and may be lost on refresh. ${error.message}`)
    }
    current.current = next
    setState(next)
  }, [])

  const resetAll = () => dispatch({ type: 'RESET_ALL', today: localDate() })
  const member = state.members[user?.demoPersonaId] || null
  return (
    <ResearchContext.Provider value={{ state, member, members: Object.values(state.members), dispatch, today: state.today, storageError, resetAll }}>
      {children}
    </ResearchContext.Provider>
  )
}

export function useResearch() {
  const value = useContext(ResearchContext)
  if (!value) throw new Error('Research views require ResearchProvider.')
  return value
}
