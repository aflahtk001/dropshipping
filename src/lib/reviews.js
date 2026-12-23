import { LOCALE } from '../config/store'
import { deleteImages, fetchProduct, saveProduct } from './products'

/*
 * Customer reviews are added by the shop owner and stored with their product:
 * details.reviews = [{ id, name, rating (1 to 5), text, date: 'YYYY-MM-DD', images: [url] }]
 */
export const MAX_REVIEW_PHOTOS = 3

/** Newest first. On the same day, the one added last comes first. */
export const getReviews = (product) =>
  [...(product.details?.reviews ?? [])].reverse().sort((a, b) => b.date.localeCompare(a.date))

export const averageRating = (reviews) => reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length

export const formatDate = (date) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(year, month - 1, day))
}

/** Change a product's reviews, starting from its newest saved version so nothing else is overwritten. */
async function updateReviews(productId, change) {
  const product = await fetchProduct(productId)
  if (!product) throw new Error('This product no longer exists.')
  const before = product.details?.reviews ?? []
  const after = change(before)
  await saveProduct(productId, { details: { ...product.details, reviews: after } })

  const kept = new Set(after.flatMap((r) => r.images))
  await deleteImages(before.flatMap((r) => r.images).filter((url) => !kept.has(url)))
}

/** Adds the review, or replaces the one with the same id. */
export const saveReview = (productId, review) =>
  updateReviews(productId, (list) =>
    list.some((r) => r.id === review.id) ? list.map((r) => (r.id === review.id ? review : r)) : [...list, review],
  )

export const deleteReview = (productId, id) => updateReviews(productId, (list) => list.filter((r) => r.id !== id))
