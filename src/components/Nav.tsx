import { useEffect, useRef, useState } from 'react'
import { profile } from '../content'
import { lockScroll, scrollTo, ScrollTrigger, useScene } from '../lib/scroll'

const links = [
  ['#journey', 'Process'],
  ['#ai', 'AI in QA'],
  ['#experience', 'Experience'],
  ['#work', 'Work'],
  ['#contact', 'Contact'],
] as const

export function Nav() {
  const ref = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  useScene(ref, (el) => {
    ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: (s) => {
        el.classList.toggle('is-away', s.direction === 1 && s.scroll() > 200)
        el.classList.toggle('is-solid', s.scroll() > innerHeight * 0.8)
      },
    })
  })
  useEffect(() => {
    if (!open) return
    lockScroll(true)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); toggle.current?.focus() } }
    addEventListener('keydown', key)
    return () => { removeEventListener('keydown', key); lockScroll(false) }
  }, [open])

  const go = (e: React.MouseEvent, to: string | number) => {
    e.preventDefault()
    setOpen(false)
    requestAnimationFrame(() => scrollTo(to))
  }
  return (
    <header ref={ref} className={`nav ${open ? 'is-open' : ''}`}>
      <a className="nav-name" href="#top" onClick={(e) => go(e, 0)}>{profile.first} {profile.last}</a>
      <button ref={toggle} className="nav-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="menu" aria-label="Main">
        {links.map(([href, label]) => <a key={href} href={href} onClick={(e) => go(e, href)}><span data-text={label}>{label}</span></a>)}
      </nav>
    </header>
  )
}
