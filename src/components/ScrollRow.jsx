import { useRef } from 'react'

/** Horizontal scroller. Touch scrolls natively; a mouse can drag it. */
export default function ScrollRow({ ref, className = '', children, ...props }) {
  const own = useRef(null)
  const row = ref ?? own
  const drag = useRef(null)

  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, left: row.current.scrollLeft, moved: false }
    const move = (ev) => {
      const dx = ev.clientX - drag.current.x
      if (Math.abs(dx) > 5) drag.current.moved = true
      if (drag.current.moved) row.current.scrollLeft = drag.current.left - dx
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', () => window.removeEventListener('pointermove', move), { once: true })
  }

  // A drag that ends on a card or button should not also click it.
  const onClickCapture = (e) => {
    if (!drag.current?.moved) return
    drag.current = null
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <div
      ref={row}
      className={`no-scrollbar flex overflow-x-auto ${className}`}
      onPointerDown={onPointerDown}
      onClickCapture={onClickCapture}
      onDragStart={(e) => e.preventDefault()}
      {...props}
    >
      {children}
    </div>
  )
}
