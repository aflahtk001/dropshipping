/** Label + control + inline error. `children` receives the ids that link them for screen readers. */
export default function Field({ name, label, required, hint, error, group, children }) {
  const id = `field-${name}`
  const describedBy = error || hint ? `${id}-note` : undefined
  const text = (
    <>
      {label}
      {!required && <span className="font-normal text-muted"> (optional)</span>}
    </>
  )
  return (
    <div
      data-error={error ? true : undefined}
      className="scroll-mt-24"
      {...(group && { role: 'group', 'aria-labelledby': `${id}-label`, 'aria-describedby': describedBy })}
    >
      {group ? (
        <p id={`${id}-label`} className="mb-2 text-sm font-semibold">{text}</p>
      ) : (
        <label htmlFor={id} className="mb-2 block text-sm font-semibold">{text}</label>
      )}
      {children({ id, name, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {(error || hint) && (
        <p id={`${id}-note`} key={error ? 'error' : 'hint'} className={`mt-1.5 text-sm ${error ? 'animate-shake font-medium text-danger' : 'text-muted'}`}>
          {error || hint}
        </p>
      )}
    </div>
  )
}
