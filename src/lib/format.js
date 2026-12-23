import { CURRENCY, LOCALE } from '../config/store.js'

export function formatPrice(price) {
  const value = Number(price)
  return new Intl.NumberFormat(LOCALE, {
    style: 'currency',
    currency: CURRENCY,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value)
}

/** Any details value as readable text. Colours are stored as { name, hex }. */
export const formatValue = (value) =>
  [value].flat().map((v) => (typeof v === 'object' ? v.name : String(v))).join(', ')

/** Digits only, country code first. 11+ digits catches a local number missing its country code. */
export const isWhatsappNumber = (value) => /^[1-9]\d{10,14}$/.test(value)

export function whatsappUrl(product, choices, pageUrl) {
  const lines = [
    "Hi, I'd like to order:",
    `*${product.name}*`,
    `Price: ${formatPrice(product.price)}`,
    ...Object.entries(choices).map(([label, value]) => `${label}: ${value}`),
    pageUrl,
  ]
  return `https://wa.me/${product.whatsapp_number}?text=${encodeURIComponent(lines.join('\n'))}`
}
