import { CreditCardIcon, MoneyIcon } from '@phosphor-icons/react'

/** Says clearly whether the buyer can pay cash when the order arrives. Filled in the theme colour when they can, plain when not. */
export default function CodNotice({ available }) {
  const Icon = available ? MoneyIcon : CreditCardIcon
  return (
    <div className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 ${available ? 'bg-(--card-bg) text-(--card-text) ring-1 ring-(--badge-bg)' : 'bg-white text-text ring-1 ring-line'}`}>
      <span className={`grid size-10 shrink-0 place-items-center rounded-full ${available ? 'bg-(--accent-bg) text-(--accent-text)' : 'bg-surface text-muted'}`}>
        <Icon weight="duotone" className="size-6" aria-hidden />
      </span>
      <p className="min-w-0 text-sm leading-5">
        <b className="block text-[15px]">Cash on Delivery {available ? 'available' : 'not available'}</b>
        {available ? 'Pay in cash when your order arrives.' : 'Payment is arranged on WhatsApp before delivery.'}
      </p>
    </div>
  )
}
