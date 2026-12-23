import { useId, useState } from 'react'
import { CaretDownIcon, CheckIcon, TagIcon } from '@phosphor-icons/react'
import { splitNote } from '../../config/categoryFields'
import { formatValue } from '../../lib/format'

/** The most important facts, side by side. Icons, labels and values each share one line across the card. */
export function Highlights({ fields, details }) {
  if (!fields.length) return null
  return (
    <dl
      className="grid divide-x divide-line rounded-3xl border border-line bg-white py-5 text-center"
      style={{ gridTemplateColumns: `repeat(${fields.length}, minmax(0, 1fr))` }}
    >
      {fields.map(({ key, label, short, type, icon: Icon = TagIcon }) => {
        const [value, note] = splitNote(formatValue(details[key]))
        const swatch = type === 'colors' && details[key].length === 1 && details[key][0].hex
        return (
          <div key={key} className="flex flex-col items-center px-1.5">
            <dt className="flex flex-col items-center text-xs leading-4 text-muted">
              <span className="mb-2.5 grid size-11 place-items-center rounded-full bg-(--badge-bg) text-(--card-text)" aria-hidden>
                {swatch ? (
                  <span className="size-6 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: swatch }} />
                ) : (
                  <Icon weight="duotone" className="size-6" />
                )}
              </span>
              {short ?? label}
            </dt>
            <dd className="mt-1 max-w-full text-sm leading-5 font-bold break-words text-balance">
              {value}
              {note && <span className="block text-xs leading-4 font-normal text-muted">{note}</span>}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

/** The remaining facts, always visible. */
export function Specs({ fields, details }) {
  if (!fields.length) return null
  return (
    <section>
      <h2 className="mb-3 text-base font-bold md:text-xl">Product Details</h2>
      <dl className="divide-y divide-line rounded-3xl border border-line bg-white px-4 text-[15px]">
        {fields.map(({ key, label }) => (
          <div key={key} className="flex justify-between gap-6 py-3.5">
            <dt className="shrink-0 text-muted">{label}</dt>
            <dd className="min-w-0 text-right font-medium break-words">{formatValue(details[key])}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const toLines = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean)

/** Split a line after the first `mark`. A line without one has no first part. */
const splitAt = (line, mark) => {
  const i = line.indexOf(mark)
  return i < 0 ? ['', line] : [line.slice(0, i + 1), line.slice(i + 1).trim()]
}

function SectionBody({ kind, text }) {
  const lines = toLines(text)
  switch (kind) {
    case 'list':
      return (
        <ul className="space-y-2.5">
          {lines.map((line, i) => (
            <li key={i} className="flex gap-2.5">
              <CheckIcon weight="bold" className="mt-0.5 size-4.5 shrink-0 text-(--accent-bg)" aria-hidden />
              <span className="min-w-0 break-words">{line}</span>
            </li>
          ))}
        </ul>
      )
    case 'steps':
      return (
        <ol className="space-y-3">
          {lines.map((line, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--badge-bg) text-xs font-bold text-(--card-text)" aria-hidden>{i + 1}</span>
              <span className="min-w-0 break-words">{line}</span>
            </li>
          ))}
        </ol>
      )
    case 'rows':
      return (
        <dl className="overflow-hidden rounded-2xl bg-(--card-bg) text-sm text-(--card-text)">
          {lines.map((line, i) => {
            const [label, value] = splitAt(line, ':')
            return (
              <div key={i} className="flex gap-4 border-b border-(--badge-bg) px-3.5 py-2.5 last:border-0">
                <dt className="w-14 shrink-0 font-bold">{label.slice(0, -1)}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            )
          })}
        </dl>
      )
    case 'qa':
      return (
        <dl className="space-y-4">
          {lines.map((line, i) => {
            const [question, answer] = splitAt(line, '?')
            return (
              <div key={i}>
                {question && <dt className="font-semibold text-text">{question}</dt>}
                <dd className="mt-0.5 break-words">{answer}</dd>
              </div>
            )
          })}
        </dl>
      )
    default:
      return <p className="break-words whitespace-pre-line">{text}</p>
  }
}

/** One always-open section, for the content every buyer should see. */
export const OpenSection = ({ label, section, text }) => (
  <section>
    <h2 className="mb-3 text-base font-bold md:text-xl">{label}</h2>
    <div className="text-[15px] leading-relaxed text-text/85">
      <SectionBody kind={section} text={text} />
    </div>
  </section>
)

/** Sections that open and close, one at a time. The first one starts open. */
export function Accordion({ sections }) {
  const [openKey, setOpenKey] = useState(sections[0]?.key)
  const id = useId()

  // Closing a long section above can pull the tapped one off the top of the screen, so bring it back.
  const keepInView = (e) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'grid-template-rows') return
    const item = e.currentTarget.parentElement
    const hiddenAbove = parseFloat(getComputedStyle(item).scrollMarginTop) // the header on larger screens
    if (item.dataset.open && item.getBoundingClientRect().top < hiddenAbove) item.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }

  return (
    <div className="divide-y divide-line rounded-3xl border border-line bg-white px-4">
      {sections.map(({ key, label, section, text }) => {
        const open = key === openKey
        return (
          <div key={key} data-open={open || undefined} className="scroll-mt-4 md:scroll-mt-36 xl:scroll-mt-25">
            <h2>
              <button
                type="button"
                id={`${id}-${key}`}
                aria-expanded={open}
                aria-controls={`${id}-${key}-panel`}
                onClick={() => setOpenKey(open ? null : key)}
                className="flex min-h-14 w-full items-center justify-between gap-3 text-left text-[15px] font-bold"
              >
                {label}
                <CaretDownIcon
                  className={`size-5 shrink-0 text-muted transition-transform duration-300 ease-in-out ${open ? 'rotate-180' : ''}`}
                  aria-hidden
                />
              </button>
            </h2>
            <div
              id={`${id}-${key}-panel`}
              role="region"
              aria-labelledby={`${id}-${key}`}
              inert={!open}
              onTransitionEnd={keepInView}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="pb-5 text-[15px] leading-relaxed text-text/85">
                  <SectionBody kind={section} text={text} />
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
