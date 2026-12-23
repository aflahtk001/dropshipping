import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CaretLeftIcon, MagnifyingGlassMinusIcon, PencilSimpleLineIcon, PlusIcon, SignOutIcon, StorefrontIcon, WarningIcon } from '@phosphor-icons/react'
import LoginForm from '../components/admin/LoginForm'
import ProductForm from '../components/admin/ProductForm'
import ProductList from '../components/admin/ProductList'
import ReviewManager from '../components/admin/ReviewManager'
import SellerManager from '../components/admin/SellerManager'
import SellerFilter, { NO_SELLER, sellerOptions } from '../components/admin/SellerFilter'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import Presence from '../components/Presence'
import SearchInput from '../components/SearchInput'
import { ListSkeleton } from '../components/Skeletons'
import { getCategory } from '../config/categoryFields'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { fetchAccess, fetchSellers, useSession } from '../lib/access'
import { supabase } from '../lib/supabase'

const WRAP = 'mx-auto w-full max-w-6xl px-4 md:px-8'

export default function Admin() {
  const { products, refresh } = useStore()
  const session = useSession()
  const [role, setRole] = useState({}) // { userId, access } or { userId, error }
  const [attempt, setAttempt] = useState(0)
  const [people, setPeople] = useState(null) // { sellers, requests }, for admins only
  const [tab, setTab] = useState('products') // products | sellers, for admins only
  // The search and the seller filter are kept while a product is being edited.
  const [query, setQuery] = useState('')
  const [sellerId, setSellerId] = useState('')
  const [editing, setEditing] = useState(null) // null: list, {}: new product, { product }: edit, { reviewsOf: id }: its reviews
  const toast = useToast()
  const [dirty, setDirty] = useState(false) // the open form has unsaved changes
  const [leaving, setLeaving] = useState(null) // { run }: what to do once the unsaved changes are given up
  const top = useRef(null)

  const userId = session?.user.id
  useEffect(() => {
    if (!userId) return
    let current = true
    fetchAccess()
      .then((access) => current && setRole({ userId, access }))
      .catch((error) => current && setRole({ userId, error }))
    return () => {
      current = false
    }
  }, [userId, attempt])

  useLayoutEffect(() => {
    top.current.scrollIntoView()
  }, [editing, tab])

  const showAll = () => {
    setQuery('')
    setSellerId('')
  }

  const closeForm = () => {
    setDirty(false)
    setEditing(null)
  }
  // Ask first when a form has changes that would be lost.
  const leave = (run) => (dirty ? setLeaving({ run }) : run())

  const logOut = async () => {
    closeForm()
    showAll()
    setTab('products')
    setPeople(null)
    // "local" signs out this device only and works even if the session already expired.
    await supabase.auth.signOut({ scope: 'local' })
    toast('Logged out.', { icon: SignOutIcon })
  }

  // An admin manages every product, a seller only their own.
  // The database enforces the same rule for every change (supabase/schema.sql).
  const { access, error: roleError } = role.userId === userId ? role : {}
  const isAdmin = access?.admin
  const mine = products.filter((p) => access && (p.seller_id ?? null) === access.seller_id)
  const managed = isAdmin ? products : mine
  const listTitle = isAdmin ? 'All products' : 'My products'

  const loadPeople = useCallback(async () => setPeople(await fetchSellers()), [])
  // Loaded again when the admin opens a tab or comes back to this window, so new applications show up.
  useEffect(() => {
    if (!isAdmin) return
    const load = () => loadPeople().catch((error) => console.warn('Could not load sellers:', error.message))
    load()
    window.addEventListener('focus', load)
    return () => window.removeEventListener('focus', load)
  }, [isAdmin, tab, loadPeople])
  const sellers = people && Object.fromEntries(people.sellers.map((s) => [s.id, s]))

  const options = isAdmin && sellers ? sellerOptions(products, sellers) : []
  // A seller whose last product was deleted is no longer an option, so everything shows again.
  const filter = options.some((o) => o.id === sellerId) ? sellerId : ''
  const term = query.trim().toLowerCase()
  const listed = managed.filter(
    (p) =>
      (!filter || (sellers[p.seller_id] ? p.seller_id : NO_SELLER) === filter) &&
      `${p.name}\n${p.main_highlight}\n${getCategory(p.category)?.label}`.toLowerCase().includes(term),
  )

  const reviewed = editing?.reviewsOf && managed.find((p) => p.id === editing.reviewsOf)

  const tabs = isAdmin && people && (
    <nav aria-label="Admin" className="mb-5 flex w-full rounded-full border border-line bg-white p-1 md:mb-8 md:w-fit">
      {[['products', 'Products'], ['sellers', 'Sellers']].map(([id, label]) => (
        <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined} className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition md:flex-none ${tab === id ? 'bg-ink text-white' : 'text-muted hover:text-text'}`}>
          {label}
          {id === 'sellers' && people.requests.length > 0 && (
            <span aria-label={`${people.requests.length} waiting`} className="grid h-5 min-w-5 animate-beat place-items-center rounded-full bg-danger px-1.5 text-xs font-bold text-white tabular-nums">{people.requests.length}</span>
          )}
        </button>
      ))}
    </nav>
  )

  let content
  if (session === undefined) content = <div className={`${WRAP} pt-4`}><ListSkeleton /></div>
  else if (!session) content = <LoginForm />
  else if (roleError) {
    const outdated = roleError.code === 'PGRST202'
    content = (
      <div className={`${WRAP} pt-4`}>
        <EmptyState
          icon={WarningIcon}
          title={outdated ? 'The database needs an update' : "Your account couldn't be checked"}
          text={outdated ? 'Run supabase/schema.sql in the Supabase SQL Editor, then try again.' : 'Check your internet connection and try again.'}
        >
          <button
            onClick={() => {
              setRole({})
              setAttempt((n) => n + 1)
              refresh()
            }}
            className="pill bg-ink text-white"
          >
            Try again
          </button>
        </EmptyState>
      </div>
    )
  } else if (!access) content = <div className={`${WRAP} pt-4`}><ListSkeleton /></div>
  else if (!isAdmin && !access.seller_id) {
    content = (
      <div className={`${WRAP} pt-4`}>
        <EmptyState icon={StorefrontIcon} title="This login has no access" text="Log out, then log in again with your email.">
          <button onClick={logOut} className="pill bg-ink text-white">Log out</button>
        </EmptyState>
      </div>
    )
  } else if (reviewed) content = <ReviewManager product={reviewed} />
  else if (editing && !editing.reviewsOf) {
    content = (
      <>
        <h1 className={`${WRAP} pt-3 pb-3 text-2xl font-bold md:pt-8 md:pb-5 md:text-3xl`}>{editing.product ? 'Edit product' : 'Add product'}</h1>
        <ProductForm
          product={editing.product}
          lastNumber={mine[0]?.whatsapp_number}
          onDirty={setDirty}
          onCancel={() => leave(closeForm)}
          onDone={(message) => {
            if (!editing.product) showAll() // so the new product is in view
            closeForm()
            toast(message)
          }}
        />
      </>
    )
  } else if (isAdmin && tab === 'sellers') {
    content = (
      <div className={`${WRAP} pt-3 pb-8 md:pt-8 md:pb-16`}>
        {tabs}
        <SellerManager {...people} products={products} refresh={loadPeople} />
      </div>
    )
  } else {
    content = (
      <div className={`${WRAP} pt-3 pb-8 md:pt-8 md:pb-16`}>
        {tabs}
        <div className="mb-4 flex items-center justify-between md:mb-6">
          <h1 className="text-2xl font-bold md:text-3xl">
            {filter || term ? 'Products' : listTitle} {listed.length > 0 && <span className="text-base font-medium text-muted">{listed.length}</span>}
          </h1>
          <button onClick={() => setEditing({})} className="pill bg-ink text-white">
            <PlusIcon weight="bold" className="size-4" /> Add product
          </button>
        </div>
        {managed.length > 0 && (
          <div className="mb-4 space-y-3 md:mb-5 md:flex md:gap-5 md:space-y-0">
            <SearchInput value={query} onChange={setQuery} placeholder="Search products" className="min-w-0 md:flex-1" />
            {options.length > 1 && <SellerFilter options={options} total={managed.length} value={filter} onChange={setSellerId} />}
          </div>
        )}
        {managed.length > 0 && !listed.length ? (
          <EmptyState icon={MagnifyingGlassMinusIcon} title={`No results for "${query.trim()}"`} text={filter ? 'This seller has no matching products.' : 'Try a shorter or different word.'}>
            <button onClick={showAll} className="pill bg-ink text-white">Show all products</button>
          </EmptyState>
        ) : (
          <ProductList products={listed} sellers={isAdmin ? sellers : null} onEdit={(product) => setEditing({ product })} onReviews={(product) => setEditing({ reviewsOf: product.id })} />
        )}
      </div>
    )
  }

  return (
    <div ref={top}>
      <title>Admin</title>
      <header className="sticky top-0 z-20 border-b border-line bg-page">
        <div className={`${WRAP} flex min-h-15 items-center justify-between md:min-h-18`}>
          {editing && session ? (
            <button onClick={() => leave(closeForm)} className="flex min-h-11 items-center gap-1 text-sm font-medium text-muted">
              <CaretLeftIcon weight="bold" className="size-5" /> {listTitle}
            </button>
          ) : (
            <Link to="/" className="flex min-h-11 items-center gap-1 text-sm font-medium text-muted">
              <CaretLeftIcon weight="bold" className="size-5" /> Shop
            </Link>
          )}
          {session && (
            <button onClick={() => leave(logOut)} className="pill border border-line bg-white px-4">
              <SignOutIcon className="size-4" /> Logout
            </button>
          )}
        </div>
      </header>
      {/* A new key for each screen, so each one fades in. */}
      <div key={!session ? 'login' : reviewed ? 'reviews' : editing ? 'form' : tab} className="animate-page">
        {content}
      </div>
      <Presence>
        {leaving && (
          <ConfirmDialog
            icon={PencilSimpleLineIcon} title="Leave without saving?" confirm="Leave" cancel="Keep editing"
            onClose={() => setLeaving(null)}
            onConfirm={() => {
              setLeaving(null)
              leaving.run()
            }}
          >
            The changes you made to this product haven't been saved and will be lost.
          </ConfirmDialog>
        )}
      </Presence>
    </div>
  )
}
