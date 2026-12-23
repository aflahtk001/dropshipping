import { useRef, useState } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import ProductImage from '../ProductImage'
import ScrollRow from '../ScrollRow'

/**
 * Framed, swipeable photos with thumbnails, and `children` below them.
 * On larger screens the photos stay in view on the left and `children` is a column beside them.
 * `overlay` floats on the photo.
 */
export default function Gallery({ product, overlay, children }) {
  const images = product.images?.length ? product.images : [null]
  const [index, setIndex] = useState(0)
  const track = useRef(null)
  const many = images.length > 1

  const goTo = (i) => track.current.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' })
  const thumbs = images.map((src, i) => (
    <button
      key={src ?? i}
      onClick={() => goTo(i)}
      aria-label={`Photo ${i + 1}`}
      aria-current={i === index}
      className={`shrink-0 rounded-2xl border-2 p-0.5 transition ${i === index ? 'border-(--accent-bg)' : 'border-transparent opacity-70 hover:opacity-100'}`}
    >
      <ProductImage src={src} className="h-18 w-15 rounded-xl lg:h-22 lg:w-18" />
    </button>
  ))
  const arrow = 'absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow-sm transition hover:scale-105 disabled:opacity-0 md:grid'

  return (
    <div className="md:grid md:grid-cols-2 md:items-start md:gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
      <div className="min-w-0 md:sticky md:top-36 lg:top-25 lg:flex lg:flex-row-reverse lg:gap-3">
        <div className="panel min-w-0 p-1.5 lg:flex-1 lg:p-2">
          <div className="relative overflow-hidden rounded-[20px] lg:rounded-[22px]">
            <div
              ref={track}
              tabIndex={many ? 0 : undefined}
              role={many ? 'group' : undefined}
              aria-label={many ? 'Product photos' : undefined}
              onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
              className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-(--card-bg)"
            >
              {images.map((src, i) => (
                <ProductImage key={src ?? i} src={src} eager={i === 0} alt={many ? `${product.name}, photo ${i + 1}` : product.name} className="aspect-[4/5] w-full shrink-0 snap-center snap-always md:max-h-[max(20rem,calc(100dvh-16rem))] lg:max-h-[max(20rem,calc(100dvh-9.5rem))]" />
              ))}
            </div>
            {many && (
              <>
                <span className="absolute right-3 bottom-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold tabular-nums">
                  {index + 1} / {images.length}
                </span>
                {/* A mouse can't swipe. */}
                <button onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous photo" className={`${arrow} left-3`}>
                  <CaretLeftIcon weight="bold" className="size-5" aria-hidden />
                </button>
                <button onClick={() => goTo(index + 1)} disabled={index === images.length - 1} aria-label="Next photo" className={`${arrow} right-3`}>
                  <CaretRightIcon weight="bold" className="size-5" aria-hidden />
                </button>
              </>
            )}
            {overlay}
          </div>
        </div>
        {many && (
          <ScrollRow className="mt-3 gap-1.5 lg:mt-0 lg:max-h-[max(21rem,calc(100dvh-8.5rem))] lg:shrink-0 lg:flex-col lg:overflow-y-auto">{thumbs}</ScrollRow>
        )}
      </div>
      <div className="mt-3 min-w-0 space-y-3 md:mt-0 lg:space-y-4">{children}</div>
    </div>
  )
}
