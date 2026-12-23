/** Lets the buyer pick one size or colour. Tapping the chosen one again clears it. `compact` is for choosing per item in a bundle. */
export default function OptionSelector({ label, itemName, options, value, onChange, compact }) {
  const Heading = compact ? 'h3' : 'h2'
  return (
    <div role="group" aria-label={`Choose ${label.toLowerCase()}${itemName ? ` for ${itemName}` : ''}`}>
      <Heading className={compact ? 'mb-2 text-sm font-semibold' : 'mb-3 text-base font-bold'}>
        {label}
        {value && <span className="font-medium text-muted">: {value}</span>}
      </Heading>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const name = option.name ?? option
          const active = value === name
          return (
            <button
              key={name}
              aria-pressed={active}
              onClick={() => onChange(active ? undefined : name)}
              className={`flex items-center justify-center gap-2 rounded-full border text-sm ${compact ? 'min-h-11 min-w-11 px-3.5' : 'min-h-12 min-w-14 px-5'} font-semibold transition active:scale-95 ${
                active ? 'border-(--accent-bg) bg-(--accent-bg) text-(--accent-text)' : 'border-line bg-white hover:border-muted/60'
              }`}
            >
              {option.hex && <span className="-ml-1 size-5 rounded-full border border-black/10 ring-1 ring-white/60" style={{ background: option.hex }} />}
              {name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
