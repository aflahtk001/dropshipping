import { useEffect, useRef } from 'react'
import { useClosing } from './Presence'

/** The shared base of every pop-up: dimmed page, focus kept inside, Escape and a tap outside close it. */
export default function Overlay({ onClose, className, panelClass, children, ...panelProps }) {
  const closing = useClosing()
  const root = useRef(null)
  const panel = useRef(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    if (closing) return
    const opener = document.activeElement
    panel.current.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab') return
      const items = panel.current.querySelectorAll('a[href], button:not([disabled]), input')
      const [first, last] = [items[0], items[items.length - 1]]
      if (e.shiftKey && [first, panel.current].includes(document.activeElement)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    // The page behind stays still when the mouse wheel is used here.
    const onWheel = (e) => {
      const box = e.target.closest('[data-scroll]')
      if (!box || box.scrollHeight <= box.clientHeight) e.preventDefault()
    }
    const area = root.current
    area.addEventListener('wheel', onWheel, { passive: false })
    document.addEventListener('keydown', onKey)
    return () => {
      area.removeEventListener('wheel', onWheel)
      document.removeEventListener('keydown', onKey)
      opener?.focus?.({ preventScroll: true })
    }
  }, [closing])

  return (
    <div ref={root} inert={closing} className={`fixed inset-0 z-50 flex ${className}`}>
      <div
        className={`absolute inset-0 touch-none bg-black/45 backdrop-blur-[3px] ${closing ? 'animate-fade-out' : 'animate-fade-in'}`}
        onClick={onClose}
      />
      <div ref={panel} aria-modal="true" tabIndex={-1} className={`relative flex flex-col bg-page shadow-2xl shadow-black/25 outline-none ${panelClass}`} {...panelProps}>
        {children}
      </div>
    </div>
  )
}
