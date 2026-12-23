import { useState } from 'react'
import { HeartBreakIcon, HeartIcon } from '@phosphor-icons/react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'

export default function SaveButton({ product, className = '' }) {
  const { isSaved, toggleSaved } = useStore()
  const toast = useToast()
  const [tapped, setTapped] = useState(false) // hearts only beat when tapped, not when the page opens
  const saved = isSaved(product.id)

  const toggle = () => {
    setTapped(true)
    toggleSaved(product.id)
    if (saved) toast('Removed from saved.', { icon: HeartBreakIcon, action: { label: 'Undo', run: () => toggleSaved(product.id) } })
    else toast('Added to saved.', { icon: HeartIcon })
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${product.name}`}
      onClick={toggle}
      className={`grid size-11 place-items-center rounded-full transition active:scale-90 ${className}`}
    >
      <HeartIcon key={saved} weight={saved ? 'fill' : 'regular'} className={`size-5.5 ${tapped ? 'animate-beat' : ''}`} />
    </button>
  )
}
