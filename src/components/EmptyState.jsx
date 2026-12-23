export default function EmptyState({ icon: Icon, title, text, children, compact }) {
  return (
    <div className={`flex animate-rise flex-col items-center rounded-3xl bg-surface px-6 text-center ${compact ? 'py-7' : 'py-12'}`}>
      <span className="grid size-12 animate-icon-in place-items-center rounded-full bg-white">
        <Icon weight="duotone" className="size-6 text-muted" aria-hidden />
      </span>
      <p className="mt-3 font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-64 text-sm text-pretty text-muted">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}
