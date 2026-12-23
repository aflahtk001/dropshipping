import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { fetchProducts } from '../lib/products'

const StoreContext = createContext(null)
// Visitors have no account, so saved products are kept on their own device.
const SAVED_KEY = 'saved-products'

function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(SAVED_KEY))
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState(null)
  const [savedIds, setSavedIds] = useState(readSaved)

  const refresh = useCallback(async () => {
    try {
      setProducts(await fetchProducts())
      setStatus('ready')
    } catch (err) {
      console.error('Loading products failed:', err)
      setError(err)
      setStatus('error')
    }
  }, [])

  const retry = useCallback(() => {
    setStatus('loading')
    return refresh()
  }, [refresh])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds))
    } catch {
      // Storage can be blocked in private mode. Saving then lasts for this visit only.
    }
  }, [savedIds])

  // Another tab changed the saved list: follow it, so neither tab overwrites the other.
  useEffect(() => {
    const sync = (e) => e.key === SAVED_KEY && setSavedIds(readSaved())
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const toggleSaved = useCallback(
    (id) => setSavedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids])),
    [],
  )

  const value = useMemo(
    () => ({
      products, status, error, refresh, retry, toggleSaved,
      isSaved: (id) => savedIds.includes(id),
      // Looked up in the live list, so deleted products drop out on their own.
      savedProducts: savedIds.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    }),
    [products, status, error, refresh, retry, toggleSaved, savedIds],
  )

  return <StoreContext value={value}>{children}</StoreContext>
}

export const useStore = () => useContext(StoreContext)
