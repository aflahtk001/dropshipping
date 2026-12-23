const MAX_SIDE = 1600 // px, sharp enough for a full-width photo on any phone
const TARGET_BYTES = 300 * 1024
const QUALITIES = [0.82, 0.72, 0.62, 0.5]

/** WebP at the given quality. Safari can't write WebP itself, so it gets a small encoder instead. */
async function encodeWebp(canvas, quality) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
  if (blob?.type === 'image/webp') return blob

  const { encode } = await import('@jsquash/webp')
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
  return new Blob([await encode(pixels, { quality: quality * 100 })], { type: 'image/webp' })
}

/**
 * Shrink a photo and convert it to WebP, lowering quality step by step until it is
 * under the target size. Always returns WebP; never falls back to the original format.
 */
export async function compressToWebp(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error(`"${file.name}" can't be read as an image. Use a JPG, PNG or WebP file.`)
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  let result
  for (const quality of QUALITIES) {
    result = await encodeWebp(canvas, quality)
    if (result.size <= TARGET_BYTES) break
  }
  // A small WebP that is already well compressed can grow when re-encoded.
  return file.type === 'image/webp' && scale === 1 && file.size <= result.size ? file : result
}
