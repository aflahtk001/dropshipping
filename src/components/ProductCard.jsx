import { Link } from 'react-router-dom'
import { StarIcon } from '@phosphor-icons/react'
import { getCategory, listColor } from '../config/categoryFields'
import { getTheme, themeVars } from '../config/themes'
import { formatPrice } from '../lib/format'
import { averageRating, getReviews } from '../lib/reviews'
import ProductImage from './ProductImage'
import SaveButton from './SaveButton'
import { productPath } from '../lib/links'

const MAX_COLORS = 4

/**
 * The one product card used everywhere, in the colour of its category, or of Featured.
 * The name always reserves two lines and the highlight one, so all cards in a row line up.
 * The product link is stretched over the whole card, below the save button.
 */
export default function ProductCard({ product, index = 0 }) {
  const [photo, secondPhoto] = product.images ?? []
  const reviews = getReviews(product)
  const colors = (product.details?.colors ?? []).filter((c) => c.hex)

  return (
    <article
      style={{ ...themeVars(listColor(product)), '--i': index }}
      className="group stagger relative isolate flex animate-rise flex-col rounded-[26px] bg-white p-1.5 shadow-sm ring-1 shadow-black/5 ring-black/5 transition-shadow duration-300 hover:shadow-xl hover:shadow-black/10 lg:rounded-[30px] lg:p-2"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-(--card-bg) lg:rounded-[22px]">
        <ProductImage src={photo} className="size-full transition-transform duration-700 ease-settle group-hover:scale-105" />
        {/* A mouse over the card shows the second photo. Phones never load it. */}
        {secondPhoto && (
          <div className="absolute inset-0 hidden opacity-0 transition-opacity duration-500 group-hover:opacity-100 md:block">
            <ProductImage src={secondPhoto} className="size-full" />
          </div>
        )}
        {product.is_featured && (
          <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-(--accent-bg) py-1 pr-2.5 pl-2 text-[11px] max-[359px]:p-1.5 font-semibold text-(--accent-text) lg:top-3 lg:left-3">
            <StarIcon weight="fill" className="size-3" aria-hidden /> <span className="max-[359px]:sr-only">Featured</span>
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1.5 lg:px-2.5 lg:pt-4 lg:pb-2">
        <div className="flex h-4 items-center justify-between gap-2 text-xs text-muted">
          <span className="truncate font-semibold" style={{ color: getTheme(getCategory(product.category)?.color).accentBg }}>{getCategory(product.category)?.label}</span>
          {reviews.length > 0 && (
            <span className="flex shrink-0 items-center gap-1 font-semibold text-text">
              <StarIcon weight="fill" className="size-3.5 text-(--accent-bg)" aria-hidden />
              <span className="sr-only">Rated </span>
              {averageRating(reviews).toFixed(1)}
              <span className="font-normal text-muted">({reviews.length}<span className="sr-only"> reviews</span>)</span>
            </span>
          )}
        </div>
        <h3 className="mt-1.5 line-clamp-2 min-h-10 text-[15px] leading-5 font-bold break-words lg:min-h-12 lg:text-lg lg:leading-6">
          <Link to={productPath(product)} className="outline-none after:absolute after:inset-0 after:rounded-[26px] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 lg:after:rounded-[30px]">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 truncate text-[13px] leading-[18px] text-muted lg:text-sm">{product.main_highlight}</p>

        <div className="mt-auto pt-3 lg:pt-4">
          {/* Colours that don't fit beside a long price wrap onto a second line, which is cut off. */}
          <div className="flex h-6 flex-wrap items-center justify-between gap-x-2 overflow-hidden">
            <span className="text-lg leading-6 font-extrabold tracking-tight lg:text-xl">{formatPrice(product.price)}</span>
            {colors.length > 1 && (
              <span className="flex h-6 shrink-0 items-center px-px" role="img" aria-label={`${colors.length} colours`}>
                {colors.slice(0, MAX_COLORS).map((c) => (
                  <span key={c.name} className="-ml-1.5 size-4 rounded-full border-2 border-white ring-1 ring-black/10 first:ml-0" style={{ backgroundColor: c.hex }} />
                ))}
                {colors.length > MAX_COLORS && <span className="ml-1 text-xs text-muted">+{colors.length - MAX_COLORS}</span>}
              </span>
            )}
          </div>
          <span className="mt-2.5 flex min-h-10 items-center justify-center rounded-full bg-(--accent-bg) text-sm font-semibold text-(--accent-text) transition duration-200 group-hover:brightness-90 group-active:scale-[0.97] lg:mt-3 lg:min-h-11">
            Buy Now
          </span>
        </div>
      </div>

      <SaveButton
        product={product}
        className="absolute top-1.5 right-1.5 z-10 text-text before:absolute before:inset-1 before:-z-10 before:rounded-full before:bg-white/95 before:transition hover:before:scale-110 lg:top-3 lg:right-3"
      />
    </article>
  )
}
