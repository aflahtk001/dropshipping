import { useRef, useState } from 'react'
import { ChatCircleTextIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useStore } from '../../context/StoreContext'
import { useToast } from '../../context/ToastContext'
import { collapse } from '../../lib/motion'
import { deleteReview, formatDate, getReviews } from '../../lib/reviews'
import ConfirmDialog from '../ConfirmDialog'
import EmptyState from '../EmptyState'
import Presence from '../Presence'
import ProductImage from '../ProductImage'
import Stars from '../Stars'
import ReviewForm from './ReviewForm'

/** One product's reviews: add, edit and delete. Each change is saved straight away. */
export default function ReviewManager({ product }) {
  const { refresh } = useStore()
  const [editing, setEditing] = useState(null) // null: list, 'new', or a review id
  const [target, setTarget] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const toast = useToast()
  const rows = useRef({})
  const reviews = getReviews(product)

  const saved = async (message) => {
    await refresh()
    setEditing(null)
    toast(message)
  }
  const remove = async () => {
    setBusy(true)
    setError('')
    try {
      await deleteReview(product.id, target.id)
      setTarget(null)
      toast('Review deleted.', { icon: TrashIcon })
      await collapse(rows.current[target.id])
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  const form = (review) => (
    <ReviewForm productId={product.id} review={review} onSaved={saved} onCancel={() => setEditing(null)} />
  )

  return (
    <div className="mx-auto w-full max-w-6xl space-y-3 px-4 pt-3 pb-8 md:space-y-6 md:px-8 md:pt-8 md:pb-16">
      <div className="flex items-center gap-3">
        <ProductImage src={product.images?.[0]} className="size-14 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <h1 className="text-2xl leading-7 font-bold">
            Reviews {reviews.length > 0 && <span className="text-base font-medium text-muted">{reviews.length}</span>}
          </h1>
          <p className="truncate text-sm text-muted">{product.name}</p>
        </div>
      </div>
      {editing === 'new' ? <div className="max-w-2xl">{form()}</div> : (
        <button onClick={() => setEditing('new')} className="pill min-h-13 w-full bg-ink text-white md:w-auto">
          <PlusIcon weight="bold" className="size-4" /> Add review
        </button>
      )}
      {!reviews.length && editing !== 'new' && (
        <EmptyState icon={ChatCircleTextIcon} title="No reviews yet" text="Add what your customers told you, with up to three of their photos." />
      )}
      {reviews.length > 0 && (
        <ul className="space-y-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-5 lg:space-y-0">
          {reviews.map((review, i) => (
            <li
              key={review.id}
              ref={(el) => {
                rows.current[review.id] = el
              }}
              style={{ '--i': i }}
              className="stagger animate-rise"
            >
              {editing === review.id ? form(review) : (
                <div className="rounded-3xl border border-line bg-white p-4">
                  <p className="font-semibold break-words">{review.name}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-sm text-muted">
                    <span className="flex text-ink"><Stars rating={review.rating} /></span> {formatDate(review.date)}
                  </p>
                  <p className="mt-2 line-clamp-4 text-sm break-words whitespace-pre-line">{review.text}</p>
                  {review.images.length > 0 && (
                    <div className="mt-3 flex gap-2">
                      {review.images.map((src) => <ProductImage key={src} src={src} className="size-16 rounded-xl" />)}
                    </div>
                  )}
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => setEditing(review.id)} aria-label={`Edit review by ${review.name}`} className="pill flex-1 bg-surface px-3"><PencilSimpleIcon className="size-4" /> Edit</button>
                    <button
                      onClick={() => {
                        setError('')
                        setTarget(review)
                      }}
                      aria-label={`Delete review by ${review.name}`}
                      className="pill flex-1 bg-surface px-3 text-danger"
                    >
                      <TrashIcon className="size-4" /> Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <Presence>
        {target && (
          <ConfirmDialog
            icon={TrashIcon} danger title="Delete review?" confirm="Delete" busyLabel="Deleting…" cancel="Keep it"
            busy={busy} error={error} onConfirm={remove} onClose={() => setTarget(null)}
          >
            The review by <b className="text-text">{target.name}</b> and its photos will be removed. This can't be undone.
          </ConfirmDialog>
        )}
      </Presence>
    </div>
  )
}
