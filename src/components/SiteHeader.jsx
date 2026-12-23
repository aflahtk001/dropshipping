import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { HeartIcon, UserIcon } from '@phosphor-icons/react'
import { CATEGORIES } from '../config/categoryFields'
import { useStore } from '../context/StoreContext'
import { useSession } from '../lib/access'
import LoginDrawer from './LoginDrawer'
import Presence from './Presence'
import SavedDrawer from './SavedDrawer'
import SearchBox from './SearchBox'

const LINKS = [{ id: null, label: 'All' }, { id: 'new', label: 'New Arrivals' }, ...CATEGORIES]

const PILL = 'pill min-h-12 shrink-0 border border-line bg-white hover:border-muted/50'

/** The top bar on tablets and computers. Phones use the bottom bar instead. */
export default function SiteHeader() {
  const { savedProducts } = useStore()
  const { pathname, search } = useLocation()
  const session = useSession()
  const [saved, setSaved] = useState(false)
  const [login, setLogin] = useState(false)
  const params = new URLSearchParams(pathname === '/' ? search : '')
  const current = pathname === '/' ? params.get('category') : undefined

  // Switching category keeps the search, the same as the tabs on phones.
  const linkTo = (id) => {
    const next = new URLSearchParams()
    if (id) next.set('category', id)
    if (params.get('q')) next.set('q', params.get('q'))
    return `/?${next}`
  }

  return (
    <>
      <header className="sticky top-0 z-40 hidden border-b border-line bg-page md:block">
        <div className="wrap flex flex-wrap items-center gap-x-6 pt-3 xl:flex-nowrap xl:py-3.5">
          <Link to="/" className="flex min-h-12 items-center text-2xl font-extrabold tracking-tight">Shop</Link>
          <nav aria-label="Categories" className="order-last -mx-3 flex w-full gap-1 xl:order-none xl:mx-0 xl:w-auto">
            {LINKS.map(({ id, label }) => (
              <Link
                key={label}
                to={linkTo(id)}
                aria-current={current === id ? 'page' : undefined}
                className={`relative flex min-h-12 items-center px-3 text-[15px] font-semibold whitespace-nowrap transition after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-text after:transition-transform after:duration-300 after:ease-settle ${
                  current === id ? 'text-text' : 'text-muted after:scale-x-0 hover:text-text'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <SearchBox className="ml-auto min-w-0 flex-1 xl:max-w-sm" />
          <button onClick={() => setSaved(true)} aria-label={`Saved items, ${savedProducts.length}`} className={PILL}>
            <HeartIcon weight={savedProducts.length ? 'fill' : 'regular'} className="size-5" aria-hidden />
            Saved
            {savedProducts.length > 0 && <span key={savedProducts.length} className="animate-beat text-muted tabular-nums">{savedProducts.length}</span>}
          </button>
          {session ? (
            <Link to="/admin" className={`${PILL} -ml-3`}><UserIcon weight="fill" className="size-5" aria-hidden /> Account</Link>
          ) : (
            <button onClick={() => setLogin(true)} className={`${PILL} -ml-3`}><UserIcon className="size-5" aria-hidden /> Login</button>
          )}
        </div>
      </header>
      <Presence>{saved && <SavedDrawer onClose={() => setSaved(false)} />}</Presence>
      <Presence>{login && <LoginDrawer onClose={() => setLogin(false)} />}</Presence>
    </>
  )
}
