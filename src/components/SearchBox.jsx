import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import SearchInput from './SearchInput'

/** Product search. On the shop page results follow each key; from any other page Enter opens them. */
export default function SearchBox({ className = '' }) {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const input = useRef(null)
  const onShop = pathname === '/'
  const inUrl = onShop ? (new URLSearchParams(search).get('q') ?? '') : ''
  const [text, setText] = useState(inUrl)

  // Follow links that change the search, but never overwrite what is being typed.
  useEffect(() => {
    if (document.activeElement !== input.current) setText(inUrl)
  }, [inUrl])

  const show = (value) => {
    const next = new URLSearchParams(onShop ? search : '')
    if (value.trim()) next.set('q', value)
    else next.delete('q')
    navigate(`/?${next}`, { replace: onShop })
  }
  const change = (value) => {
    setText(value)
    if (onShop) show(value)
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        if (!onShop && text.trim()) show(text)
        input.current.blur()
      }}
      className={className}
    >
      <SearchInput ref={input} value={text} onChange={change} placeholder="Find your products" />
    </form>
  )
}
