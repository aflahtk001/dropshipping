import { useId } from 'react'
import Overlay from './Overlay'
import { useClosing } from './Presence'
import Spinner from './Spinner'

/**
 * A question in a box in the middle of the screen, on every screen size. Put it inside <Presence>.
 * `danger` colours it red, for things that can't be undone. While `busy` it can't be closed.
 */
export default function ConfirmDialog({ icon: Icon, title, children, danger, confirm, busyLabel, cancel, busy, error, onConfirm, onClose }) {
  const closing = useClosing()
  const id = useId()
  const dismiss = () => !busy && onClose()
  return (
    <Overlay
      onClose={dismiss}
      role="alertdialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      className="items-center justify-center p-5"
      panelClass={`max-h-full w-full max-w-sm items-center overflow-y-auto rounded-[28px] p-6 text-center ${closing ? 'animate-pop-out' : 'animate-pop-in'}`}
    >
      <span className={`grid size-16 shrink-0 animate-icon-in place-items-center rounded-full ${danger ? 'bg-danger/10 text-danger' : 'bg-surface text-ink'}`}>
        <Icon weight="duotone" className="size-8" aria-hidden />
      </span>
      <h2 id={`${id}-title`} className="mt-4 text-xl font-bold text-balance">{title}</h2>
      <p id={`${id}-text`} className="mt-1.5 max-w-full text-[15px] leading-relaxed text-pretty break-words text-muted">{children}</p>
      {error && <p role="alert" className="mt-3 animate-shake text-sm font-medium text-danger">{error}</p>}
      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        <button onClick={dismiss} disabled={busy} className="pill min-h-13 border border-line bg-white px-3">{cancel}</button>
        <button onClick={onConfirm} disabled={busy} className={`pill min-h-13 px-3 text-white ${danger ? 'bg-danger' : 'bg-ink'}`}>
          {busy ? <><Spinner /> {busyLabel}</> : confirm}
        </button>
      </div>
    </Overlay>
  )
}
