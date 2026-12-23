import { useRef, useState } from 'react'
import { EnvelopeSimpleIcon, PencilSimpleIcon, PlusIcon, StorefrontIcon, TrashIcon, UserCheckIcon, XIcon } from '@phosphor-icons/react'
import { useToast } from '../../context/ToastContext'
import {
  addSellerEmail, approveRequest, createSeller, EMPTY_SELLER, isEmail, rejectRequest, removeSeller, removeSellerEmail, sellerLabel, updateSeller,
} from '../../lib/access'
import { collapse } from '../../lib/motion'
import ConfirmDialog from '../ConfirmDialog'
import Drawer from '../Drawer'
import EmptyState from '../EmptyState'
import Presence from '../Presence'
import SellerFields, { sellerErrors } from '../SellerFields'
import Spinner from '../Spinner'

const CARD = 'stagger animate-rise rounded-3xl border border-line bg-white p-4 md:p-5'
const formatDay = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

/** Add a seller, or change the details of `seller`. */
function SellerForm({ seller, onDone }) {
  const [values, setValues] = useState({ ...EMPTY_SELLER, ...seller })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  // After a failed try, each message goes away as soon as its field is right.
  const change = (next) => {
    setValues(next)
    if (Object.keys(errors).length) setErrors(sellerErrors(next, { email: !seller }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = sellerErrors(values, { email: !seller })
    setErrors(found)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      const { name, business, product_type, note, email } = values
      if (seller) await updateSeller(seller.id, values)
      else await createSeller({ name, business, product_type, note, email })
      await onDone(seller ? 'Changes saved.' : 'Seller added. They can log in now.')
    } catch (err) {
      setErrors({ form: err.message })
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4 px-1 pt-1">
      <SellerFields values={values} errors={errors} onChange={change} email={!seller} />
      {errors.form && <p role="alert" className="animate-shake text-sm font-medium text-danger">{errors.form}</p>}
      <button disabled={busy} className="pill min-h-13 w-full bg-ink text-base text-white">
        {busy ? <><Spinner /> Saving…</> : seller ? 'Save changes' : 'Add seller'}
      </button>
    </form>
  )
}

function AddEmail({ seller, onDone, onCancel }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!isEmail(email)) return setError('Enter an email address.')
    setBusy(true)
    try {
      await addSellerEmail(seller.id, email)
      await onDone('Email added. It can log in now.')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-3 animate-rise">
      <div className="flex flex-wrap gap-2">
        <input
          type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus autoComplete="off" maxLength={254}
          aria-label={`New email for ${sellerLabel(seller)}`} aria-invalid={error ? true : undefined} placeholder="name@example.com"
          className="input min-w-0 flex-[1_1_12rem] py-2.5"
        />
        <button disabled={busy} className="pill flex-1 bg-ink text-white md:flex-none">{busy ? <Spinner /> : 'Add'}</button>
        <button type="button" onClick={onCancel} disabled={busy} className="pill flex-1 bg-surface md:flex-none">Cancel</button>
      </div>
      {error && <p role="alert" className="mt-1.5 animate-shake text-sm font-medium text-danger">{error}</p>}
    </form>
  )
}

const Details = ({ item }) => (
  <>
    <p className="text-[17px] leading-6 font-bold break-words">{sellerLabel(item)}</p>
    {item.business && <p className="text-sm break-words text-muted">{item.name}</p>}
    {item.product_type && <p className="mt-2 text-sm break-words"><span className="text-muted">Sells: </span>{item.product_type}</p>}
    {item.note && <p className="mt-1 text-sm break-words whitespace-pre-line"><span className="text-muted">Note: </span>{item.note}</p>}
  </>
)

/** For admins: answer applications, and manage sellers and the emails that can log in. */
export default function SellerManager({ sellers, requests, products, refresh }) {
  const toast = useToast()
  const rows = useRef({})
  const [form, setForm] = useState(null) // {}: add, { seller }: edit
  const [addingTo, setAddingTo] = useState(null) // seller id
  const [approving, setApproving] = useState(null) // request id
  const [target, setTarget] = useState(null) // what to confirm: { request }, { seller } or { seller, email }
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const row = (id) => (el) => {
    rows.current[id] = el
  }
  const countOf = (seller) => products.filter((p) => p.seller_id === seller.id).length
  const done = async (message) => {
    await refresh()
    setForm(null)
    setAddingTo(null)
    toast(message)
  }

  const approve = async (request) => {
    setApproving(request.id)
    try {
      await approveRequest(request.id)
      toast(`${request.business} can log in now.`, { icon: UserCheckIcon })
      await collapse(rows.current[request.id])
    } catch (err) {
      toast(err.message, { icon: XIcon })
    } finally {
      await refresh()
      setApproving(null)
    }
  }

  const ask = (next) => {
    setError('')
    setTarget(next)
  }
  const confirm = async () => {
    const { request, seller, email } = target
    setBusy(true)
    setError('')
    try {
      if (request) await rejectRequest(request.id)
      else if (email) await removeSellerEmail(email)
      else await removeSeller(seller.id)
      setTarget(null)
      toast(request ? 'Application rejected.' : email ? 'Email removed.' : 'Seller removed.', { icon: TrashIcon })
      if (!email) await collapse(rows.current[(request ?? seller).id])
      await refresh()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const question = target && (
    target.request
      ? { title: 'Reject application?', confirm: 'Reject', text: <><b className="text-text">{target.request.business}</b> won't be able to log in. They can apply again.</> }
      : target.email
        ? { title: 'Remove email?', confirm: 'Remove', text: <><b className="text-text">{target.email}</b> will no longer be able to log in as {sellerLabel(target.seller)}.</> }
        : {
            title: 'Remove seller?', confirm: 'Remove',
            text: <><b className="text-text">{sellerLabel(target.seller)}</b> will no longer be able to log in. {countOf(target.seller) > 0 && 'Their products stay in the shop, and only an admin can edit them.'}</>,
          }
  )

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3 md:mb-6">
        <h1 className="text-2xl font-bold md:text-3xl">Sellers {sellers.length > 0 && <span className="text-base font-medium text-muted">{sellers.length}</span>}</h1>
        <button onClick={() => setForm({})} className="pill bg-ink text-white"><PlusIcon weight="bold" className="size-4" /> Add seller</button>
      </div>

      {requests.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-base font-bold">Waiting for your approval <span className="font-medium text-muted">{requests.length}</span></h2>
          <ul className="grid gap-3 lg:grid-cols-2 lg:items-start">
            {requests.map((request, i) => (
              <li key={request.id} ref={row(request.id)} style={{ '--i': i }} className={`${CARD} border-ink/40`}>
                <Details item={request} />
                <p className="mt-1 text-sm break-all"><span className="text-muted">Email: </span>{request.email}</p>
                <p className="mt-1 text-sm text-muted">Sent {formatDay(request.created_at)}</p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button onClick={() => ask({ request })} disabled={!!approving} aria-label={`Reject ${request.business}`} className="pill bg-surface text-danger">Reject</button>
                  <button onClick={() => approve(request)} disabled={!!approving} aria-label={`Approve ${request.business}`} className="pill bg-ink text-white">
                    {approving === request.id ? <><Spinner /> Approving…</> : 'Approve'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {sellers.length ? (
        <ul className="grid gap-3 lg:grid-cols-2 lg:items-start">
          {sellers.map((seller, i) => (
            <li key={seller.id} ref={row(seller.id)} style={{ '--i': i }} className={CARD}>
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <Details item={seller} />
                  <p className="mt-1 text-sm text-muted">{countOf(seller)} {countOf(seller) === 1 ? 'product' : 'products'}</p>
                </div>
                <button onClick={() => setForm({ seller })} aria-label={`Edit ${sellerLabel(seller)}`} className="grid size-11 shrink-0 place-items-center rounded-full bg-surface transition hover:bg-line active:scale-90">
                  <PencilSimpleIcon className="size-5" aria-hidden />
                </button>
                <button onClick={() => ask({ seller })} aria-label={`Remove ${sellerLabel(seller)}`} className="-ml-1 grid size-11 shrink-0 place-items-center rounded-full bg-surface text-danger transition hover:bg-danger/10 active:scale-90">
                  <TrashIcon className="size-5" aria-hidden />
                </button>
              </div>
              <h3 className="mt-4 border-t border-line pt-3 text-sm font-semibold">Login emails</h3>
              <ul>
                {seller.emails.map((email) => (
                  <li key={email} className="flex min-h-11 items-center gap-2 text-sm">
                    <EnvelopeSimpleIcon className="size-4.5 shrink-0 text-muted" aria-hidden />
                    <span className="min-w-0 flex-1 break-all">{email}</span>
                    {/* The last one stays: a seller without an email could never log in. */}
                    {seller.emails.length > 1 && (
                      <button onClick={() => ask({ seller, email })} aria-label={`Remove ${email}`} className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface">
                        <XIcon weight="bold" className="size-4" aria-hidden />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {addingTo === seller.id ? (
                <AddEmail seller={seller} onDone={done} onCancel={() => setAddingTo(null)} />
              ) : (
                <button onClick={() => setAddingTo(seller.id)} aria-label={`Add email to ${sellerLabel(seller)}`} className="flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
                  <PlusIcon weight="bold" className="size-4.5" aria-hidden /> Add email
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={StorefrontIcon} title="No sellers yet" text="Add one yourself, or approve an application when it arrives." />
      )}

      <Presence>
        {form && (
          <Drawer title={form.seller ? 'Edit seller' : 'Add seller'} onClose={() => setForm(null)}>
            <SellerForm seller={form.seller} onDone={done} />
          </Drawer>
        )}
      </Presence>
      <Presence>
        {question && (
          <ConfirmDialog
            icon={TrashIcon} danger title={question.title} confirm={question.confirm} busyLabel="Please wait…" cancel="Cancel"
            busy={busy} error={error} onConfirm={confirm} onClose={() => setTarget(null)}
          >
            {question.text}
          </ConfirmDialog>
        )}
      </Presence>
    </>
  )
}
