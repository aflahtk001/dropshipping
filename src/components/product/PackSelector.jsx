import { formatPrice } from '../../lib/format'
import { packName, packSaving } from '../../lib/packs'

/** Single, double, triple: one tile each, with the total price and what it saves. Stacked on very small phones. */
export default function PackSelector({ options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-4 text-base font-bold">Choose Your Bundle</legend>
      <div className={`grid gap-x-2 gap-y-3.5 max-[359px]:grid-cols-1 lg:gap-x-3 ${options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {options.map((option) => {
          const { qty, price } = option
          const { separate, saving, percent } = packSaving(options[0].price, option)
          return (
            <label
              key={qty}
              className="relative flex cursor-pointer flex-col items-center rounded-2xl px-1 pt-4 pb-3 text-center ring-1 ring-line transition hover:ring-muted/60 has-checked:bg-(--card-bg) has-checked:text-(--card-text) has-checked:ring-2 has-checked:ring-(--accent-bg) has-focus-visible:outline-2 has-focus-visible:outline-offset-4"
            >
              <input type="radio" name="pack" checked={qty === value} onChange={() => onChange(qty)} className="sr-only" />
              {percent > 0 && (
                <span className="absolute -top-2.5 rounded-full bg-(--accent-bg) px-2 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap text-(--accent-text)">Save {percent}%</span>
              )}
              <span className="text-[13px] leading-4 font-semibold">{packName(qty)}</span>
              <span className="mt-1.5 text-base leading-5 font-extrabold tracking-tight">{formatPrice(price)}</span>
              {saving > 0 && (
                <s className="text-xs leading-4 opacity-75"><span className="sr-only">Instead of </span>{formatPrice(separate)}</s>
              )}
              <span className="mt-auto pt-1 text-xs leading-4 opacity-75">{qty === 1 ? '1 item' : `${formatPrice(Math.round(price / qty))} each`}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
