// Shop-wide settings. Change the currency here if you don't sell in rupees.
export const CURRENCY = 'INR'
export const LOCALE = 'en-IN'

// Used for products where Cash on Delivery has not been set in admin yet.
export const COD_BY_DEFAULT = true

// Sections shown on every product page. Edit the text to match how you really work.
export const STORE_SECTIONS = [
  {
    key: 'order', label: 'How to Order', section: 'steps',
    text: [
      'Choose your size or colour, if there is a choice.',
      'Tap Buy on WhatsApp. Your message is already filled in with the product details.',
      'Send it, and we will confirm availability, delivery and payment with you.',
    ].join('\n'),
  },
  {
    key: 'delivery', label: 'Delivery and Returns', section: 'text',
    text: 'Delivery time and charges depend on your address. We confirm both on WhatsApp before you pay.\n\nAsk us about returns and exchanges for this product before you order.',
  },
]
