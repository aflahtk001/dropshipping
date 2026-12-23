import { useRef, useState } from 'react'
import { ChatCircleTextIcon, PackageIcon, PencilSimpleIcon, StarIcon, TrashIcon, WarningIcon } from '@phosphor-icons/react'
import { getCategory } from '../../config/categoryFields'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../context/ToastContext'
import { formatPrice } from '../../lib/format'
import { collapse } from '../../lib/motion'
import { deleteProduct } from '../../lib/products'
import ConfirmDialog from '../ConfirmDialog'
import EmptyState from '../EmptyState'
import Presence from '../Presence'
import ProductImage from '../ProductImage'
import { ListSkeleton } from '../Skeletons'

/** `sellers` is { seller id: seller }. When given, each product shows its seller's emails. */
export default function ProductList({ products, sellers, onEdit, onReviews }) {
  const { status, error, refresh, retry } = useStore()
  const toast = useToast()
  const rows = useRef({})
  const [target, setTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  if (status === 'loading') return <ListSkeleton />
  if (status === 'error') {
    const noTable = error.code === 'PGRST205'
    return (
      <EmptyState
        icon={WarningIcon}
        title={noTable ? 'The database is not set up yet' : "Products couldn't be loaded"}
        text={noTable ? 'Run supabase/schema.sql in the Supabase SQL Editor, then try again.' : error.message}
      >
        <button onClick={retry} className="pill bg-ink text-white">Try again</button>
      </EmptyState>
    )
  }
  if (!products.length) {
    return <EmptyState icon={PackageIcon} title="No products yet" text="Tap Add product to create your first one." />
  }

  const remove = async () => {
    setBusy(true)
    setDeleteError('')
    try {
      await deleteProduct(target)
      setTarget(null)
      toast('Product deleted.', { icon: TrashIcon })
      await collapse(rows.current[target.id])
      await refresh()
    } catch (err) {
      setDeleteError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <ul className="space-y-3">
        {products.map((product, i) => (
          <li
            key={product.id}
            ref={(el) => {
              rows.current[product.id] = el
            }}
            style={{ '--i': i }}
            className="stagger flex animate-rise gap-3 rounded-3xl border border-line bg-white p-2.5 md:items-center md:gap-5 md:p-3 md:pr-5"
          >
            <ProductImage src={product.images?.[0]} className="h-26 w-22 shrink-0 max-[359px]:w-16 rounded-2xl md:h-20 md:w-17" />
            <div className="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:gap-6">
              <div className="min-w-0 pt-1 md:flex-1 md:pt-0">
                <p className="truncate font-semibold">{product.name}</p>
                {sellers && (
                  <p className="truncate text-sm text-muted" title={sellers[product.seller_id]?.emails.join(', ')}>{sellers[product.seller_id]?.emails.join(', ') ?? 'Main shop'}</p>
                )}
              </div>
              <p className="flex items-center gap-2 text-sm max-md:mt-1 md:grid md:w-52 md:shrink-0 md:grid-cols-[5.5rem_1fr_1rem] lg:w-64 lg:grid-cols-[7rem_1fr_1rem] lg:text-base">
                <span className="justify-self-start rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">
                  {getCategory(product.category).label}
                </span>
                <span className="font-semibold">{formatPrice(product.price)}</span>
                {product.is_featured && <StarIcon weight="fill" className="size-4" aria-label="Featured" />}
              </p>
              <div className="mt-auto flex gap-2 max-md:pt-1.5 md:mt-0 md:shrink-0">
                <button onClick={() => onEdit(product)} aria-label={`Edit ${product.name}`} className="pill min-w-11 flex-1 gap-1.5 bg-ink px-2 text-white md:flex-none md:px-5">
                  <PencilSimpleIcon className="size-4 shrink-0" /> <span className="max-[359px]:hidden">Edit</span>
                </button>
                <button onClick={() => onReviews(product)} aria-label={`Reviews of ${product.name}`} className="pill flex-[1.3] gap-1.5 bg-surface px-1.5 md:w-32 md:flex-none">
                  <ChatCircleTextIcon className="size-4.5 max-[374px]:hidden" /> Reviews
                  {product.details?.reviews?.length > 0 && <span className="text-muted">{product.details.reviews.length}</span>}
                </button>
                <button
                  onClick={() => {
                    setDeleteError('')
                    setTarget(product)
                  }}
                  aria-label={`Delete ${product.name}`}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-danger transition hover:bg-danger/10 active:scale-90"
                >
                  <TrashIcon className="size-5" aria-hidden />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Presence>
        {target && (
          <ConfirmDialog
            icon={TrashIcon} danger title="Delete product?" confirm="Delete" busyLabel="Deleting…" cancel="Keep it"
            busy={busy} error={deleteError} onConfirm={remove} onClose={() => setTarget(null)}
          >
            <b className="text-text">{target.name}</b> and its photos will be removed from your shop. This can't be undone.
          </ConfirmDialog>
        )}
      </Presence>
    </>
  )
}
