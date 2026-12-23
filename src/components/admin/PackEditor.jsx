import { PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { formatPrice } from '../../lib/format'
import { packName, packSaving } from '../../lib/packs'

const MAX_ITEMS = 20

/**
 * Bundles for one product. `value` is [{ key, qty, price }], with the price as typed text.
 * The admin picks the number of items and types the price. The cut price and the saving are worked out.
 */
export default function PackEditor({ value, singlePrice, onChange }) {
  const update = (key, changes) => onChange(value.map((pack) => (pack.key === key ? { ...pack, ...changes } : pack)))
  const used = value.map((pack) => pack.qty)
  const sizes = [...Array(Math.max(MAX_ITEMS, ...used) - 1).keys()].map((i) => i + 2)
  const next = sizes.find((qty) => !used.includes(qty))

  return (
    <div className="space-y-2.5">
      {value.map(({ key, qty, price }) => {
        const name = packName(qty)
        const { separate, saving, percent } = packSaving(singlePrice, { qty, price: Number(price) })
        return (
          <div key={key} role="group" aria-label={`${name} bundle`} className="animate-rise rounded-2xl border border-line bg-white p-3">
            <div className="-mt-1 -mr-1 flex items-center justify-between">
              <span className="text-sm font-bold">{name}</span>
              <button
                type="button"
                onClick={() => onChange(value.filter((pack) => pack.key !== key))}
                aria-label={`Delete ${name} bundle`}
                className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold text-danger"
              >
                <TrashIcon className="size-4.5" aria-hidden /> Delete
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <label className="text-[13px] font-medium text-muted">
                Number of items
                <select value={qty} onChange={(e) => update(key, { qty: Number(e.target.value) })} className="input mt-1">
                  {sizes.map((n) => (
                    // Each number can be used once, so two bundles never clash.
                    <option key={n} value={n} disabled={n !== qty && used.includes(n)}>{n} items</option>
                  ))}
                </select>
              </label>
              <label className="text-[13px] font-medium text-muted">
                Total price
                <input value={price} inputMode="decimal" onChange={(e) => update(key, { price: e.target.value.trim() })} className="input mt-1" />
              </label>
            </div>
            {Number(price) > 0 && saving > 0 && (
              <p className="mt-2 text-[13px] font-medium text-text" aria-live="polite">
                Cut price <s>{formatPrice(separate)}</s>. Customers save {formatPrice(saving)} ({percent}%).
              </p>
            )}
          </div>
        )
      })}
      {next && (
        <button
          type="button"
          onClick={() => onChange([...value, { key: crypto.randomUUID?.() ?? `${Date.now()}-${next}`, qty: next, price: '' }])}
          className="pill w-full border border-line bg-white"
        >
          <PlusIcon weight="bold" className="size-4" aria-hidden /> Add bundle
        </button>
      )}
    </div>
  )
}
