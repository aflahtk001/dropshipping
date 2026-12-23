import { COD_BY_DEFAULT } from '../config/store'

/*
 * Bundles: one product sold as a double, triple and so on, each with its own total price.
 * Stored as details.packs = [{ qty: 2, price: 1500 }]. The product's normal price is the single.
 */
const NAMES = { 1: 'Single', 2: 'Double', 3: 'Triple' }
export const packName = (qty) => NAMES[qty] ?? `Pack of ${qty}`

/** How much a bundle saves against buying the same number of singles. 0 when it is not cheaper. */
export function packSaving(singlePrice, { qty, price }) {
  const separate = Number(singlePrice) * qty
  const saving = Math.max(0, separate - price)
  return { separate, saving, percent: separate ? Math.floor((saving / separate) * 100) : 0 }
}

/** Every way to buy a product, the single first. */
export const buyOptions = (product) => [
  { qty: 1, price: Number(product.price) },
  ...[...(product.details?.packs ?? [])].sort((a, b) => a.qty - b.qty),
]

export const hasCod = (product) => product?.details?.cod ?? COD_BY_DEFAULT
