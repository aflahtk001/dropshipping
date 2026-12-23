const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** How long pop-ups and messages take to leave. Matches the `-out` animations in index.css. */
export const EXIT_MS = 200

/** Fold a list row away. Wait for it, then remove the row from the data. */
export async function collapse(el) {
  if (!el) return
  el.inert = true // it can't be clicked again on its way out
  if (reduced()) return
  const { height, marginTop, marginBottom, paddingTop, paddingBottom } = getComputedStyle(el)
  el.style.overflow = 'hidden'
  el.animate(
    [
      { height, marginTop, marginBottom, paddingTop, paddingBottom, opacity: 1 },
      { opacity: 0, offset: 0.5 },
      { height: 0, marginTop: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0, opacity: 0 },
    ],
    { duration: 280, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' },
  )
  await new Promise((resolve) => setTimeout(resolve, 280)) // a timer also runs in a background tab
}
