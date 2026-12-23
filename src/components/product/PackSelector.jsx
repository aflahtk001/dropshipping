import { formatPrice } from '../../lib/format'
import { packName, packSaving } from '../../lib/packs'

/** Single, double, triple: one row each, with the total price and what it saves. */
export default function PackSelector({ options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-3 text-base font-bold">Choose Your Bundle</legend>
      <div className="space-y-2.5">
        {options.map((option) => {
          const { qty, price } = option
          const { separate, saving, percent } = packSaving(options[0].price, option)
          return (
            <label
              key={qty}
              className="group flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-white px-3.5 py-3 transition has-checked:border-(--accent-bg) has-checked:bg-(--card-bg) has-checked:ring-1 has-checked:ring-(--accent-bg) has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
            >
              <input type="radio" name="pack" checked={qty === value} onChange={() => onChange(qty)} className="peer sr-only" />
              <span className="size-5 shrink-0 rounded-full border-2 border-muted/50 bg-white transition-all peer-checked:border-6 peer-checked:border-(--accent-bg)" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] leading-5 font-bold">
                  {packName(qty)}
                  {percent > 0 && <span className="rounded-full bg-(--accent-bg) px-2 py-0.5 text-[11px] leading-4 font-semibold text-(--accent-text)">Save {percent}%</span>}
                </span>
                <span className="mt-0.5 block text-[13px] leading-4.5 text-muted group-has-checked:text-(--card-text)/85">
                  {qty === 1 ? '1 item' : `${qty} items, ${formatPrice(Math.round(price / qty))} each`}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-base leading-5 font-bold">{formatPrice(price)}</span>
                {saving > 0 && (
                  <s className="mt-0.5 block text-[13px] leading-4.5 text-muted group-has-checked:text-(--card-text)/85"><span className="sr-only">Instead of </span>{formatPrice(separate)}</s>
                )}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
