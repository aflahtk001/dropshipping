import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import Spinner from '../Spinner'
import Field from './Field'

export default function LoginForm() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const found = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = 'Enter your email address.'
    if (!form.password) found.password = 'Enter your password.'
    setErrors(found)
    if (Object.keys(found).length) return

    setErrors({}) // a repeated mistake shakes again
    setBusy(true)
    const { error } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password })
    setBusy(false)
    // On success Admin.jsx swaps this form for the dashboard.
    if (error) {
      setErrors({
        form: error.code === 'invalid_credentials' ? 'That email and password do not match.' : error.message,
      })
    }
  }

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    className: 'input',
  })

  return (
    <form onSubmit={submit} noValidate className="space-y-4 px-4 pt-6 md:mx-auto md:mt-16 md:w-full md:max-w-md md:rounded-[28px] md:border md:border-line md:bg-white md:p-8">
      <div>
        <h1 className="text-2xl font-bold">Admin login</h1>
        <p className="mt-1 text-sm text-muted">Log in to add and edit your products.</p>
      </div>
      <Field name="email" label="Email" required error={errors.email}>
        {(props) => <input {...props} {...bind('email')} type="email" autoComplete="username" />}
      </Field>
      <Field name="password" label="Password" required error={errors.password}>
        {(props) => <input {...props} {...bind('password')} type="password" autoComplete="current-password" />}
      </Field>
      {errors.form && <p role="alert" className="animate-shake text-sm font-medium text-danger">{errors.form}</p>}
      <button disabled={busy} className="pill min-h-13 w-full bg-ink text-base text-white">
        {busy ? <><Spinner /> Logging in…</> : 'Log in'}
      </button>
    </form>
  )
}
