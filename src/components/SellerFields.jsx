import Field from './admin/Field'
import { isEmail } from '../lib/access'

export function sellerErrors(values, { email = true } = {}) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Enter a name.'
  if (!values.business.trim()) errors.business = 'Enter the business name.'
  if (!values.product_type.trim()) errors.product_type = 'Say what products will be sold.'
  if (email && !isEmail(values.email)) errors.email = 'Enter an email address, like name@example.com.'
  return errors
}

/** A seller's details. Used by the application form and by the admin. `email` hides the email when it can't change here. */
export default function SellerFields({ values, errors, onChange, email = true, own }) {
  const bind = (name) => ({ value: values[name], onChange: (e) => onChange({ ...values, [name]: e.target.value }), className: 'input' })
  return (
    <>
      <Field name="name" label={own ? 'Your name' : 'Name'} required error={errors.name}>
        {(props) => <input {...props} {...bind('name')} maxLength={100} autoComplete={own ? 'name' : 'off'} />}
      </Field>
      <Field name="business" label="Business name" required error={errors.business}>
        {(props) => <input {...props} {...bind('business')} maxLength={100} autoComplete={own ? 'organization' : 'off'} />}
      </Field>
      {email && (
        <Field name="email" label="Email" required error={errors.email} hint={own ? 'You will log in with this email.' : 'They will log in with this email.'}>
          {(props) => <input {...props} {...bind('email')} type="email" maxLength={254} autoComplete={own ? 'email' : 'off'} />}
        </Field>
      )}
      <Field name="product_type" label="Type of products" required error={errors.product_type}>
        {(props) => <input {...props} {...bind('product_type')} maxLength={200} placeholder="e.g. Dresses and ornaments" />}
      </Field>
      <Field name="note" label="Note" error={errors.note}>
        {(props) => <textarea {...props} {...bind('note')} rows={3} maxLength={1000} placeholder={own ? 'Anything you want us to know' : ''} />}
      </Field>
    </>
  )
}
