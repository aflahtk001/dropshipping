import { getOptions } from '../../config/categoryFields'
import Chips from './Chips'
import ColorsInput from './ColorsInput'
import Field from './Field'

/** Renders one field from src/config/categoryFields.js. */
export default function DynamicField({ field, details, onChange, error }) {
  const value = details[field.key]
  const options = getOptions(field, details)
  const isGroup = field.type === 'choice' || field.type === 'multi'

  return (
    <Field name={field.key} label={field.label} required={field.required} error={error} hint={field.hint} group={isGroup}>
      {(props) => {
        const text = {
          ...props,
          value: value ?? '',
          placeholder: field.placeholder,
          onChange: (e) => onChange(e.target.value),
        }
        switch (field.type) {
          case 'choice':
            return (
              <Chips
                options={options}
                isActive={(o) => o === value}
                onToggle={(o) => onChange(o === value && !field.required ? undefined : o)}
              />
            )
          case 'multi':
            return (
              <Chips
                options={options}
                isActive={(o) => (value ?? []).includes(o)}
                // Filtering the option list keeps sizes in S to XXL order whatever order they were tapped.
                onToggle={(o) => onChange(options.filter((x) => (x === o) !== (value ?? []).includes(x)))}
              />
            )
          case 'colors':
            return <ColorsInput value={value} onChange={onChange} inputProps={props} />
          case 'textarea':
            return <textarea {...text} rows={3} className="input field-sizing-content min-h-24 resize-none" />
          case 'number':
            return (
              <input {...text} inputMode="numeric" className="input" onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} />
            )
          default:
            return <input {...text} className="input" />
        }
      }}
    </Field>
  )
}
