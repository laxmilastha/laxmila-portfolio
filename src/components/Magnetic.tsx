import { useRef, type AnchorHTMLAttributes } from 'react'
import { gsap, scrollTo, useScene } from '../lib/scroll'
import { finePointer, reducedMotion } from '../lib/env'

/** A link that leans towards the pointer and springs back. In-page links scroll smoothly. */
export function Magnetic({ children, className = '', href = '', ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useRef<HTMLAnchorElement>(null)
  useScene(ref, (el) => {
    if (!finePointer || reducedMotion) return
    const label = el.firstElementChild
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2
      gsap.to(el, { x: x * 0.28, y: y * 0.36, duration: 0.5, ease: 'power3.out' })
      gsap.to(label, { x: x * 0.12, y: y * 0.16, duration: 0.5, ease: 'power3.out' })
    }
    const leave = () => gsap.to([el, label], { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' })
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  })
  const external = /^https?:/.test(href)
  return (
    <a
      ref={ref} href={href} className={`magnetic ${className}`} {...rest}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      onClick={(e) => { if (href.startsWith('#')) { e.preventDefault(); scrollTo(href) } }}
    >
      <span>{children}</span>
    </a>
  )
}
