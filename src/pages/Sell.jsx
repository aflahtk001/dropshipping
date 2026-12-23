import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CaretLeftIcon, CheckCircleIcon, StorefrontIcon } from '@phosphor-icons/react'
import EmptyState from '../components/EmptyState'
import SellerFields, { sellerErrors } from '../components/SellerFields'
import Spinner from '../components/Spinner'
import { EMPTY_SELLER, requestSeller } from '../lib/access'

/** The application to become a seller. An admin answers it on the Sellers page. */
export default function Sell() {
  const [values, setValues] = useState(EMPTY_SELLER)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('') // sent | pending | approved

  // After a failed try, each message goes away as soon as its field is right.
  const change = (next) => {
    setValues(next)
    if (Object.keys(errors).length) setErrors(sellerErrors(next))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = sellerErrors(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      setResult(await requestSeller(values))
      window.scrollTo(0, 0)
    } catch (err) {
      setErrors({ form: err.message === 'Failed to fetch' || err.message?.includes('NetworkError') ? 'Check your internet connection and try again.' : err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-lg px-4 pt-3 pb-12 md:pt-12">
      <title>Become a seller</title>
      <Link to="/" className="flex min-h-11 w-fit items-center gap-1 text-sm font-medium text-muted md:hidden">
        <CaretLeftIcon weight="bold" className="size-5" /> Shop
      </Link>
      {result ? (
        <div role="status" className="pt-6">
          {result === 'approved' ? (
            <EmptyState icon={StorefrontIcon} title="You already have an account" text="This email can log in as a seller now.">
              <Link to="/admin" className="pill bg-ink text-white">Log in</Link>
            </EmptyState>
          ) : (
            <EmptyState
              icon={CheckCircleIcon}
              title={result === 'sent' ? 'Application sent' : 'We already have your application'}
              text="Once it is approved, you can log in with your email."
            >
              <Link to="/" className="pill bg-ink text-white">Back to the shop</Link>
            </EmptyState>
          )}
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="mt-2 space-y-5 rounded-[28px] md:border md:border-line md:bg-white md:p-8">
          <div>
            <h1 className="text-2xl font-bold">Become a seller</h1>
            <p className="mt-1 text-sm text-muted">Tell us about your business. We review every application.</p>
          </div>
          <SellerFields values={values} errors={errors} onChange={change} own />
          {errors.form && <p role="alert" className="animate-shake text-sm font-medium text-danger">{errors.form}</p>}
          <button disabled={busy} className="pill min-h-13 w-full bg-ink text-base text-white">
            {busy ? <><Spinner /> Sending…</> : 'Send application'}
          </button>
          <p className="text-center text-sm text-muted">
            Already a seller? <Link to="/admin" className="inline-flex min-h-11 items-center font-semibold text-text underline underline-offset-4">Log in</Link>
          </p>
        </form>
      )}
    </main>
  )
}
