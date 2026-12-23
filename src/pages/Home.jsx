import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRightIcon, MagnifyingGlassMinusIcon, PackageIcon, SquaresFourIcon, WarningIcon,
} from '@phosphor-icons/react'
import BottomNav from '../components/BottomNav'
import EmptyState from '../components/EmptyState'
import ProductGrid from '../components/ProductGrid'
import ProductImage from '../components/ProductImage'
import ScrollRow from '../components/ScrollRow'
import SearchBox from '../components/SearchBox'
import { HomeSkeleton } from '../components/Skeletons'
import { CATEGORIES, getCategory, listColor } from '../config/categoryFields'
import { themeVars } from '../config/themes'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/format'
import { productPath } from '../lib/links'

const TABS = [{ id: null, label: 'All', icon: SquaresFourIcon }, ...CATEGORIES]
const PREVIEW_COUNT = 4

/** Large screens only: one product, next to the categories. */
function Hero({ products }) {
  const product = products.find((p) => p.is_featured && p.images?.length) ?? products[0]
  return (
    <div className="hidden animate-rise gap-5 md:grid lg:grid-cols-[1.9fr_1fr]">
      <Link
        to={productPath(product)}
        style={themeVars(listColor(product))}
        className="group grid min-h-90 grid-cols-2 overflow-hidden rounded-[32px] bg-(--card-bg) text-(--card-text) xl:min-h-110"
      >
        <span className="flex min-w-0 flex-col items-start justify-center p-8 xl:p-12">
          <span className="rounded-full bg-(--badge-bg) px-3 py-1.5 text-xs font-semibold">{product.is_featured ? 'Featured' : 'Just in'}</span>
          <span className="mt-4 line-clamp-3 text-3xl leading-tight font-bold break-words text-balance xl:text-[44px] xl:leading-[1.1]">{product.name}</span>
          <span className="mt-3 line-clamp-2 max-w-full break-words xl:text-lg">{product.main_highlight}</span>
          <span className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <span className="pill min-h-12 bg-(--accent-bg) px-6 text-base text-(--accent-text)">
              View product <ArrowRightIcon weight="bold" className="size-4" aria-hidden />
            </span>
            <span className="text-xl font-bold">{formatPrice(product.price)}</span>
          </span>
        </span>
        <span className="relative overflow-hidden">
          <ProductImage src={product.images?.[0]} eager className="absolute inset-0 size-full transition-transform duration-500 group-hover:scale-[1.03]" />
        </span>
      </Link>
      <ul className="grid grid-cols-4 gap-4 lg:grid-cols-2 lg:gap-5">
        {CATEGORIES.map(({ id, label, color, icon: Icon }) => {
          const count = products.filter((p) => p.category === id).length
          return (
            <li key={id}>
              <Link to={`/?category=${id}`} className="flex h-full flex-col justify-between gap-5 rounded-3xl border border-line bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:border-muted/50 hover:shadow-lg hover:shadow-black/5">
                <span style={themeVars(color)} className="grid size-13 place-items-center rounded-full bg-(--badge-bg) text-(--accent-bg)"><Icon weight="duotone" className="size-7" aria-hidden /></span>
                <span className="font-semibold">
                  {label}
                  <span className="block text-sm font-normal text-muted">{count} {count === 1 ? 'item' : 'items'}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Section({ title, products, to }) {
  return (
    <section>
      <div className="mb-2 flex min-h-11 md:mb-3 items-center justify-between">
        <h2 className="text-xl font-bold md:text-2xl">{title}</h2>
        {products.length > PREVIEW_COUNT && (
          <Link to={to} aria-label={`View all ${title}`} className="flex min-h-11 items-center gap-1 pl-3 text-sm font-semibold">
            View All <ArrowRightIcon weight="bold" className="size-4" aria-hidden />
          </Link>
        )}
      </div>
      {products.length ? (
        <ProductGrid products={products.slice(0, PREVIEW_COUNT + 1)} preview />
      ) : (
        <EmptyState icon={PackageIcon} title="Coming soon" text={`New ${title.toLowerCase()} products will show up here.`} compact />
      )}
    </section>
  )
}

export default function Home() {
  const { products, status, retry } = useStore()
  // Category and search live in the URL, so Back from a product returns to the same list.
  const [params, setParams] = useSearchParams()
  const category = params.get('category')
  const query = params.get('q') ?? ''

  // "new" is the full New Arrivals list.
  const active = getCategory(category)
  const view = active ? active.label : category === 'new' ? 'New Arrivals' : null

  const clearSearch = () => {
    const next = new URLSearchParams(params)
    next.delete('q')
    setParams(next, { replace: true })
  }

  const linkTo = (id) => {
    const next = new URLSearchParams()
    if (id) next.set('category', id)
    if (query.trim()) next.set('q', query)
    return `/?${next}`
  }

  const term = query.trim().toLowerCase()
  const inCategory = active ? products.filter((p) => p.category === active.id) : products
  const visible = term
    ? inCategory.filter((p) => `${p.name}\n${p.main_highlight}`.toLowerCase().includes(term))
    : inCategory

  let content
  if (status === 'loading') content = <HomeSkeleton />
  else if (status === 'error') {
    content = (
      <EmptyState icon={WarningIcon} title="Products couldn't be loaded" text="Check your internet connection and try again.">
        <button onClick={retry} className="pill bg-ink text-white">Try again</button>
      </EmptyState>
    )
  } else if (term) {
    content = visible.length ? (
      <section>
        <h2 className="mb-3 text-xl font-bold md:mb-5 md:text-3xl">
          Results{active && ` in ${view}`} <span className="text-base font-medium text-muted">{visible.length}</span>
        </h2>
        <ProductGrid products={visible} />
      </section>
    ) : (
      <EmptyState icon={MagnifyingGlassMinusIcon} title={`No results for "${query.trim()}"`} text={active ? `Nothing in ${view} matches. Try another word or search all products.` : 'Try a shorter or different word.'}>
        <div className="flex gap-2">
          <button onClick={clearSearch} className="pill bg-ink text-white">Clear search</button>
          {active && <Link to={`/?q=${encodeURIComponent(query)}`} className="pill border border-line bg-white">Search all</Link>}
        </div>
      </EmptyState>
    )
  } else if (!products.length) {
    content = <EmptyState icon={PackageIcon} title="The shop is being stocked" text="Products will appear here soon." />
  } else if (view) {
    content = (
      <section>
        <h2 className="mb-3 text-xl font-bold md:mb-5 md:text-3xl">
          {view} <span className="text-base font-medium text-muted">{visible.length || ''}</span>
        </h2>
        {visible.length ? (
          <ProductGrid products={visible} />
        ) : (
          <EmptyState icon={active.icon} title={`Nothing in ${view} yet`} text="Check back soon, or browse the rest of the shop.">
            <Link to="/" className="pill bg-ink text-white">View all products</Link>
          </EmptyState>
        )}
      </section>
    )
  } else {
    content = (
      <div className="space-y-6 md:space-y-12">
        <Hero products={products} />
        <Section title="New Arrivals" products={products} to="/?category=new" />
        {CATEGORIES.map((c) => (
          <Section
            key={c.id}
            title={c.label}
            products={products.filter((p) => p.category === c.id)}
            to={`/?category=${c.id}`}
          />
        ))}
      </div>
    )
  }

  return (
    <>
      <title>Shop</title>
      <h1 className="sr-only">Shop</h1>
      <main className="pb-28 md:pb-16">
        {/* Stays on top while the products scroll. On very short screens (a phone on its side) it scrolls away. */}
        <div className="top-0 z-20 md:hidden border-b border-line bg-page pt-[max(0.75rem,env(safe-area-inset-top))] [@media(height>=480px)]:sticky">
          <SearchBox className="mx-4" />

          <nav aria-label="Categories">
            <ScrollRow className="gap-2 px-4 py-3">
              {TABS.map(({ id, label, color, icon: Icon }) => {
                const current = id === (active?.id ?? null) && category !== 'new'
                return (
                  <Link
                    key={label}
                    to={linkTo(id)}
                    aria-current={current ? 'page' : undefined}
                    ref={(el) => {
                      // Bring the active tab into view without moving the page vertically.
                      if (!el || !current) return
                      const row = el.parentElement
                      row.scrollLeft = el.offsetLeft - row.offsetLeft - (row.clientWidth - el.clientWidth) / 2
                    }}
                    className="flex w-18 shrink-0 flex-col items-center gap-2 text-[13px] font-medium"
                  >
                    <span
                      style={color && themeVars(color)}
                      className={`grid size-15 place-items-center rounded-full transition ${
                        color
                          ? current ? 'bg-(--accent-bg) text-(--accent-text)' : 'bg-(--badge-bg) text-(--accent-bg)'
                          : current ? 'bg-ink text-white' : 'border border-line bg-white'
                      }`}
                    >
                      <Icon weight={current ? 'fill' : 'duotone'} className="size-7" aria-hidden />
                    </span>
                    {label}
                  </Link>
                )
              })}
            </ScrollRow>
          </nav>
        </div>

        <div key={category} className="wrap animate-page pt-4 md:pt-8 [&_a]:scroll-mt-48 [&_button]:scroll-mt-48">{content}</div>
      </main>
      <BottomNav isHome={!view} />
    </>
  )
}
