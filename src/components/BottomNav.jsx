import { useState } from 'react'
import { Link } from 'react-router-dom'
import { HeartIcon, HouseIcon, SquaresFourIcon, UserIcon } from '@phosphor-icons/react'
import { CATEGORIES } from '../config/categoryFields'
import { themeVars } from '../config/themes'
import { useStore } from '../context/StoreContext'
import { useSession } from '../lib/access'
import Drawer from './Drawer'
import LoginDrawer from './LoginDrawer'
import Presence from './Presence'
import SavedDrawer from './SavedDrawer'

const ITEM = 'relative flex h-14 w-[min(5rem,calc((100vw-4rem)/4))] flex-col items-center justify-center gap-1 rounded-full text-xs max-[359px]:text-[11px] font-semibold transition duration-300 active:scale-95'

/** The main menu on phones. Larger screens have SiteHeader. */
export default function BottomNav({ isHome }) {
  const { products, savedProducts } = useStore()
  const session = useSession()
  const [drawer, setDrawer] = useState(null)
  const close = () => setDrawer(null)

  const isActive = {
    home: isHome && !drawer,
    categories: drawer === 'categories' || (!isHome && !drawer),
    saved: drawer === 'saved',
    login: drawer === 'login',
  }
  const weight = (active) => (active ? 'fill' : 'regular')
  const tone = (active) => (active ? 'bg-ink text-white' : 'text-text')

  return (
    <>
      <nav
        aria-label="Main"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center md:hidden pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <div className="pointer-events-auto flex gap-1.5 rounded-full border border-line bg-white p-1.5 shadow-lg shadow-black/10">
          <Link to="/" aria-current={isActive.home ? 'page' : undefined} className={`${ITEM} ${tone(isActive.home)}`}>
            <HouseIcon weight={weight(isActive.home)} className="size-5.5" aria-hidden />
            Home
          </Link>
          <button onClick={() => setDrawer('categories')} className={`${ITEM} ${tone(isActive.categories)}`}>
            <SquaresFourIcon weight={weight(isActive.categories)} className="size-5.5" aria-hidden />
            Categories
          </button>
          <button onClick={() => setDrawer('saved')} aria-label={`Saved items, ${savedProducts.length}`} className={`${ITEM} ${tone(isActive.saved)}`}>
            <span className="relative">
              <HeartIcon weight={weight(isActive.saved)} className="size-5.5" aria-hidden />
              {/* Anchored to the heart's top right corner. More digits grow to the right, away from it. */}
              {savedProducts.length > 0 && (
                <span
                  key={savedProducts.length}
                  className={`absolute animate-beat -top-1 left-4 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-none font-bold tabular-nums ring-2 ${
                    isActive.saved ? 'bg-white text-ink ring-ink' : 'bg-ink text-white ring-white'
                  }`}
                >
                  {savedProducts.length > 99 ? '99+' : savedProducts.length}
                </span>
              )}
            </span>
            Saved
          </button>
          {session ? (
            <Link to="/admin" className={`${ITEM} ${tone(false)}`}>
              <UserIcon weight="fill" className="size-5.5" aria-hidden />
              Account
            </Link>
          ) : (
            <button onClick={() => setDrawer('login')} className={`${ITEM} ${tone(isActive.login)}`}>
              <UserIcon weight={weight(isActive.login)} className="size-5.5" aria-hidden />
              Login
            </button>
          )}
        </div>
      </nav>

      <Presence>
        {drawer === 'categories' ? (
          <Drawer title="Categories" onClose={close}>
            <ul className="grid grid-cols-2 gap-3">
              {CATEGORIES.map(({ id, label, color, icon: Icon }) => {
                const count = products.filter((p) => p.category === id).length
                return (
                  <li key={id}>
                    <Link to={`/?category=${id}`} onClick={close} className="flex items-center gap-3 rounded-3xl border border-line bg-white p-3">
                      <span style={themeVars(color)} className="grid size-11 shrink-0 place-items-center rounded-full bg-(--badge-bg) text-(--accent-bg)"><Icon weight="duotone" className="size-6" /></span>
                      <span className="text-sm font-semibold">
                        {label}
                        <span className="block font-normal text-muted">{count} {count === 1 ? 'item' : 'items'}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Drawer>
        ) : drawer === 'login' ? <LoginDrawer onClose={close} /> : drawer === 'saved' && <SavedDrawer onClose={close} />}
      </Presence>
    </>
  )
}
