import {
  BabyIcon, BatteryChargingIcon, CalendarHeartIcon, ConfettiIcon, GiftIcon, LegoSmileyIcon, PaletteIcon, PencilLineIcon, RulerIcon, ScalesIcon, ScissorsIcon, StackIcon, TShirtIcon, UserIcon,
} from '@phosphor-icons/react'
import RingIcon from '../components/RingIcon'

/*
 * Every category form, attribute card and spec list is generated from this file.
 *
 * Field types: choice (pick one), multi (pick many), colors, text, number, textarea.
 * optionsBy:   options depend on the value of another field in the same category.
 * selectable:  the buyer picks one of the values on the product page.
 * section:     shown as its own section on the product page instead of in Product Details.
 *              list (bullets), steps (numbered), rows (one "Label: value" per line),
 *              qa (one "Question? Answer" per line) or text.
 * color:       every product of the category has this colour in the shop list. On its own page a product
 *              shows the Color Theme picked in admin.
 * topFields:   the three facts shown side by side on the product page, in order. A long text
 *              value moves down to Product Details when a shorter fact can take its place.
 */
/** Featured products have this colour in the shop list, whatever their category. */
const FEATURED_COLOR = '#9A6A12'

const YES_NO = ['Yes', 'No']

const FEATURES = {
  key: 'features', label: 'Key Features', type: 'textarea', section: 'list',
  hint: 'One feature per line.', placeholder: 'e.g. Soft brushed lining',
}
const FAQS = {
  key: 'faqs', label: 'Common Questions', type: 'textarea', section: 'qa',
  hint: 'One per line: the question, a question mark, then the answer.', placeholder: 'e.g. Is it lined? Yes, fully lined.',
}
const STYLING = { key: 'styling', label: 'Styling Tips', type: 'textarea', section: 'text', placeholder: 'What does it go well with?' }

export const CATEGORIES = [
  {
    id: 'dress',
    label: 'Dress',
    color: '#A8475C',
    icon: TShirtIcon,
    topFields: ['colors', 'sizes', 'dressType'],
    fields: [
      { key: 'gender', label: 'Gender Type', short: 'For', type: 'choice', options: ['Male', 'Female', 'Unisex'], default: 'Male', required: true, icon: UserIcon },
      {
        key: 'dressType', label: 'Dress Type', short: 'Style', type: 'choice', required: true, icon: TShirtIcon,
        optionsBy: {
          field: 'gender',
          options: {
            Male: ['Shirt', 'Hoodie', 'T-Shirt', 'Pants', 'Suit', 'Kurta'],
            Female: ['Gown', 'Kurti', 'Saree', 'Top', 'Hoodie', 'Co-ord Set'],
            Unisex: ['Shirt', 'Hoodie', 'T-Shirt', 'Pants', 'Co-ord Set'],
          },
        },
      },
      {
        key: 'fit', label: 'Fit', type: 'choice', icon: ScissorsIcon,
        optionsBy: {
          field: 'gender',
          options: {
            Male: ['Slim', 'Regular', 'Oversized'],
            Female: ['A-Line', 'Flared', 'Fitted', 'Relaxed'],
            Unisex: ['Regular', 'Relaxed', 'Oversized'],
          },
        },
      },
      { key: 'sizes', label: 'Available Sizes', short: 'Sizes', type: 'multi', options: ['S', 'M', 'L', 'XL', 'XXL'], selectable: 'Size', icon: RulerIcon },
      { key: 'colors', label: 'Available Colors', short: 'Colour', type: 'colors', selectable: 'Colour', icon: PaletteIcon },
      { key: 'fabric', label: 'Fabric Material', type: 'text', placeholder: 'e.g. 100% cotton', short: 'Fabric', icon: StackIcon },
      FEATURES,
      {
        key: 'sizeGuide', label: 'Size Guide', type: 'textarea', section: 'rows',
        hint: 'One size per line, e.g. M: Chest 40 in, Length 28 in', placeholder: 'M: Chest 40 in, Length 28 in',
      },
      STYLING,
      { key: 'care', label: 'Care Instructions', type: 'textarea', section: 'text', placeholder: 'e.g. Machine wash cold' },
      FAQS,
    ],
  },
  {
    id: 'toys',
    label: 'Toys',
    color: '#1D6C9C',
    icon: LegoSmileyIcon,
    topFields: ['ageGroup', 'material', 'battery'],
    fields: [
      { key: 'ageGroup', label: 'Age Group', type: 'choice', options: ['0 to 2 yrs', '3 to 5 yrs', '6 to 8 yrs', '9+ yrs'], required: true, icon: BabyIcon },
      { key: 'material', label: 'Material', type: 'text', placeholder: 'e.g. Beech wood', icon: StackIcon },
      { key: 'safety', label: 'Safety Certification', type: 'text', placeholder: 'e.g. BIS, EN71' },
      { key: 'battery', label: 'Battery Required', short: 'Battery', type: 'choice', options: YES_NO, icon: BatteryChargingIcon },
      { key: 'dimensions', label: 'Dimensions', type: 'text', placeholder: 'e.g. 20 x 12 x 8 cm', short: 'Size', icon: RulerIcon },
      FEATURES,
      { key: 'howToPlay', label: 'How to Play', type: 'textarea', section: 'steps', hint: 'One step per line.' },
      { key: 'skills', label: 'Skills It Builds', type: 'textarea', section: 'list', hint: 'One skill per line.', placeholder: 'e.g. Hand-eye coordination' },
      { key: 'careSafety', label: 'Safety and Care', type: 'textarea', section: 'text', placeholder: 'e.g. Wipe clean. Play with an adult nearby.' },
      FAQS,
    ],
  },
  {
    id: 'gift_items',
    label: 'Gift Items',
    color: '#3C7A56',
    icon: GiftIcon,
    topFields: ['occasion', 'personalization', 'giftWrap'],
    fields: [
      { key: 'occasion', label: 'Occasion', type: 'choice', options: ['Birthday', 'Wedding', 'Anniversary', 'Festive', 'Corporate'], required: true, icon: ConfettiIcon },
      { key: 'personalization', label: 'Personalization Available', short: 'Personalized', type: 'choice', options: YES_NO, icon: PencilLineIcon },
      { key: 'giftWrap', label: 'Gift Wrap Included', short: 'Gift Wrap', type: 'choice', options: YES_NO, icon: GiftIcon },
      { key: 'boxContents', label: "What's in the Box", type: 'textarea', section: 'list', hint: 'One item per line.', placeholder: 'What is inside the box?' },
      FEATURES,
      { key: 'perfectFor', label: 'Perfect For', type: 'textarea', section: 'list', hint: 'One idea per line.', placeholder: 'e.g. Parents' },
      { key: 'giftMessage', label: 'Gift Message', type: 'textarea', section: 'text', placeholder: 'How can the buyer add a message?' },
      { key: 'storage', label: 'Storage and Care', type: 'textarea', section: 'text', placeholder: 'e.g. Keep in a cool, dry place' },
      FAQS,
    ],
  },
  {
    id: 'ornaments',
    label: 'Ornaments',
    color: '#75508C',
    icon: RingIcon,
    topFields: ['ornamentType', 'material', 'weight'],
    fields: [
      { key: 'ornamentType', label: 'Ornament Type', short: 'Type', type: 'choice', options: ['Necklace', 'Earrings', 'Bracelet', 'Ring', 'Bangle', 'Decor'], required: true, icon: RingIcon },
      { key: 'material', label: 'Material', type: 'choice', options: ['Gold Plated', 'Silver', 'Brass', 'Artificial', 'Wood'], icon: StackIcon },
      { key: 'weight', label: 'Weight', type: 'text', placeholder: 'e.g. 12 g', icon: ScalesIcon },
      { key: 'occasion', label: 'Occasion', type: 'text', placeholder: 'e.g. Wedding, daily wear', icon: CalendarHeartIcon },
      FEATURES,
      { key: 'sizeFit', label: 'Size and Fit', type: 'textarea', section: 'text', placeholder: 'e.g. Adjustable, fits most wrists' },
      STYLING,
      { key: 'care', label: 'Care Instructions', type: 'textarea', section: 'text', placeholder: 'e.g. Keep away from perfume' },
      FAQS,
    ],
  },
]

export const DEFAULT_CATEGORY = 'dress'

export const getCategory = (id) => CATEGORIES.find((c) => c.id === id)

/** The colour of a product in the shop list. */
export const listColor = (product) => (product.is_featured ? FEATURED_COLOR : getCategory(product.category)?.color)

export const getOptions = (field, details) =>
  field.optionsBy
    ? (field.optionsBy.options[details[field.optionsBy.field]] ?? [])
    : (field.options ?? [])

export const isEmpty = (value) =>
  value == null || value === '' || (Array.isArray(value) && value.length === 0)

export const getDefaults = (categoryId) =>
  Object.fromEntries(
    getCategory(categoryId).fields.filter((f) => f.default).map((f) => [f.key, f.default]),
  )

/** Set one field, clearing any dependent field whose old value is no longer an option. */
export function setDetail(categoryId, details, key, value) {
  const next = { ...details, [key]: value }
  for (const field of getCategory(categoryId).fields) {
    if (field.optionsBy?.field === key && !getOptions(field, next).includes(next[field.key])) {
      delete next[field.key]
    }
  }
  return next
}

/** Keep only this category's filled-in fields, ready to store in the details column. */
export const cleanDetails = (categoryId, details) =>
  Object.fromEntries(
    getCategory(categoryId)
      .fields.map((f) => [f.key, typeof details[f.key] === 'string' ? details[f.key].trim() : details[f.key]])
      .filter(([, value]) => !isEmpty(value)),
  )

/** "12 g (pair)" becomes ["12 g", "pair"], so the note can go on its own smaller line. */
export const splitNote = (text) => {
  const match = /^(.+?)\s*\((.+)\)$/.exec(text)
  return match ? [match[1], match[2]] : [text, '']
}

/** Split a product's filled-in fields into the three highlighted facts, the remaining specs, and the sections. */
export function splitDetails(product) {
  const category = getCategory(product.category)
  const details = product.details ?? {}
  const all = category.fields.filter((f) => !isEmpty(details[f.key]))
  const filled = all.filter((f) => !f.section)
  const preferred = category.topFields.map((key) => filled.find((f) => f.key === key)).filter(Boolean)
  const candidates = [...preferred, ...filled.filter((f) => !preferred.includes(f))]
  const fits = (f) => f.type !== 'text' || splitNote(details[f.key])[0].length <= 14
  const top = [...candidates.filter(fits), ...candidates.filter((f) => !fits(f))].slice(0, 3)
  return { top, rest: filled.filter((f) => !top.includes(f)), sections: all.filter((f) => f.section) }
}
