const CODE_LENGTH = 6

const slugify = (name) =>
  name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // é becomes e
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '') || 'product'

/** "crimson-zari-saree-ab9dc5". The code finds the product, so a link still works after the product is renamed. */
export const productSlug = (product) => `${slugify(product.name)}-${product.id.slice(0, CODE_LENGTH)}`

export const productPath = (product) => `/product/${encodeURIComponent(productSlug(product))}`

/** The link for customers. It opens the product on its own, with no way into the rest of the shop. */
export const sharedPath = (product) => `/p/${encodeURIComponent(productSlug(product))}`

/** The start of the id for the product in an address: all of it in older links, the code in newer ones. */
export function idFromSlug(slug) {
  if (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(slug)) return slug.toLowerCase()
  return slug.match(new RegExp(`(?:^|-)([0-9a-f]{${CODE_LENGTH}})$`, 'i'))?.[1].toLowerCase()
}

/** The lowest and the highest id with this start. An id can't be searched as text, so products are found between the two. */
export const idRange = (start) =>
  ['0', 'f'].map((digit) => start + '00000000-0000-0000-0000-000000000000'.slice(start.length).replaceAll('0', digit))
