import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CaretLeftIcon, MagnifyingGlassMinusIcon, StarIcon, WarningIcon } from '@phosphor-icons/react'
import EmptyState from '../components/EmptyState'
import Gallery from '../components/product/Gallery'
import CodNotice from '../components/product/CodNotice'
import OptionSelector from '../components/product/OptionSelector'
import PackSelector from '../components/product/PackSelector'
import Presence from '../components/Presence'
import ProductGrid from '../components/ProductGrid'
import Reviews, { ReviewPhoto } from '../components/product/Reviews'
import { Accordion, Highlights, OpenSection, Panel, Specs } from '../components/product/ProductInfo'
import SaveButton from '../components/SaveButton'
import WhatsappIcon from '../components/WhatsappIcon'
import { DetailSkeleton } from '../components/Skeletons'
import { getCategory, splitDetails } from '../config/categoryFields'
import { STORE_SECTIONS } from '../config/store'
import { themeVars } from '../config/themes'
import { useStore } from '../context/StoreContext'
import { formatPrice, formatValue, whatsappUrl } from '../lib/format'
import { buyOptions, hasCod, packName, packSaving } from '../lib/packs'
import { fetchProduct } from '../lib/products'
import { averageRating, getReviews } from '../lib/reviews'

export default function ProductDetail() {
  const { id } = useParams()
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
  const product = fresh.product === undefined ? products.find((p) => p.id === id) : fresh.product

  if (product) return <ProductView key={product.id} product={product} />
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
          <Link to="/" className="pill bg-ink text-white">Go to the shop</Link>
        </EmptyState>
      )}
    </div>
  )
}

const FLOATING = 'rounded-full bg-white/95 text-text shadow-sm'

function ProductView({ product }) {
  const navigate = useNavigate()
  const { products } = useStore()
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

  // Products from the same category first, then the rest of the shop.
  const others = products.filter((p) => p.id !== product.id)
  const related = [...others.filter((p) => p.category === product.category), ...others.filter((p) => p.category !== product.category)].slice(0, 5)

  // Opened from a shared link there is no page to go back to, so go to the shop instead.
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))
  const pageUrl = `${window.location.origin}/product/${product.id}`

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
      <main className="px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6 md:mx-auto md:max-w-[1280px] md:px-8 md:pt-0 md:pb-16">
        <nav aria-label="Breadcrumb" className="hidden min-h-15 items-center gap-2 text-sm text-muted md:flex">
          <Link to="/" className="hover:text-text">Shop</Link>
          <span aria-hidden>/</span>
          <Link to={`/?category=${category.id}`} className="shrink-0 hover:text-text">{category.label}</Link>
          <span aria-hidden>/</span>
          <span className="truncate text-text" aria-current="page">{product.name}</span>
        </nav>
        <Gallery
          product={product}
          overlay={
            <div className="absolute inset-x-3 top-3 flex justify-between md:justify-end">
              <button onClick={goBack} aria-label="Back" className={`grid size-11 place-items-center transition active:scale-90 md:hidden ${FLOATING}`}>
                <CaretLeftIcon weight="bold" className="size-6" aria-hidden />
              </button>
              <SaveButton product={product} className={FLOATING} />
            </div>
          }
        >
          {/* Everything needed to order, in one place. */}
          <div className="panel space-y-6 p-4 md:p-6 lg:p-7">
            <div>
              <div className="flex min-h-11 items-center justify-between gap-3 text-sm">
                <p className="flex min-w-0 items-center gap-2 text-muted">
                  {category.label}
                  {product.is_featured && (
                    <span className="flex items-center gap-1 rounded-full bg-(--badge-bg) px-2.5 py-1 text-xs font-semibold text-(--card-text)">
                      <StarIcon weight="fill" className="size-3" aria-hidden /> Featured
                    </span>
                  )}
                </p>
                {reviews.length > 0 && (
                  <button
                    onClick={() => document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' })}
                    className="flex min-h-11 shrink-0 items-center gap-1 font-semibold"
                  >
                    <StarIcon weight="fill" className="size-4.5 text-(--accent-bg)" aria-hidden />
                    <span className="sr-only">Rated </span>
                    {averageRating(reviews).toFixed(1)}
                    <span className="ml-0.5 font-normal text-muted underline underline-offset-3">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>
                  </button>
                )}
              </div>
              <h1 className="mt-1 text-2xl leading-8 font-bold tracking-tight break-words text-balance lg:text-[34px] lg:leading-10">{product.name}</h1>
              <p className="mt-1.5 break-words text-muted lg:text-lg">{product.main_highlight}</p>
              <p className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5" aria-live="polite">
                <span key={price} className="animate-rise text-3xl leading-9 font-extrabold tracking-tight lg:text-4xl">{formatPrice(price)}</span>
                {saving > 0 && (
                  <>
                    <s className="text-lg text-muted"><span className="sr-only">Instead of </span>{formatPrice(separate)}</s>
                    <span className="rounded-full bg-(--badge-bg) px-3 py-1 text-sm font-semibold text-(--card-text)">You save {formatPrice(saving)} ({percent}%)</span>
                  </>
                )}
              </p>
            </div>

            {hasBundles && <PackSelector options={options} value={qty} onChange={setQty} />}

            {qty === 1 && pickable.map((field) => picker(field, 0))}

            {qty > 1 && pickable.length > 0 && (
              <section>
                <h2 className="mb-3 text-base font-bold">Choose for Each Item</h2>
                <ol className="animate-rise space-y-3">
                  {positions.map((i) => (
                    <li key={i} className="space-y-3 rounded-2xl bg-page p-4 ring-1 ring-line">
                      <p className="text-[15px] font-bold">Item {i + 1}</p>
                      {pickable.map((field) => picker(field, i, { compact: true, itemName: `item ${i + 1}` }))}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <CodNotice available={hasCod(product)} />

            {/* Stays at the bottom of the window until its place in the card is reached. Phones have the buy bar instead. */}
            <div className="sticky bottom-0 z-10 -mx-6 -mt-2 -mb-6 hidden rounded-b-[26px] bg-white px-6 pt-3 pb-6 md:block lg:-mx-7 lg:-mb-7 lg:rounded-b-[30px] lg:px-7">
              {buyLink('w-full')}
              {summary && <p className="mt-2 text-center text-sm text-muted" aria-live="polite">{summary}</p>}
            </div>
          </div>

          <Highlights fields={top} details={details} />
        </Gallery>

        <div className="mt-3 space-y-3 md:mt-10 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-5 lg:space-y-0">
          <div className="space-y-3 lg:space-y-5">
            <Panel title="Description">
              <p className="text-[15px] leading-relaxed break-words whitespace-pre-line text-text/85">{product.description}</p>
            </Panel>
            {features && <OpenSection label={features.label} section={features.section} text={features.text} />}
            <Specs fields={rest} details={details} />
          </div>
          <Accordion sections={[...texts.filter((f) => f !== features), ...STORE_SECTIONS]} />
        </div>

        {reviews.length > 0 && (
          <div className="mt-8 md:mt-14">
            <Reviews reviews={reviews} onPhoto={setPhoto} />
          </div>
        )}

        {related.length > 0 && (
          <section className="mt-8 md:mt-14">
            <h2 className="mb-3 px-1 text-xl font-bold md:mb-5 md:px-0 md:text-2xl">You May Also Like</h2>
            <ProductGrid products={related} preview />
          </section>
        )}
      </main>

      <div className="sticky bottom-0 z-30 flex items-center gap-4 rounded-t-[26px] bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgb(0_0_0/0.08)] md:hidden">
        <div className="min-w-0 max-w-2/5">
          <p className="text-xl leading-6 font-extrabold tracking-tight">{formatPrice(price)}</p>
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
