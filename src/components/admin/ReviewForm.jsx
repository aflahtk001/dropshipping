import { useState } from 'react'
import { StarIcon } from '@phosphor-icons/react'
import { uploadImage } from '../../lib/products'
import { MAX_REVIEW_PHOTOS, saveReview } from '../../lib/reviews'
import Spinner from '../Spinner'
import Field from './Field'
import ImageUploader from './ImageUploader'

const today = () => {
  const now = new Date()
  return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export default function ReviewForm({ productId, review, onSaved, onCancel }) {
  const [form, setForm] = useState(() => ({
    name: review?.name ?? '', rating: review?.rating ?? 0, text: review?.text ?? '', date: review?.date ?? today(),
  }))
  const [images, setImages] = useState(() => (review?.images ?? []).map((url) => ({ key: url, url })))
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [progress, setProgress] = useState('')

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors(({ [key]: _fixed, ...others }) => others)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (progress) return
    setSaveError('')
    const found = {}
    if (!form.name.trim()) found.name = "Enter the customer's name."
    if (!form.rating) found.rating = 'Tap a star to set the rating.'
    if (!form.text.trim()) found.text = 'Enter what the customer said.'
    if (!form.date) found.date = 'Enter the date of the review.'
    else if (form.date > today()) found.date = "The date can't be in the future."
    setErrors(found)
    if (Object.keys(found).length) return

    try {
      const uploaded = [...images]
      for (const [i, image] of uploaded.entries()) {
        if (!image.file) continue
        setProgress(`Uploading photo ${i + 1}…`)
        uploaded[i] = { key: image.key, url: await uploadImage(image.file) }
        setImages([...uploaded]) // a retry won't upload this one again
      }
      setProgress('Saving…')
      await saveReview(productId, {
        id: review?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: form.name.trim(), rating: form.rating, text: form.text.trim(), date: form.date,
        images: uploaded.map((image) => image.url),
      })
      await onSaved(review ? 'Review changed.' : 'Review added.')
    } catch (err) {
      setSaveError(err.message)
      setProgress('')
    }
  }

  return (
    <form onSubmit={submit} noValidate className="animate-rise space-y-5 rounded-3xl bg-surface p-4">
      <h2 className="font-bold">{review ? 'Edit review' : 'New review'}</h2>
      <Field name="name" label="Customer Name" required error={errors.name}>
        {(props) => <input {...props} value={form.name} onChange={(e) => set('name', e.target.value)} maxLength={60} className="input" />}
      </Field>
      <Field name="rating" label="Rating" required group error={errors.rating}>
        {() => (
          <div className="-ml-2 flex">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => set('rating', n)} aria-pressed={form.rating === n} aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`} className="grid size-12 place-items-center">
                <StarIcon weight={n <= form.rating ? 'fill' : 'regular'} className={`size-8 transition ${n <= form.rating ? 'text-ink' : 'text-muted'}`} />
              </button>
            ))}
          </div>
        )}
      </Field>
      <Field name="text" label="Review" required error={errors.text}>
        {(props) => <textarea {...props} value={form.text} onChange={(e) => set('text', e.target.value)} maxLength={1000} className="input field-sizing-content min-h-24 resize-none" />}
      </Field>
      <Field name="date" label="Date" required error={errors.date}>
        {(props) => <input {...props} type="date" value={form.date} max={today()} onChange={(e) => set('date', e.target.value)} className="input min-h-13 appearance-none" />}
      </Field>
      <Field name="photos" label="Photos" hint={`Up to ${MAX_REVIEW_PHOTOS} photos from the customer.`}>
        {(props) => <ImageUploader images={images} onChange={setImages} inputProps={props} max={MAX_REVIEW_PHOTOS} plain />}
      </Field>
      {saveError && <p role="alert" className="animate-shake text-sm font-medium text-danger">Not saved: {saveError}</p>}
      <div className="flex gap-3">
        <button type="button" onClick={onCancel} disabled={!!progress} className="pill min-h-13 border border-line bg-white">Cancel</button>
        <button disabled={!!progress} className="pill min-h-13 flex-1 bg-ink text-base text-white">{progress ? <><Spinner /> {progress}</> : (review ? 'Save review' : 'Add review')}</button>
      </div>
    </form>
  )
}
