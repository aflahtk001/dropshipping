import { useRef, useState } from 'react'
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import ProductImage from '../ProductImage'
import ScrollRow from '../ScrollRow'

/**
 * Phones: edge-to-edge swipeable photos that stay in place while the sheet with the rest of the page slides up over them.
 * Larger screens: photos on the left, staying in view, and `children` in a column beside them.
 * `alone`: there is no site header to stay clear of.
 * `overlay` floats on the photo; `children` is the sheet's content, below the thumbnails.
 */
export default function Gallery({ product, alone, overlay, children }) {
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
      className={`shrink-0 rounded-2xl border-2 p-0.5 transition ${i === index ? 'border-(--accent-bg)' : 'border-transparent'}`}
    >
      <ProductImage src={src} className="h-18 w-15 rounded-xl lg:h-22 lg:w-18" />
    </button>
  ))
  const arrow = 'absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-sm transition disabled:opacity-0 md:grid'

  return (
    <div className="md:grid md:grid-cols-2 md:items-start md:gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
      <div className={`sticky top-0 ${alone ? 'md:top-8' : 'md:top-36 xl:top-25'} lg:flex lg:flex-row-reverse lg:gap-3`}>
        <div className="relative min-w-0 md:overflow-hidden md:rounded-[28px] lg:flex-1">
          <div
            ref={track}
            tabIndex={many ? 0 : undefined}
            role={many ? 'group' : undefined}
            aria-label={many ? 'Product photos' : undefined}
            onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-(--card-bg)"
          >
            {images.map((src, i) => (
              <ProductImage key={src ?? i} src={src} eager={i === 0} alt={many ? `${product.name}, photo ${i + 1}` : product.name} className="aspect-[4/5] w-full shrink-0 snap-center snap-always md:max-h-[max(20rem,calc(100dvh-8.5rem))]" />
            ))}
          </div>
          {many && (
            <>
              <span className="absolute right-4 bottom-11 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold tabular-nums md:bottom-4">
                {index + 1} / {images.length}
              </span>
              {/* A mouse can't swipe. */}
              <button onClick={() => goTo(index - 1)} disabled={index === 0} aria-label="Previous photo" className={`${arrow} left-4`}>
                <CaretLeftIcon weight="bold" className="size-5" aria-hidden />
              </button>
              <button onClick={() => goTo(index + 1)} disabled={index === images.length - 1} aria-label="Next photo" className={`${arrow} right-4`}>
                <CaretRightIcon weight="bold" className="size-5" aria-hidden />
              </button>
            </>
          )}
          {overlay}
        </div>
        {many && (
          <div className="no-scrollbar mt-3 hidden gap-2 overflow-auto md:flex lg:mt-0 lg:max-h-[max(20rem,calc(100dvh-8.5rem))] lg:shrink-0 lg:flex-col">{thumbs}</div>
        )}
      </div>
      <div className="relative z-10 -mt-7 min-w-0 rounded-t-[28px] bg-page pt-7 md:mt-0 md:rounded-none md:pt-0">
        {many && <ScrollRow className="gap-2 px-4 pb-4 md:hidden">{thumbs}</ScrollRow>}
        {children}
      </div>
    </div>
  )
}
