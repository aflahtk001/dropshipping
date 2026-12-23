import { useState } from 'react'
import { StarIcon } from '@phosphor-icons/react'
import { averageRating, formatDate } from '../../lib/reviews'
import Drawer from '../Drawer'
import ProductImage from '../ProductImage'
import Stars from '../Stars'

const FIRST = 3

/** What customers said, with their photos. Tapping a photo calls onPhoto({ review, index }). */
export default function Reviews({ reviews, onPhoto }) {
  const [showAll, setShowAll] = useState(false)
  const average = averageRating(reviews).toFixed(1)

  return (
    <section id="reviews" className="scroll-mt-4 md:scroll-mt-36 lg:scroll-mt-25">
      <h2 className="mb-3 px-1 text-xl font-bold md:mb-5 md:px-0 md:text-2xl">Customer Reviews</h2>
      <div className="space-y-3 lg:grid lg:grid-cols-[20rem_1fr] lg:items-start lg:gap-5 lg:space-y-0">
        <div className="panel p-4 md:p-6 lg:sticky lg:top-25">
          <div className="flex items-center gap-4">
            <p className="text-5xl leading-none font-extrabold tracking-tight tabular-nums">{average}</p>
            <div>
              <p className="flex text-(--accent-bg)"><Stars rating={Number(average)} className="size-5" /></p>
              <p className="mt-0.5 text-sm text-muted">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
            </div>
          </div>
          <ul className="mt-5 space-y-2 text-sm">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = reviews.filter((r) => Math.round(r.rating) === stars).length
              return (
                <li key={stars} className="flex items-center gap-3" aria-label={`${stars} stars: ${count}`}>
                  <span className="flex w-7 items-center gap-1 font-semibold tabular-nums">{stars} <StarIcon weight="fill" className="size-3 text-(--accent-bg)" aria-hidden /></span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface">
                    <span className="block h-full rounded-full bg-(--accent-bg)" style={{ width: `${(count / reviews.length) * 100}%` }} />
                  </span>
                  <span className="w-5 text-right text-muted tabular-nums">{count}</span>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="min-w-0">
          <ul className="space-y-3 md:columns-2 md:gap-3 lg:gap-5">
            {(showAll ? reviews : reviews.slice(0, FIRST)).map((review) => (
              <li key={review.id} className="panel animate-rise break-inside-avoid p-4 md:p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--badge-bg) font-bold text-(--card-text) uppercase" aria-hidden>
                    {[...review.name][0]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[15px] leading-5 font-bold">{review.name}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
                      <span className="flex text-(--accent-bg)"><Stars rating={review.rating} /></span>
                      {formatDate(review.date)}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed break-words whitespace-pre-line text-text/85">{review.text}</p>
                {review.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {review.images.map((src, i) => (
                      <button key={src} onClick={() => onPhoto({ review, index: i })} aria-label={`Open photo ${i + 1} from ${review.name}`} className="overflow-hidden rounded-2xl">
                        <ProductImage src={src} className="aspect-square w-full" />
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>

          {reviews.length > FIRST && !showAll && (
            <button onClick={() => setShowAll(true)} className="pill mt-3 min-h-12 w-full border border-line bg-white md:w-auto">
              Show all {reviews.length} reviews
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

/** One review's photos, large. Rendered at the top level of the page so it covers the buy bar. */
export function ReviewPhoto({ review, index, onChange, onClose }) {
  return (
    <Drawer title={`Photo from ${review.name}`} onClose={onClose} variant="wide">
      <img
        key={index}
        src={review.images[index]}
        alt={`Photo ${index + 1} from ${review.name}`}
        className="h-[52dvh] w-full animate-fade-in md:h-[62dvh] rounded-2xl bg-surface object-contain"
      />
      {review.images.length > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {review.images.map((src, i) => (
            <button
              key={src}
              onClick={() => onChange({ review, index: i })}
              aria-label={`Photo ${i + 1}`}
              aria-current={i === index}
              className={`rounded-2xl border-2 p-0.5 ${i === index ? 'border-(--accent-bg)' : 'border-transparent'}`}
            >
              <ProductImage src={src} className="size-14 rounded-xl" />
            </button>
          ))}
        </div>
      )}
    </Drawer>
  )
}
