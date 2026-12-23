import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { CheckIcon } from '@phosphor-icons/react'
import Presence, { useClosing } from '../components/Presence'

const ToastContext = createContext(null)

/** toast('Product added.') or toast('Removed.', { icon, action: { label: 'Undo', run } }) */
export const useToast = () => useContext(ToastContext)

function Toast({ message, icon: Icon = CheckIcon, action, onClose }) {
  const closing = useClosing()
  return (
    <div
      inert={closing}
      className={`pointer-events-auto flex min-h-13 max-w-full items-center gap-3 rounded-full bg-text py-1.5 pr-5 pl-2 text-sm font-semibold text-white shadow-xl shadow-black/25 ${
        closing ? 'animate-toast-out' : 'animate-toast-in'
      }`}
    >
      <span className="grid size-9 shrink-0 animate-icon-in place-items-center rounded-full bg-white/15">
        <Icon weight="bold" className="size-4.5" aria-hidden />
      </span>
      <span className="min-w-0 truncate">{message}</span>
      {action && (
        <button
          onClick={() => {
            action.run()
            onClose()
          }}
          className="-mr-3 min-h-10 shrink-0 rounded-full px-3 underline underline-offset-4 transition hover:bg-white/10 focus-visible:outline-white"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}

/** Short messages at the bottom of the screen that confirm what just happened. One at a time. */
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const show = useCallback((message, options) => setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message, ...options })), [])
  const close = useCallback(() => setToast(null), [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(close, toast.action ? 5000 : 3000)
    return () => clearTimeout(timer)
  }, [toast, close])

  return (
    <ToastContext value={show}>
      {children}
      {/* Above the bottom bars on phones. */}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-60 flex justify-center md:bottom-8">
        <Presence>{toast && <Toast key={toast.id} {...toast} onClose={close} />}</Presence>
      </div>
    </ToastContext>
  )
}
