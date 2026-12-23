export default function Chips({ options, isActive, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = isActive(option)
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onToggle(option)}
            className={`min-h-11 min-w-11 rounded-full border px-4 text-sm font-medium transition ${
              active ? 'border-ink bg-ink text-white' : 'border-line bg-white'
            }`}
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
