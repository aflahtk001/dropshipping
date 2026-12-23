import { XIcon } from '@phosphor-icons/react'
import Overlay from './Overlay'
import { useClosing } from './Presence'

// Phones get a sheet from the bottom. Larger screens get a centred box, a wider one, or a panel on the right.
const PLACE = {
  dialog: 'md:items-center md:justify-center md:p-8',
  wide: 'md:items-center md:justify-center md:p-8',
  side: 'md:items-end',
}
const PANEL = {
  dialog: 'md:max-h-full md:w-full md:max-w-md md:rounded-[28px] md:pb-2',
  wide: 'md:max-h-full md:w-full md:max-w-3xl md:rounded-[28px] md:pb-2',
  side: 'md:h-full md:max-h-none md:w-105 md:rounded-none',
}

/** A pop-up with a title and a close button. Put it inside <Presence> so it can animate out. */
export default function Drawer({ title, onClose, variant = 'dialog', children }) {
  const closing = useClosing()
  const motion = closing
    ? `animate-sheet-out ${variant === 'side' ? 'md:animate-panel-out' : 'md:animate-pop-out'}`
    : `animate-sheet-in ${variant === 'side' ? 'md:animate-panel-in' : 'md:animate-pop-in'}`
  return (
    <Overlay
      onClose={onClose}
      role="dialog"
      aria-label={title}
      className={`flex-col justify-end ${PLACE[variant]}`}
      panelClass={`max-h-[80%] rounded-t-[28px] ${PANEL[variant]} ${motion}`}
    >
      <div className="flex items-center justify-between py-3 pr-3 pl-5">
        <h2 className="text-lg font-bold">{title}</h2>
        <button onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-full bg-surface transition hover:bg-line active:scale-90">
          <XIcon weight="bold" className="size-5" />
        </button>
      </div>
      <div data-scroll className="no-scrollbar overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {children}
      </div>
    </Overlay>
  )
}
