import { useState } from 'react'
import { CheckIcon } from '@phosphor-icons/react'
import { getTheme, isHex, THEMES, themeVars } from '../../config/themes'
import { formatPrice } from '../../lib/format'
import ProductImage from '../ProductImage'

export default function ThemePicker({ value, onChange, preview, inputProps }) {
  const [draft, setDraft] = useState(THEMES[value] ? '' : value)
  const isCustom = !THEMES[value]

  const setCustom = (hex) => {
    setDraft(hex)
    onChange(hex)
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {Object.entries(THEMES).map(([name, theme]) => (
          <button
            key={name}
            type="button"
            aria-pressed={value === name}
            onClick={() => {
              setDraft('')
              onChange(name)
            }}
            className={`rounded-2xl border-2 bg-white p-1.5 text-xs font-semibold ${value === name ? 'border-text' : 'border-transparent'}`}
          >
            <span className="flex h-11 overflow-hidden rounded-xl">
              <span className="grid flex-2 place-items-center" style={{ background: theme.heroBg, color: theme.heroText }}>
                {value === name && <CheckIcon weight="bold" className="size-4" />}
              </span>
              <span className="flex-1" style={{ background: theme.badgeBg }} />
              <span className="flex-1" style={{ background: theme.accentBg }} />
            </span>
            <span className="block pt-1.5 pb-0.5">{name}</span>
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="color"
          aria-label="Pick a custom theme colour"
          value={isHex(draft) ? draft : getTheme(value).heroBg}
          onChange={(e) => setCustom(e.target.value.toUpperCase())}
          className={`h-[50px] w-14 shrink-0 cursor-pointer rounded-2xl border-2 bg-white p-1.5 ${isCustom ? 'border-text' : 'border-line'}`}
        />
        <input
          {...inputProps}
          className="input min-w-0"
          placeholder="Or a custom colour, e.g. #7A5CFF"
          value={draft}
          maxLength={7}
          onChange={(e) => {
            const raw = e.target.value.trim()
            setCustom(raw && !raw.startsWith('#') ? `#${raw}` : raw)
          }}
        />
      </div>

      <div style={themeVars(value)} className="overflow-hidden rounded-3xl border border-line bg-white">
        <div className="flex items-end gap-3 bg-(--card-bg) p-4 text-(--card-text)">
          <div className="min-w-0 flex-1">
            <p className="text-xs opacity-80">Live preview</p>
            <p className="mt-1 line-clamp-2 text-lg leading-tight font-bold break-words">{preview.name || 'Product name'}</p>
            <p className="mt-1 font-bold text-(--accent-bg)">{formatPrice(preview.price || 0)}</p>
          </div>
          <ProductImage src={preview.image} className="size-20 shrink-0 rounded-2xl" />
        </div>
        <div className="flex items-center gap-2 p-3">
          <span className="rounded-full bg-(--badge-bg) px-3 py-1.5 text-xs font-semibold text-(--card-text)">{preview.category}</span>
          <span className="rounded-xl bg-(--card-bg) px-3 py-1.5 text-xs font-semibold text-(--card-text)">Details</span>
          <span className="ml-auto rounded-full bg-(--accent-bg) px-4 py-2 text-xs font-semibold text-(--accent-text)">Buy</span>
        </div>
      </div>
    </div>
  )
}
