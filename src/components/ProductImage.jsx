import { useState } from 'react'
import { ImageBrokenIcon } from '@phosphor-icons/react'

/** Cover image with a quiet placeholder when there is no photo or it fails to load. */
export default function ProductImage({ src, alt = '', className = '', eager }) {
  const [failedSrc, setFailedSrc] = useState(null)
  if (!src || failedSrc === src) {
    return (
      <div className={`grid place-items-center bg-line text-muted ${className}`}>
        <ImageBrokenIcon className="size-6" aria-hidden />
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailedSrc(src)}
      className={`object-cover ${className}`}
    />
  )
}
