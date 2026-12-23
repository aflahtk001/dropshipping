import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const unwrap = ({ data, error }) => {
  if (error) throw error
  return data
}

export const isEmail = (value) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim())

/** The signed-in session, null when logged out, undefined while checking. */
export function useSession() {
  const [session, setSession] = useState(undefined)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])
  return session
}

// ---- Logging in with a code
/** 'approved', 'pending' or 'none' */
export const loginStatus = async (email) => unwrap(await supabase.rpc('login_status', { p_email: email.trim() }))

/**
 * Emails a code, a login link or both, depending on the Supabase email templates. The link opens /admin.
 * The account is made on first use; the database allows that only for approved emails.
 */
export const sendCode = async (email) =>
  unwrap(await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: `${window.location.origin}/admin` } }))

export const verifyCode = async (email, token) =>
  unwrap(await supabase.auth.verifyOtp({ email: email.trim(), token, type: 'email' }))

/** What the signed-in email may do: { admin, seller_id } */
export const fetchAccess = async () => unwrap(await supabase.rpc('my_access'))

// ---- Seller details
export const EMPTY_SELLER = { name: '', business: '', product_type: '', note: '', email: '' }

const toParams = (values) => Object.fromEntries(Object.entries(values).map(([key, value]) => [`p_${key}`, value.trim()]))

/** Send an application: 'sent', or 'pending' / 'approved' when this email is already known. */
export const requestSeller = async (values) => unwrap(await supabase.rpc('request_seller', toParams(values)))

// ---- For admins. The database refuses all of these to anyone else.
/** Every seller with their emails, oldest first, and the applications waiting for an answer. */
export async function fetchSellers() {
  const [sellers, requests] = await Promise.all([
    supabase.from('sellers').select('*, seller_logins(email, created_at)').order('created_at', { ascending: false }),
    supabase.from('seller_requests').select('*').order('created_at'),
  ])
  return {
    sellers: unwrap(sellers).map(({ seller_logins: logins, ...seller }) => ({
      ...seller,
      emails: [...logins].sort((a, b) => a.created_at.localeCompare(b.created_at)).map((l) => l.email),
    })),
    requests: unwrap(requests),
  }
}

export const sellerLabel = (seller) => seller.business || seller.name

export const createSeller = async (values) => unwrap(await supabase.rpc('create_seller', toParams(values)))
export const approveRequest = async (id) => unwrap(await supabase.rpc('approve_request', { p_id: id }))
export const addSellerEmail = async (id, email) =>
  unwrap(await supabase.rpc('add_seller_email', { p_seller_id: id, p_email: email.trim() }))

export const updateSeller = async (id, { name, business, product_type, note }) =>
  changed(
    await supabase.from('sellers')
      .update({ name: name.trim(), business: business.trim(), product_type: product_type.trim(), note: note.trim() })
      .eq('id', id).select('id'),
  )
export const rejectRequest = async (id) => changed(await supabase.from('seller_requests').delete().eq('id', id).select('id'))
export const removeSeller = async (id) => changed(await supabase.from('sellers').delete().eq('id', id).select('id'))
export const removeSellerEmail = async (email) =>
  changed(await supabase.from('seller_logins').delete().eq('email', email).select('email'))

// A blocked or outdated change affects no rows instead of raising an error.
function changed(result) {
  if (!unwrap(result).length) throw new Error('Nothing was changed. Refresh the page and try again.')
}
