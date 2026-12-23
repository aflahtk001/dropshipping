export const NO_SELLER = 'none'

/** The sellers to choose from, by email, then the products without one: [{ id, label, count }] */
export function sellerOptions(products, sellers) {
  const counts = {}
  for (const { user_id } of products) {
    const id = sellers[user_id] ? user_id : NO_SELLER
    counts[id] = (counts[id] ?? 0) + 1
  }
  return Object.entries(counts)
    .map(([id, count]) => ({ id, label: sellers[id] ?? 'No seller', count }))
    .sort((a, b) => (a.id === NO_SELLER) - (b.id === NO_SELLER) || a.label.localeCompare(b.label))
}

export default function SellerFilter({ options, total, value, onChange }) {
  return (
    <label className="flex items-center gap-3 text-sm font-semibold md:w-80 md:shrink-0">
      Seller
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input min-w-0 flex-1 text-ellipsis md:h-12 md:py-0">
        <option value="">All sellers ({total})</option>
        {options.map(({ id, label, count }) => (
          <option key={id} value={id}>{label} ({count})</option>
        ))}
      </select>
    </label>
  )
}
