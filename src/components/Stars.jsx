import { StarIcon } from '@phosphor-icons/react'

/** A rating out of 5, in the current text colour. Part stars are shown for averages like 4.3. */
export default function Stars({ rating, className = 'size-4' }) {
  const row = (weight) => [1, 2, 3, 4, 5].map((n) => <StarIcon key={n} weight={weight} className={`shrink-0 ${className}`} />)
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="relative inline-flex">
      <span className="flex opacity-25" aria-hidden>{row('fill')}</span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden" style={{ width: `${(rating / 5) * 100}%` }} aria-hidden>{row('fill')}</span>
    </span>
  )
}
