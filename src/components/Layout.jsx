import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/** Every page sits in here. New pages start at the top; going back returns to where you were. */
export default function Layout({ children }) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const positions = useRef({})
  const currentKey = useRef(location.key)

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    const remember = () => {
      positions.current[currentKey.current] = window.scrollY
    }
    window.addEventListener('scroll', remember, { passive: true })
    return () => window.removeEventListener('scroll', remember)
  }, [])

  useLayoutEffect(() => {
    currentKey.current = location.key
    const saved = positions.current[location.key] ?? 0
    window.scrollTo(0, navigationType === 'POP' ? saved : 0)
  }, [location.key, navigationType])

  return <div className="min-h-dvh bg-page">{children}</div>
}
