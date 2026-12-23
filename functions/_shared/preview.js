import { formatPrice } from '../../src/lib/format.js'
import { idFromSlug, idRange } from '../../src/lib/links.js'

/**
 * Apps like WhatsApp read a page without running its code, so for them every product would look the same.
 * This adds the product's name, price and photo to the page before it is sent. Runs on Cloudflare Pages.
 */
export async function productPage({ request, env, params }) {
  const url = new URL(request.url)
  const [page, product] = await Promise.all([
    env.ASSETS.fetch(new URL('/', url)),
    // A preview is only an extra: the page must open even when the product can't be read here.
    findProduct(env, params.slug).catch((error) => console.warn('No preview:', error.message)),
  ])
  if (!product) return page

  const text = [formatPrice(product.price), product.main_highlight].filter(Boolean).join(' · ')
  const image = product.images?.[0]
  const tags = {
    'og:type': 'website',
    'og:title': product.name,
    'og:description': text,
    'og:url': url.origin + url.pathname,
    ...(image && { 'og:image': image, 'og:image:alt': product.name }),
    'twitter:card': image ? 'summary_large_image' : 'summary',
  }
  const html = Object.entries(tags).map(([key, value]) => `<meta property="${key}" content="${escape(value)}" />`).join('')

  return new HTMLRewriter()
    .on('title', { element: (el) => el.setInnerContent(product.name) })
    .on('meta[name="description"]', { element: (el) => el.setAttribute('content', text) })
    // At the start, because some apps read only the first part of a page.
    .on('head', { element: (el) => el.prepend(html, { html: true }) })
    .transform(page)
}

async function findProduct(env, slug) {
  const start = idFromSlug(slug)
  if (!start) return
  const [lowest, highest] = idRange(start)
  const query = `select=name,main_highlight,price,images&id=gte.${lowest}&id=lte.${highest}&order=created_at&limit=1`
  const response = await fetch(`${env.VITE_SUPABASE_URL}/rest/v1/products?${query}`, {
    headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY },
    signal: AbortSignal.timeout(3000),
  })
  if (!response.ok) throw new Error(`Supabase answered ${response.status}`)
  return (await response.json())[0]
}

const escape = (value) =>
  String(value).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
