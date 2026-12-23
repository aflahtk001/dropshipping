import { useState } from 'react'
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
      <h2 className="mb-3 text-base font-bold md:text-xl">Customer Reviews</h2>
      <div className="flex items-center gap-4 rounded-3xl bg-(--card-bg) p-4 md:w-fit md:pr-8 text-(--card-text) ring-1 ring-(--badge-bg)">
        <p className="text-4xl leading-none font-bold tabular-nums">{average}</p>
        <div>
          <p className="flex text-(--accent-bg)"><Stars rating={Number(average)} className="size-5" /></p>
          <p className="mt-0.5 text-sm">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
        </div>
      </div>

      <ul className="mt-3 divide-y divide-line rounded-3xl border border-line bg-white px-4 md:mt-5 md:columns-2 md:gap-5 md:divide-y-0 md:rounded-none md:border-0 md:bg-transparent md:px-0 xl:columns-3">
        {(showAll ? reviews : reviews.slice(0, FIRST)).map((review) => (
          <li key={review.id} className="animate-rise py-4 md:mb-5 md:break-inside-avoid md:rounded-3xl md:border md:border-line md:bg-white md:p-5">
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
        <button onClick={() => setShowAll(true)} className="pill mt-3 min-h-12 w-full border md:mt-0 md:w-auto border-line bg-white">
          Show all {reviews.length} reviews
        </button>
      )}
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
