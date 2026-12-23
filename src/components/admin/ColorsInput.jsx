import { useState } from 'react'
import { PlusIcon, XIcon } from '@phosphor-icons/react'

/** "navy" -> "#000080", or null when the text is not a CSS colour name. */
function hexFromName(name) {
  const css = name.replace(/\s/g, '')
  if (!css || !CSS.supports('color', css)) return null
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.fillStyle = css
  return /^#[0-9a-f]{6}$/i.test(ctx.fillStyle) ? ctx.fillStyle : null
}

export default function ColorsInput({ value = [], onChange, inputProps }) {
  const [name, setName] = useState('')
  const [hex, setHex] = useState('#1b1b1d')
  const [picked, setPicked] = useState(false)

  const add = () => {
    const label = name.trim()
    if (!label) return
    if (!value.some((c) => c.name.toLowerCase() === label.toLowerCase())) {
      onChange([...value, { name: label, hex }])
    }
    setName('')
    setPicked(false)
  }

  return (
    <div>
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {value.map((color) => (
            <span key={color.name} className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-white pl-3 text-sm font-medium">
              <span className="size-5 rounded-full border border-black/10" style={{ background: color.hex }} />
              {color.name}
              <button
                type="button"
                aria-label={`Remove ${color.name}`}
                onClick={() => onChange(value.filter((c) => c !== color))}
                className="grid size-11 place-items-center rounded-full text-muted"
              >
                <XIcon weight="bold" className="size-4" />
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input
          type="color"
          aria-label="Pick the swatch colour"
          value={hex}
          onChange={(e) => {
            setHex(e.target.value)
            setPicked(true)
          }}
          className="h-[50px] w-14 shrink-0 cursor-pointer rounded-2xl border border-line bg-white p-1.5"
        />
        <input
          {...inputProps}
          className="input min-w-0"
          placeholder="Colour name, e.g. Navy"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            const known = !picked && hexFromName(e.target.value)
            if (known) setHex(known)
          }}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            add()
          }}
        />
        <button type="button" onClick={add} disabled={!name.trim()} className="pill shrink-0 bg-ink px-4 text-white">
          <PlusIcon weight="bold" className="size-4" /> Add
        </button>
      </div>
    </div>
  )
}
