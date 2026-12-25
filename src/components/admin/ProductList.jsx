import { useRef, useState } from 'react'
import { PackageIcon, PencilSimpleIcon, StarIcon, StorefrontIcon, TrashIcon, WarningIcon } from '@phosphor-icons/react'
import { getCategory } from '../../config/categoryFields'
import { themeVars } from '../../config/themes'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../context/ToastContext'
import { formatPrice } from '../../lib/format'
import { collapse } from '../../lib/motion'
import { deleteProduct } from '../../lib/products'
import { averageRating } from '../../lib/reviews'
import ConfirmDialog from '../ConfirmDialog'
import EmptyState from '../EmptyState'
import Presence from '../Presence'
import ProductImage from '../ProductImage'
import { CardListSkeleton } from '../Skeletons'

/** `sellers` is { seller id: seller }. When given, each product shows its seller's emails. */
export default function ProductList({ products, sellers, onEdit, onReviews }) {
  const { status, error, refresh, retry } = useStore()
  const toast = useToast()
  const rows = useRef({})
  const [target, setTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  if (status === 'loading') return <CardListSkeleton />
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
      {/* Phones show the photo beside the text, larger screens above it. */}
      <ul className="grid gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-5">
        {products.map((product, i) => {
          const category = getCategory(product.category)
          const reviews = product.details?.reviews ?? []
          const emails = sellers?.[product.seller_id]?.emails.join(', ') ?? 'Main shop'
          return (
            <li
              key={product.id}
              ref={(el) => {
                rows.current[product.id] = el
              }}
              style={{ ...themeVars(category.color), '--i': i }}
              className="stagger relative flex animate-rise gap-3 rounded-[26px] bg-white p-2 shadow-sm ring-1 shadow-black/5 ring-black/5 transition-shadow duration-300 hover:shadow-lg hover:shadow-black/10 md:flex-col md:gap-0"
            >
              {/* The photo follows the height of the text on phones, so it never makes the card taller. */}
              <div className="relative w-28 shrink-0 overflow-hidden rounded-[20px] bg-(--card-bg) max-[359px]:w-20 md:aspect-square md:w-full">
                <ProductImage src={product.images?.[0]} className="absolute inset-0 size-full" />
              </div>

              <div className="flex min-w-0 flex-1 flex-col pt-1 md:px-2 md:pt-3 md:pb-1">
                <p className="truncate pr-11 text-xs font-semibold text-(--accent-bg) md:pr-0">{category.label}</p>
                <h2 className="mt-1 line-clamp-2 pr-9 leading-5 font-bold break-words md:min-h-10 md:pr-0">{product.name}</h2>
                {sellers && (
                  <p className="mt-1 flex items-center gap-1 text-[13px] text-muted" title={emails}>
                    <StorefrontIcon className="size-3.5 shrink-0" aria-hidden />
                    <span className="sr-only">Seller: </span>
                    <span className="truncate">{emails}</span>
                  </p>
                )}
                <p className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <span className="text-lg leading-6 font-extrabold tracking-tight">{formatPrice(product.price)}</span>
                  {reviews.length > 0 && (
                    <span className="flex items-center gap-1 text-xs font-semibold">
                      <StarIcon weight="fill" className="size-3.5 text-(--accent-bg)" aria-hidden />
                      <span className="sr-only">Rated </span>
                      {averageRating(reviews).toFixed(1)}
                    </span>
                  )}
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button onClick={() => onEdit(product)} aria-label={`Edit ${product.name}`} className="pill min-w-0 flex-1 gap-1.5 bg-ink px-2 text-white">
                    <PencilSimpleIcon className="size-4 shrink-0 max-[359px]:hidden" aria-hidden /> Edit
                  </button>
                  <button onClick={() => onReviews(product)} aria-label={`Reviews of ${product.name}, ${reviews.length}`} className="pill flex-[1.3] gap-1.5 bg-surface px-2">
                    Reviews {reviews.length > 0 && <span className="text-muted">{reviews.length}</span>}
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  setDeleteError('')
                  setTarget(product)
                }}
                aria-label={`Delete ${product.name}`}
                className="absolute top-1 right-1 isolate grid size-11 place-items-center rounded-full text-danger transition before:absolute before:inset-1 before:-z-10 before:rounded-full before:bg-surface before:transition hover:before:bg-[#f9e3e1] active:scale-90 md:top-3 md:right-3 md:before:bg-white/95"
              >
                <TrashIcon className="size-4.5" aria-hidden />
              </button>
            </li>
          )
        })}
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
