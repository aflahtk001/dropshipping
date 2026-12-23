import { compressToWebp } from './image'
import { supabase } from './supabase'

const BUCKET = 'product-images'

const unwrap = ({ data, error }) => {
  if (error) throw error
  return data
}

export const fetchProducts = async () =>
  unwrap(await supabase.from('products').select('*').order('created_at', { ascending: false }))

/** The product whose id starts with `start`, or null. */
export async function fetchProduct(start) {
  if (!start) return null
  // An id can't be searched as text, so look between the lowest and the highest one with this start.
  const fill = (digit) => start + '00000000-0000-0000-0000-000000000000'.slice(start.length).replaceAll('0', digit)
  const found = unwrap(await supabase.from('products').select('*').gte('id', fill('0')).lte('id', fill('f')).order('created_at').limit(1))
  return found[0] ?? null
}

export async function saveProduct(id, values) {
  const query = id
    ? supabase.from('products').update(values).eq('id', id)
    : supabase.from('products').insert(values)
  // RLS hides rows of another seller instead of raising an error.
  const saved = unwrap(await query.select().maybeSingle())
  if (!saved) throw new Error("Only this product's seller or an admin can change it.")
  return saved
}

export async function deleteProduct(product) {
  // RLS hides rows instead of raising an error, so check that a row really went away.
  const removed = unwrap(await supabase.from('products').delete().eq('id', product.id).select('id'))
  if (!removed.length) throw new Error("Only this product's seller or an admin can delete it.")
  await deleteImages([...(product.images ?? []), ...(product.details?.reviews ?? []).flatMap((r) => r.images)])
}

export async function uploadImage(file) {
  const body = await compressToWebp(file)
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.webp`
  const bucket = supabase.storage.from(BUCKET)
  unwrap(await bucket.upload(path, body, { contentType: 'image/webp', cacheControl: '31536000' }))
  return bucket.getPublicUrl(path).data.publicUrl
}

/** Best effort: a leftover file must never make a successful save look like a failure. */
export async function deleteImages(urls) {
  const marker = `/${BUCKET}/`
  const paths = (urls ?? []).filter((u) => u.includes(marker)).map((u) => u.split(marker)[1])
  if (!paths.length) return
  const { error } = await supabase.storage.from(BUCKET).remove(paths)
  if (error) console.warn('Could not remove old images:', error.message)
}
