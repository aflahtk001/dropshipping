import { LinkIcon, ShareNetworkIcon } from '@phosphor-icons/react'
import { useToast } from '../context/ToastContext'
import { sharedPath } from '../lib/links'

/** Phones open their own share menu. Computers copy the link. */
export default function ShareButton({ product, className = '' }) {
  const toast = useToast()

  const share = async () => {
    const url = window.location.origin + sharedPath(product)
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        return await navigator.share({ title: product.name, text: product.name, url })
      } catch (error) {
        if (error.name === 'AbortError') return // closed without sharing
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      toast('Link copied.', { icon: LinkIcon })
    } catch {
      window.prompt('Copy this link:', url)
    }
  }

  return (
    <button onClick={share} aria-label={`Share ${product.name}`} className={`flex h-11 items-center gap-2 px-4 text-sm font-semibold transition active:scale-95 ${className}`}>
      <ShareNetworkIcon weight="bold" className="size-5" aria-hidden /> Share
    </button>
  )
}
