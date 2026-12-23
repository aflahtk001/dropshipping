import ProductCard from './ProductCard'

/** Two columns on phones, four on larger screens and five on very wide ones. `preview` keeps it to one row there. */
export default function ProductGrid({ products, preview }) {
  return (
    <div className={`grid grid-cols-2 gap-3 md:grid-cols-4 lg:gap-5 2xl:grid-cols-5 ${preview ? 'max-2xl:[&>:nth-child(5)]:hidden' : ''}`}>
      {products.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
    </div>
  )
}
