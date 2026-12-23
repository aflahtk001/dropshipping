import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CaretLeftIcon, MagnifyingGlassMinusIcon, WarningIcon } from '@phosphor-icons/react'
import EmptyState from '../components/EmptyState'
import Gallery from '../components/product/Gallery'
import CodNotice from '../components/product/CodNotice'
import OptionSelector from '../components/product/OptionSelector'
import PackSelector from '../components/product/PackSelector'
import Presence from '../components/Presence'
import Reviews, { ReviewPhoto } from '../components/product/Reviews'
import Stars from '../components/Stars'
import { Accordion, Highlights, OpenSection, Specs } from '../components/product/ProductInfo'
import SaveButton from '../components/SaveButton'
import ShareButton from '../components/ShareButton'
import WhatsappIcon from '../components/WhatsappIcon'
import { DetailSkeleton } from '../components/Skeletons'
import { getCategory, splitDetails } from '../config/categoryFields'
import { STORE_SECTIONS } from '../config/store'
import { themeVars } from '../config/themes'
import { useStore } from '../context/StoreContext'
import { formatPrice, formatValue, whatsappUrl } from '../lib/format'
import { idFromSlug, productPath, sharedPath } from '../lib/links'
import { buyOptions, hasCod, packName, packSaving } from '../lib/packs'
import { fetchProduct } from '../lib/products'
import { averageRating, getReviews } from '../lib/reviews'

/** `shared`: opened from a share link. Shows this product only, with no way into the rest of the shop. */
export default function ProductDetail({ shared }) {
  const id = idFromSlug(useParams().slug)
  const { products } = useStore()
  const [result, setResult] = useState({}) // { id, product } or { id, error }
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    fetchProduct(id)
      .then((product) => current && setResult({ id, product }))
      .catch((error) => current && setResult({ id, error }))
    return () => {
      current = false
    }
  }, [id, attempt])

  // Show the copy from the shop list at once, then swap in the fresh row.
  const fresh = result.id === id ? result : {}
  const product = fresh.product === undefined ? products.find((p) => id && p.id.startsWith(id)) : fresh.product

  if (product) return <ProductView key={product.id} product={product} shared={shared} />
  if (fresh.product === undefined && !fresh.error) return <DetailSkeleton />

  return (
    <div className="wrap pt-24 md:pt-10">
      <title>Product</title>
      {fresh.error ? (
        <EmptyState icon={WarningIcon} title="This product couldn't be loaded" text="Check your internet connection and try again.">
          <button
            onClick={() => {
              setResult({})
              setAttempt((n) => n + 1)
            }}
            className="pill bg-ink text-white"
          >
            Try again
          </button>
        </EmptyState>
      ) : (
        <EmptyState icon={MagnifyingGlassMinusIcon} title="Product not found" text="It may have been sold out or removed.">
          {!shared && <Link to="/" className="pill bg-ink text-white">Go to the shop</Link>}
        </EmptyState>
      )}
    </div>
  )
}

const FLOATING = 'rounded-full bg-white/90 text-text shadow-sm'

function ProductView({ product, shared }) {
  const navigate = useNavigate()
  const category = getCategory(product.category)
  const details = product.details ?? {}

  // A field with a single value is no choice: it is shown as a fact and added to the order by itself.
  const selectable = category.fields.filter((f) => f.selectable && details[f.key]?.length)
  const pickable = selectable.filter((f) => details[f.key].length > 1)
  const fixed = Object.fromEntries(
    selectable.filter((f) => !pickable.includes(f)).map((f) => [f.selectable, formatValue(details[f.key])]),
  )

  // Single, double, triple… Each item in a bundle can have its own size and colour, stored by position.
  const options = buyOptions(product)
  const reviews = getReviews(product)
  const [photo, setPhoto] = useState(null) // the review photo opened large: { review, index }
  const [chosenQty, setQty] = useState(1)
  const { qty, price } = options.find((o) => o.qty === chosenQty) ?? options[0]
  const { separate, saving, percent } = packSaving(product.price, { qty, price })
  const [picks, setPicks] = useState({}) // { "0-Size": "M" }
  const positions = [...Array(qty).keys()]
  const picksFor = (i) =>
    pickable.filter((f) => picks[`${i}-${f.selectable}`]).map((f) => [f.selectable, picks[`${i}-${f.selectable}`]])
  const picker = (field, i, props) => (
    <OptionSelector
      key={field.key}
      label={field.selectable}
      options={details[field.key]}
      value={picks[`${i}-${field.selectable}`]}
      onChange={(value) => setPicks((prev) => ({ ...prev, [`${i}-${field.selectable}`]: value }))}
      {...props}
    />
  )
  // When the product has bundles, the order always says which one was chosen, the single included.
  const hasBundles = options.length > 1
  const bundle = hasBundles && { 'Selected bundle': `${packName(qty)} (${qty} ${qty === 1 ? 'item' : 'items'})` }
  const choices =
    qty === 1
      ? { ...bundle, ...fixed, ...Object.fromEntries(picksFor(0)) }
      : {
          ...bundle,
          ...fixed,
          ...Object.fromEntries(
            positions.filter((i) => picksFor(i).length).map((i) => [`Item ${i + 1}`, picksFor(i).map(([, v]) => v).join(', ')]),
          ),
        }
  const facts = Object.fromEntries(Object.entries(details).filter(([key]) => !pickable.some((f) => f.key === key)))
  const { top, rest, sections } = splitDetails({ ...product, details: facts })
  const texts = sections.map((f) => ({ ...f, text: details[f.key] }))
  const features = texts.find((f) => f.key === 'features')

  const missing = pickable.filter((f) => positions.some((i) => !picks[`${i}-${f.selectable}`])).map((f) => f.selectable.toLowerCase())
  const summary = missing.length
    ? `Choose ${missing.join(' and ')}`
    : qty === 1 ? picksFor(0).map(([, v]) => v).join(', ') : ''

  // Opened from a link there is no page to go back to, so go to the shop instead.
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))
  const pageUrl = window.location.origin + (shared ? sharedPath(product) : productPath(product))

  const buyLink = (className) => (
    <a
      href={whatsappUrl({ ...product, price }, choices, pageUrl)}
      target="_blank"
      rel="noopener noreferrer"
      className={`pill min-h-14 bg-(--accent-bg) px-3 text-base whitespace-nowrap text-(--accent-text) ${className}`}
    >
      <WhatsappIcon className="size-6 shrink-0" aria-hidden /> Buy on WhatsApp
    </a>
  )

  return (
    <div style={themeVars(product.color_theme)}>
      <title>{product.name}</title>
      <main className={`md:mx-auto md:max-w-[1280px] md:px-8 md:pb-16 ${shared ? 'md:pt-8' : ''}`}>
        {!shared && <nav aria-label="Breadcrumb" className="hidden min-h-15 items-center gap-2 text-sm text-muted md:flex">
          <Link to="/" className="hover:text-text">Shop</Link>
          <span aria-hidden>/</span>
          <Link to={`/?category=${category.id}`} className="shrink-0 hover:text-text">{category.label}</Link>
          <span aria-hidden>/</span>
          <span className="truncate text-text" aria-current="page">{product.name}</span>
        </nav>}
        <Gallery
          product={product}
          alone={shared}
          overlay={
            <div className="absolute inset-x-4 top-[max(1rem,env(safe-area-inset-top))] flex gap-2">
              {!shared && (
                <button onClick={goBack} aria-label="Back" className={`grid size-11 place-items-center md:hidden ${FLOATING}`}>
                  <CaretLeftIcon weight="bold" className="size-6" aria-hidden />
                </button>
              )}
              <ShareButton product={product} className={`ml-auto ${FLOATING}`} />
              {!shared && <SaveButton product={product} className={FLOATING} />}
            </div>
          }
        >
          <div className="space-y-7 px-4 pb-7 md:px-0 md:pb-0">
            <div>
              <div className="flex gap-2 text-xs font-semibold">
                <span className="rounded-full bg-(--badge-bg) px-3 py-1.5 text-(--card-text)">{category.label}</span>
                {product.is_featured && <span className="rounded-full border border-line bg-white px-3 py-1.5">Featured</span>}
              </div>
              <h1 className="mt-3 text-[26px] leading-8 font-bold break-words text-balance lg:text-4xl lg:leading-tight">{product.name}</h1>
              <p className="mt-1 break-words text-muted lg:mt-2 lg:text-lg">{product.main_highlight}</p>
              {reviews.length > 0 && (
                <button
                  onClick={() => document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' })}
                  className="flex min-h-11 items-center gap-1.5 text-sm font-semibold"
                >
                  <span className="flex text-(--accent-bg)"><Stars rating={Number(averageRating(reviews).toFixed(1))} /></span>
                  {averageRating(reviews).toFixed(1)}
                  <span className="font-medium text-muted underline underline-offset-2">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
                </button>
              )}
              <p className="mt-3 text-[26px] leading-8 font-bold text-(--accent-bg) lg:text-3xl" aria-live="polite">
                <span key={price} className="inline-block animate-rise">{formatPrice(price)}</span>
                {saving > 0 && (
                  <s className="ml-2.5 text-lg font-medium text-muted"><span className="sr-only">Instead of </span>{formatPrice(separate)}</s>
                )}
              </p>
              {saving > 0 && <p className="mt-1.5 text-sm font-semibold text-(--accent-bg)">You save {formatPrice(saving)} ({percent}%)</p>}
            </div>

            <CodNotice available={hasCod(product)} />

            {hasBundles && <PackSelector options={options} value={qty} onChange={setQty} />}

            {qty === 1 && pickable.map((field) => picker(field, 0))}

            {qty > 1 && pickable.length > 0 && (
              <section>
                <h2 className="mb-3 text-base font-bold">Choose for Each Item</h2>
                <ol className="animate-rise divide-y divide-line rounded-3xl border border-line bg-white px-4">
                  {positions.map((i) => (
                    <li key={i} className="space-y-3 py-4">
                      <p className="text-[15px] font-bold">Item {i + 1}</p>
                      {pickable.map((field) => picker(field, i, { compact: true, itemName: `item ${i + 1}` }))}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Stays at the bottom of the window until its place in the page is reached. Phones have the buy bar instead. */}
            <div className="sticky bottom-0 z-10 -mx-1 -my-3 hidden bg-page px-1 py-3 md:block">
              {buyLink('w-full')}
              {summary && <p className="mt-2 text-center text-sm text-muted" aria-live="polite">{summary}</p>}
            </div>

            <Highlights fields={top} details={details} />
          </div>
        </Gallery>

        <div className="relative z-10 space-y-7 bg-page px-4 pb-8 md:space-y-12 md:px-0 md:pt-14 md:pb-0">
          <div className="space-y-7 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-12 lg:space-y-0">
            <div className="space-y-7 md:space-y-9">
              {features && <OpenSection label={features.label} section={features.section} text={features.text} />}

              <section>
                <h2 className="mb-2 text-base font-bold md:mb-3 md:text-xl">Description</h2>
                <p className="text-[15px] leading-relaxed break-words whitespace-pre-line text-text/85">{product.description}</p>
              </section>

              <Specs fields={rest} details={details} />
            </div>

            <Accordion sections={[...texts.filter((f) => f !== features), ...STORE_SECTIONS]} />
          </div>

          {reviews.length > 0 && <Reviews reviews={reviews} onPhoto={setPhoto} />}
        </div>
      </main>

      <div className="sticky bottom-0 z-30 flex items-center gap-4 border-t border-line bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="min-w-0 max-w-2/5">
          <p className="text-lg leading-tight font-bold">{formatPrice(price)}</p>
          {hasBundles && (
            <p className="truncate text-xs font-semibold" aria-live="polite">
              {packName(qty)} ({qty} {qty === 1 ? 'item' : 'items'})
            </p>
          )}
          {summary && <p className="truncate text-xs text-muted" aria-live="polite">{summary}</p>}
        </div>
        {buyLink('flex-1')}
      </div>

      <Presence>{photo && <ReviewPhoto {...photo} onChange={setPhoto} onClose={() => setPhoto(null)} />}</Presence>
    </div>
  )
}
