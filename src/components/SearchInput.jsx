import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'

/** The search field itself: icon, input and clear button. */
export default function SearchInput({ value, onChange, className = '', ...props }) {
  return (
    <div className={`relative ${className}`}>
      <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        enterKeyHint="search"
        aria-label="Search products"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-13 w-full appearance-none rounded-full border border-line bg-white pr-12 pl-12 text-base placeholder:text-muted md:h-12 [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute top-1/2 right-1 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted">
          <XIcon weight="bold" className="size-5" />
        </button>
      )}
    </div>
  )
}
