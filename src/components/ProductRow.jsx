import { Link } from 'react-router-dom'
import { TrashIcon } from '@phosphor-icons/react'
import { formatPrice } from '../lib/format'
import ProductImage from './ProductImage'
import { productPath } from '../lib/links'

export default function ProductRow({ product, onOpen, onRemove }) {
  return (
    <li className="flex items-center gap-3 rounded-3xl border border-line bg-white p-2.5">
      <Link to={productPath(product)} onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl">
        <ProductImage src={product.images?.[0]} className="size-18 shrink-0 rounded-2xl" />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{product.name}</span>
          <span className="block truncate text-sm text-muted">{product.main_highlight}</span>
          <span className="block text-sm font-bold">{formatPrice(product.price)}</span>
        </span>
      </Link>
      <button onClick={(e) => onRemove(e.currentTarget.closest('li'))} aria-label={`Remove ${product.name} from saved items`} className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-muted transition hover:bg-line active:scale-90">
        <TrashIcon className="size-4" />
      </button>
    </li>
  )
}
