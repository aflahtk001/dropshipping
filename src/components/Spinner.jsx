import { CircleNotchIcon } from '@phosphor-icons/react'

/** Shown inside a button while its action runs. */
export default function Spinner() {
  return <CircleNotchIcon weight="bold" className="size-5 shrink-0 animate-spin" aria-hidden />
}
