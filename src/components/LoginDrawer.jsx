import { Link } from 'react-router-dom'
import { CaretRightIcon, SignInIcon, StorefrontIcon } from '@phosphor-icons/react'
import Drawer from './Drawer'

const CHOICES = [
  { to: '/admin', icon: SignInIcon, title: 'Log in as a seller', text: 'Log in with your email' },
  { to: '/sell', icon: StorefrontIcon, title: 'Become a seller', text: "Apply if you don't have an account" },
]

export default function LoginDrawer({ onClose }) {
  return (
    <Drawer title="Login" onClose={onClose}>
      <ul className="space-y-3 md:pb-2">
        {CHOICES.map(({ to, icon: Icon, title, text }) => (
          <li key={to}>
            <Link to={to} onClick={onClose} className="flex items-center gap-3 rounded-3xl border border-line bg-white p-3 pr-4 transition hover:border-muted/50 active:scale-[0.98]">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-surface"><Icon weight="duotone" className="size-6" aria-hidden /></span>
              <span className="min-w-0 flex-1 font-semibold">
                {title}
                <span className="block text-sm font-normal text-muted">{text}</span>
              </span>
              <CaretRightIcon weight="bold" className="size-4 shrink-0 text-muted" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </Drawer>
  )
}
