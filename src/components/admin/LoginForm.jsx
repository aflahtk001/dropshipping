import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { isEmail, loginStatus, sendCode, verifyCode } from '../../lib/access'
import Spinner from '../Spinner'
import Field from './Field'

const WAIT = 60 // seconds before Supabase sends another code to the same email

const explain = (error) => {
  if (error.code === 'PGRST202') return 'The database needs an update. Run supabase/schema.sql in the Supabase SQL Editor.'
  if (error.code === 'otp_expired') return 'That code is wrong or has expired. Check it, or send a new one.'
  if (error.code === 'over_email_send_rate_limit' || error.status === 429) return 'Too many login emails were sent. Try again in an hour.'
  if (error.code === 'email_address_not_authorized') return "Login emails can't be sent to this address yet. Please contact the shop."
  if (error.status >= 500) return "The email couldn't be sent. Please try again in a few minutes."
  if (error.name === 'AuthRetryableFetchError' || error.message === 'Failed to fetch') return 'Check your internet connection and try again.'
  return error.message
}

/** Email first, then the code sent to it. Sellers and the admin use the same form. */
export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email') // email | code
  const [status, setStatus] = useState('') // 'pending' or 'none' when this email can't log in
  // A used or expired login link comes back here with the reason in the address.
  const [error, setError] = useState(() => (window.location.hash.includes('error_code=') ? 'That login link was already used or has expired. Send a new one.' : ''))
  const [busy, setBusy] = useState('') // '' | 'send' | 'verify'
  const [wait, setWait] = useState(0)
  const codeInput = useRef(null)

  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])
  useEffect(() => {
    if (step === 'code') codeInput.current?.focus()
  }, [step])

  const run = async (kind, action) => {
    setError('') // a repeated mistake shakes again
    setStatus('')
    setBusy(kind)
    try {
      await action()
    } catch (err) {
      setError(explain(err))
    } finally {
      setBusy('')
    }
  }

  const send = () =>
    run('send', async () => {
      const found = await loginStatus(email)
      if (found !== 'approved') return setStatus(found)
      await sendCode(email)
      setCode('')
      setStep('code')
      setWait(WAIT)
    })

  const submit = (e) => {
    e.preventDefault()
    if (busy) return
    if (step === 'email') return isEmail(email) ? send() : setError('Enter your email address.')
    if (code.length < 6) return setError('Enter the whole code from the email.')
    // On success Admin.jsx swaps this form for the dashboard.
    run('verify', () => verifyCode(email, code))
  }

  const changeEmail = () => {
    setStep('email')
    setError('')
    setWait(0)
  }

  return (
    <div className="px-4 pt-6 pb-10 md:mx-auto md:mt-16 md:w-full md:max-w-md md:rounded-[28px] md:border md:border-line md:bg-white md:p-8">
      <form key={step} onSubmit={submit} noValidate className="animate-rise space-y-4">
        <div>
          <h1 className="text-2xl font-bold">{step === 'email' ? 'Seller login' : 'Check your email'}</h1>
          <p className="mt-1 text-sm break-words text-muted">
            {step === 'email' ? "We'll email you a code or a link to log in." : <>We sent an email to <b className="text-text">{email.trim()}</b>. Type the code from it, or just tap the link in it. Check your spam folder too.</>}
          </p>
        </div>
        {step === 'email' ? (
          <Field name="email" label="Email" required error={error}>
            {(props) => (
              <input
                {...props} type="email" autoComplete="email" value={email} className="input"
                onChange={(e) => {
                  setEmail(e.target.value)
                  setStatus('')
                }}
              />
            )}
          </Field>
        ) : (
          <Field name="code" label="Login code" required error={error}>
            {(props) => (
              <input
                {...props} ref={codeInput} value={code} inputMode="numeric" autoComplete="one-time-code" maxLength={10}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                className="input text-center text-2xl font-bold tracking-[0.3em] tabular-nums"
              />
            )}
          </Field>
        )}
        {status && (
          <div role="alert" className="animate-rise rounded-2xl bg-surface p-4 text-sm leading-relaxed">
            {status === 'pending' ? (
              <><b className="block text-[15px]">Waiting for approval</b> We have your application. You can log in here once it is approved.</>
            ) : (
              <><b className="block text-[15px]">No seller account with this email</b> Check the spelling, or apply below to become a seller.</>
            )}
          </div>
        )}
        <button disabled={!!busy} className="pill min-h-13 w-full bg-ink text-base text-white">
          {step === 'email'
            ? busy ? <><Spinner /> Sending…</> : 'Send login email'
            : busy === 'verify' ? <><Spinner /> Logging in…</> : 'Log in'}
        </button>
      </form>
      {step === 'email' ? (
        <p className="mt-5 border-t border-line pt-4 text-center text-sm text-muted">
          New here? <Link to="/sell" className="inline-flex min-h-11 items-center font-semibold text-text underline underline-offset-4">Become a seller</Link>
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap justify-between gap-x-4 text-sm font-semibold">
          <button type="button" onClick={changeEmail} disabled={!!busy} className="min-h-11 underline underline-offset-4">Change email</button>
          <button type="button" onClick={send} disabled={!!busy || wait > 0} className="min-h-11 tabular-nums underline underline-offset-4 disabled:text-muted disabled:no-underline">
            {busy === 'send' ? 'Sending…' : wait ? `New email in ${wait}s` : 'Send a new email'}
          </button>
        </div>
      )}
    </div>
  )
}
