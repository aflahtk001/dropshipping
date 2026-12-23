/** Diamond ring, drawn to match Phosphor Icons (same grid, line width and weights), which has no ring of its own. */
export default function RingIcon({ weight = 'regular', ...props }) {
  const solid = weight === 'fill'
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 256 256"
      fill="none"
      stroke="currentColor"
      strokeWidth={16}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {weight === 'duotone' && <path d="M96 24h64l28 32-60 52-60-52Z" fill="currentColor" stroke="none" opacity="0.2" />}
      <path d="M96 24h64l28 32-60 52-60-52Z" fill={solid ? 'currentColor' : 'none'} />
      {!solid && <path d="M68 56h120" />}
      <path d="M88 109a68 68 0 1 0 80 0" strokeWidth={solid ? 24 : 16} />
    </svg>
  )
}
