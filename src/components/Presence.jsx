import { createContext, useContext, useEffect, useReducer, useRef } from 'react'
import { EXIT_MS } from '../lib/motion'

const ClosingContext = createContext(false)

/** True while the surrounding Presence is animating its child out. */
export const useClosing = () => useContext(ClosingContext)

/** Keeps its child on screen for a moment after it is taken away, so it can animate out. */
export default function Presence({ children }) {
  const last = useRef(null)
  const [, rerender] = useReducer((n) => n + 1, 0)
  if (children) last.current = children
  const closing = !children && !!last.current

  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(() => {
      last.current = null
      rerender()
    }, EXIT_MS)
    return () => clearTimeout(timer)
  }, [closing])

  return <ClosingContext value={closing}>{last.current}</ClosingContext>
}
