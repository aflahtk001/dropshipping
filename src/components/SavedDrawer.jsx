import { HeartBreakIcon, HeartIcon } from '@phosphor-icons/react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { collapse } from '../lib/motion'
import Drawer from './Drawer'
import EmptyState from './EmptyState'
import ProductRow from './ProductRow'

export default function SavedDrawer({ onClose }) {
  const { savedProducts, toggleSaved } = useStore()
  const toast = useToast()

  const remove = async (id, row) => {
    await collapse(row)
    toggleSaved(id)
    toast('Removed from saved.', { icon: HeartBreakIcon, action: { label: 'Undo', run: () => toggleSaved(id) } })
  }

  return (
    <Drawer title="Saved items" onClose={onClose} variant="side">
      {savedProducts.length ? (
        <ul className="space-y-3">
          {savedProducts.map((p) => (
            <ProductRow key={p.id} product={p} onOpen={onClose} onRemove={(row) => remove(p.id, row)} />
          ))}
        </ul>
      ) : (
        <EmptyState icon={HeartIcon} title="Nothing saved yet" text="Tap the heart on a product to keep it here." compact />
      )}
    </Drawer>
  )
}
