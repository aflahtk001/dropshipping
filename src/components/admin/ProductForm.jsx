import { useEffect, useRef, useState } from 'react'
import {
  CATEGORIES, cleanDetails, DEFAULT_CATEGORY, getCategory, getDefaults, isEmpty, setDetail,
} from '../../config/categoryFields'
import { DEFAULT_THEME, isHex, THEMES } from '../../config/themes'
import { useStore } from '../../context/StoreContext'
import { formatPrice, isWhatsappNumber } from '../../lib/format'
import { hasCod, packName } from '../../lib/packs'
import { deleteImages, fetchProduct, saveProduct, uploadImage } from '../../lib/products'
import Spinner from '../Spinner'
import DynamicField from './DynamicField'
import Field from './Field'
import ImageUploader from './ImageUploader'
import PackEditor from './PackEditor'
import Switch from './Switch'
import ThemePicker from './ThemePicker'

const TEXT_FIELDS = {
  name: 'Enter a product name.',
  main_highlight: 'Enter a short highlight.',
  description: 'Enter a description.',
}

function initialForm(product, lastNumber) {
  return {
    name: product?.name ?? '',
    price: product ? String(product.price) : '',
    main_highlight: product?.main_highlight ?? '',
    description: product?.description ?? '',
    whatsapp_number: product?.whatsapp_number ?? lastNumber ?? '',
    is_featured: product?.is_featured ?? false,
    color_theme: product?.color_theme ?? DEFAULT_THEME,
    category: product?.category ?? DEFAULT_CATEGORY,
    cod: hasCod(product),
    // A new product starts with an empty double and triple. A bundle without a price is not offered.
    packs: (product ? (product.details?.packs ?? []) : [{ qty: 2, price: '' }, { qty: 3, price: '' }])
      .map(({ qty, price }) => ({ key: `start-${qty}`, qty, price: String(price) })),
  }
}

const isPrice = (text) => /^\d+(\.\d{1,2})?$/.test(text.trim()) && Number(text) > 0

/** The bundles that have a price, smallest first. */
const filledPacks = (packs) => packs.filter((pack) => pack.price).sort((a, b) => a.qty - b.qty)

/** The first problem in the bundle prices, or undefined. */
function packError(packs, singlePrice) {
  for (const { qty, price } of filledPacks(packs)) {
    const name = packName(qty)
    if (!isPrice(price)) return `${name}: enter a total price above 0, numbers only.`
    if (isPrice(singlePrice) && Number(price) >= qty * Number(singlePrice)) {
      return `${name}: the price should be below ${formatPrice(qty * Number(singlePrice))}, which is what ${qty} singles cost.`
    }
  }
}

function validate(form, details, images) {
  const errors = {}
  for (const [key, message] of Object.entries(TEXT_FIELDS)) {
    if (!form[key].trim()) errors[key] = message
  }
  if (!isPrice(form.price)) {
    errors.price = 'Enter a price above 0, numbers only.'
  }
  const packs = packError(form.packs, form.price)
  if (packs) errors.packs = packs
  if (!form.whatsapp_number) errors.whatsapp_number = 'Enter the WhatsApp number that receives orders.'
  else if (/\D/.test(form.whatsapp_number)) errors.whatsapp_number = 'Use digits only.'
  else if (!isWhatsappNumber(form.whatsapp_number)) {
    errors.whatsapp_number = 'Include the country code, 11 to 15 digits in total. Example: 919876543210.'
  }
  if (!images.length) errors.images = 'Add at least one photo.'
  if (!THEMES[form.color_theme] && !isHex(form.color_theme)) {
    errors.color_theme = 'Pick a theme, or enter a full colour code like #7A5CFF.'
  }
  for (const field of getCategory(form.category).fields) {
    if (field.required && isEmpty(details[field.key])) errors[field.key] = `${field.label} is required.`
  }
  return errors
}

export default function ProductForm({ product, lastNumber, onDirty, onDone, onCancel }) {
  const { refresh } = useStore()
  const [form, setForm] = useState(() => initialForm(product, lastNumber))
  // Kept per category, so switching category and back does not lose what was typed.
  const [detailsBy, setDetailsBy] = useState(() =>
    Object.fromEntries(
      CATEGORIES.map((c) => [c.id, c.id === product?.category ? (product.details ?? {}) : getDefaults(c.id)]),
    ),
  )
  const [images, setImages] = useState(() => (product?.images ?? []).map((url) => ({ key: url, url })))
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [progress, setProgress] = useState('')
  const formRef = useRef(null)

  // Tell the page whether leaving now would lose anything.
  const content = JSON.stringify([form, detailsBy, images.map((image) => image.key)])
  const saved = useRef(content)
  useEffect(() => onDirty(content !== saved.current), [content, onDirty])

  const category = getCategory(form.category)
  const details = detailsBy[form.category]

  const clearError = (...keys) =>
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => !keys.includes(k))))

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    clearError(key)
  }

  // Bring the first problem into view after a failed save.
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (attempt) formRef.current.querySelector('[data-error]')?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [attempt])

  const submit = async (e) => {
    e.preventDefault()
    if (progress) return
    setSaveError('')
    const found = validate(form, details, images)
    setErrors(found)
    if (Object.keys(found).length) {
      setAttempt((n) => n + 1)
      return
    }

    try {
      const uploaded = [...images]
      const pending = uploaded.filter((image) => image.file).length
      let done = 0
      for (const [i, image] of uploaded.entries()) {
        if (!image.file) continue
        setProgress(`Compressing and uploading photo ${++done} of ${pending}…`)
        uploaded[i] = { key: image.key, url: await uploadImage(image.file) }
        setImages([...uploaded]) // if a later step fails, a retry won't upload this one again
      }

      setProgress('Saving…')
      const urls = uploaded.map((image) => image.url)
      const { cod, packs: typedPacks, ...columns } = form
      const packs = filledPacks(typedPacks).map(({ qty, price }) => ({ qty, price: Number(price) }))
      // Reviews are managed on their own screen: carry over the newest saved ones untouched.
      const reviews = product && (await fetchProduct(product.id))?.details?.reviews
      await saveProduct(product?.id, {
        ...columns,
        name: form.name.trim(),
        main_highlight: form.main_highlight.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        images: urls,
        details: {
          ...cleanDetails(form.category, details),
          cod,
          ...(reviews && { reviews }),
          ...(packs.length && { packs }),
        },
      })
      await deleteImages((product?.images ?? []).filter((url) => !urls.includes(url)))
      await refresh()
      onDone(product ? 'Changes saved.' : 'Product added.')
    } catch (err) {
      setSaveError(err.message)
      setProgress('')
    }
  }

  const text = (key) => ({ value: form[key], onChange: (e) => set(key, e.target.value), className: 'input' })

  return (
    <form ref={formRef} onSubmit={submit} noValidate>
      {/* One column on phones and tablets, two on computers. */}
      <div className="mx-auto max-w-6xl space-y-5 px-4 pt-2 pb-6 md:px-8 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0 lg:pb-10">
        <div className="space-y-5 lg:rounded-[28px] lg:border lg:border-line lg:bg-white lg:p-6">
          <Field name="images" label="Photos" required error={errors.images} hint="Add several photos: select them together or tap Add photos again. The main photo shows on the product card.">
            {(props) => (
              <ImageUploader
                images={images}
                inputProps={props}
                onChange={(next) => {
                  setImages(next)
                  clearError('images')
                }}
              />
            )}
          </Field>
          <Field name="name" label="Product Name" required error={errors.name}>
            {(props) => <input {...props} {...text('name')} />}
          </Field>
          <Field name="price" label="Single Price" required error={errors.price} hint="The price of 1 item.">
            {(props) => <input {...props} {...text('price')} inputMode="decimal" />}
          </Field>
          <Field name="packs" label="Bundle Prices" group error={errors.packs} hint="Choose how many items are in each bundle and type its price. The cut price and savings are worked out for you. A bundle without a price is not offered.">
            {() => <PackEditor value={form.packs} singlePrice={form.price} onChange={(value) => set('packs', value)} />}
          </Field>
        </div>

        <div className="space-y-5 lg:rounded-[28px] lg:border lg:border-line lg:bg-white lg:p-6">
          <Field name="main_highlight" label="Main Highlight" required error={errors.main_highlight} hint="One short line shown on the product card.">
            {(props) => <input {...props} {...text('main_highlight')} maxLength={80} />}
          </Field>
          <Field name="description" label="Full Description" required error={errors.description}>
            {(props) => <textarea {...props} {...text('description')} rows={5} />}
          </Field>
          <Field
            name="whatsapp_number" label="WhatsApp Number" required error={errors.whatsapp_number}
            hint="Country code first, digits only. Example: 919876543210."
          >
            {(props) => (
              <input
                {...props}
                {...text('whatsapp_number')}
                inputMode="numeric"
                // Accept a pasted "+91 98765-43210" by dropping the punctuation.
                onChange={(e) => set('whatsapp_number', e.target.value.replace(/[\s+()-]/g, ''))}
              />
            )}
          </Field>

          <Switch
            label="Cash on Delivery" hint="Shown clearly on the product page either way"
            checked={form.cod} onChange={(value) => set('cod', value)}
          />
          <Switch
            label="Featured" hint='Gives it a "Featured" label and the Featured colour in the shop list'
            checked={form.is_featured} onChange={(value) => set('is_featured', value)}
          />

          <Field name="color_theme" label="Color Theme" required error={errors.color_theme} hint="Used on this product's own page. In the shop list, each category has one colour.">
            {(props) => (
              <ThemePicker
                value={form.color_theme}
                inputProps={props}
                onChange={(value) => set('color_theme', value)}
                preview={{ name: form.name, price: Number(form.price) || 0, image: images[0]?.url, category: category.label }}
              />
            )}
          </Field>

          <Field name="category" label="Category" required group>
            {() => (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CATEGORIES.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={form.category === id}
                    onClick={() => {
                      setForm((prev) => ({ ...prev, category: id }))
                      clearError(...category.fields.map((f) => f.key))
                    }}
                    className={`flex min-h-18 flex-col items-center justify-center gap-1.5 rounded-2xl border text-sm font-medium transition ${
                      form.category === id ? 'border-ink bg-ink text-white' : 'border-line bg-white'
                    }`}
                  >
                    <Icon weight={form.category === id ? 'fill' : 'duotone'} className="size-6" aria-hidden />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </Field>
        </div>

        {[
          [`${category.label} details`, category.fields.filter((f) => !f.section)],
          ['Product page sections', category.fields.filter((f) => f.section)],
        ].map(([title, fields]) => (
          <div key={`${category.id}-${title}`} className="animate-rise space-y-5 rounded-3xl bg-surface p-4 lg:rounded-[28px] lg:p-6">
            <h2 className="font-bold">{title}</h2>
            {fields.map((field) => (
              <DynamicField
                key={`${category.id}-${field.key}`}
                field={field}
                details={details}
                error={errors[field.key]}
                onChange={(value) => {
                  setDetailsBy((prev) => ({
                    ...prev,
                    [category.id]: setDetail(category.id, prev[category.id], field.key, value),
                  }))
                  clearError(field.key)
                }}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="sticky bottom-0 z-20 border-t border-line bg-page pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-6xl px-4 md:flex md:items-center md:justify-end md:gap-5 md:px-8">
          {(saveError || Object.keys(errors).length > 0) && (
            <p role="alert" className="mb-2 animate-shake text-sm font-medium text-danger md:mb-0">
              {saveError ? `Not saved: ${saveError}` : 'Some fields need fixing before this can be saved.'}
            </p>
          )}
          <div className="flex gap-3">
            <button type="button" onClick={onCancel} disabled={!!progress} className="pill min-h-13 border border-line bg-white">Cancel</button>
            <button disabled={!!progress} className="pill min-h-13 flex-1 bg-ink text-base text-white md:min-w-52">
              {progress ? <><Spinner /> {progress}</> : (product ? 'Save changes' : 'Add product')}
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}
