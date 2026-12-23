import { useState } from 'react'
import { ImageSquareIcon, XIcon } from '@phosphor-icons/react'
import ProductImage from '../ProductImage'

/** Images are { key, url, file? }. Entries with a file are uploaded on save. `max` limits how many; `plain` leaves out the main photo choice. */
export default function ImageUploader({ images, onChange, inputProps, max = Infinity, plain }) {
  const [tooMany, setTooMany] = useState(false)
  const add = (e) => {
    const room = max - images.length
    setTooMany(e.target.files.length > room)
    const added = [...e.target.files].slice(0, room).map((file) => {
      const url = URL.createObjectURL(file)
      return { key: url, url, file }
    })
    onChange([...images, ...added])
    e.target.value = '' // lets the same file be picked again after removing it
  }

  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {images.map((image, i) => (
        <div key={image.key} className="relative aspect-square animate-pop-in overflow-hidden rounded-2xl border border-line">
          <ProductImage src={image.url} alt={`Photo ${i + 1}`} className="size-full" />
          <button
            type="button"
            aria-label={`Remove photo ${i + 1}`}
            onClick={() => {
              setTooMany(false)
              onChange(images.filter((x) => x !== image))
            }}
            className="absolute top-0 right-0 grid size-11 place-items-center"
          >
            <span className="grid size-7 place-items-center rounded-full bg-white shadow">
              <XIcon weight="bold" className="size-4" />
            </span>
          </button>
          {plain ? null : i === 0 ? (
            <span className="absolute inset-x-1.5 bottom-1.5 rounded-full bg-ink py-1.5 text-center text-xs font-semibold text-white">Main photo</span>
          ) : (
            <button
              type="button"
              aria-label={`Make photo ${i + 1} the main photo`}
              onClick={() => onChange([image, ...images.filter((x) => x !== image)])}
              className="absolute inset-x-1.5 bottom-1.5 rounded-full bg-white py-1.5 text-xs font-semibold shadow"
            >
              Make main
            </button>
          )}
        </div>
      ))}
      {images.length < max && (
        <label className="relative flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-muted/50 bg-white text-sm font-medium text-muted focus-within:outline-2 focus-within:outline-text">
        <ImageSquareIcon className="size-6" aria-hidden />
        Add photos
        <input {...inputProps} type="file" accept="image/*" multiple onChange={add} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
      )}
      {tooMany && (
        <p role="alert" className="col-span-full text-sm font-medium text-danger">Only {max} photos fit, so the extra ones were left out.</p>
      )}
    </div>
  )
}
