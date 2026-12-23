import { compressToWebp } from './image'
import { supabase } from './supabase'

const BUCKET = 'product-images'

const unwrap = ({ data, error }) => {
  if (error) throw error
  return data
}

export const fetchProducts = async () =>
  unwrap(await supabase.from('products').select('*').order('created_at', { ascending: false }))

export async function fetchProduct(id) {
  const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle()
  if (error?.code === '22P02') return null // the id in the URL is not a valid uuid
  if (error) throw error
  return data
}

export async function saveProduct(id, values) {
  const query = id
    ? supabase.from('products').update(values).eq('id', id)
    : supabase.from('products').insert(values)
  // RLS hides rows owned by another account instead of raising an error.
  const saved = unwrap(await query.select().maybeSingle())
  if (!saved) throw new Error('Only the account that added this product, or the main admin, can change it.')
  return saved
}

export async function deleteProduct(product) {
  // RLS hides rows instead of raising an error, so check that a row really went away.
  const removed = unwrap(await supabase.from('products').delete().eq('id', product.id).select('id'))
  if (!removed.length) throw new Error('Only the account that added this product, or the main admin, can delete it.')
  await deleteImages([...(product.images ?? []), ...(product.details?.reviews ?? []).flatMap((r) => r.images)])
}

/** Whether the signed-in account is the main admin, who can change every product. */
export const fetchIsAdmin = async () => unwrap(await supabase.rpc('is_admin'))

/** { user id: email } of everyone who has products. Empty unless the main admin asks. */
export const fetchSellerEmails = async () =>
  Object.fromEntries(unwrap(await supabase.rpc('seller_emails')).map((s) => [s.user_id, s.email]))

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
