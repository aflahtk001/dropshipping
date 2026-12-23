import { lazy, Suspense } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { MagnifyingGlassMinusIcon } from '@phosphor-icons/react'
import Layout from './components/Layout'
import SiteHeader from './components/SiteHeader'
import EmptyState from './components/EmptyState'
import { ListSkeleton } from './components/Skeletons'
import Home from './pages/Home'
import ProductDetail from './pages/ProductDetail'
import Sell from './pages/Sell'

// Shoppers never need the admin code, so it loads only on /admin.
const Admin = lazy(() => import('./pages/Admin'))

export default function App() {
  const { pathname } = useLocation()
  return (
    <Layout>
      {pathname !== '/admin' && !pathname.startsWith('/p/') && <SiteHeader />}
      <div key={pathname} className="animate-page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/p/:slug" element={<ProductDetail shared />} />
          <Route path="/sell" element={<Sell />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<div className="mx-auto max-w-6xl p-4 pt-20 md:px-8"><ListSkeleton /></div>}>
                <Admin />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <div className="wrap pt-24 md:pt-10">
                <EmptyState icon={MagnifyingGlassMinusIcon} title="Page not found">
                  <Link to="/" className="pill bg-ink text-white">Go to the shop</Link>
                </EmptyState>
              </div>
            }
          />
        </Routes>
      </div>
    </Layout>
  )
}
