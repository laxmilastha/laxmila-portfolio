import { useRef } from 'react'
import { gsap, useScene } from '../lib/scroll'
import { finePointer, reducedMotion } from '../lib/env'

/** The loupe. It follows the native cursor and only appears over things worth inspecting. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  useScene(ref, (el) => {
    if (!finePointer || reducedMotion) return
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0 })
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' })
    let shown = false
    const scale = gsap.quickTo(el, 'scale', { duration: 0.4, ease: 'back.out(1.6)' })
    const show = (over: boolean) => { if (over !== shown) { shown = over; scale(over ? 1 : 0) } }
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY)
      show(!!(e.target as Element).closest?.('[data-loupe]'))
    }
    const hide = () => show(false)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('click', hide)
    addEventListener('scroll', hide, { passive: true })
    return () => { removeEventListener('pointermove', move); removeEventListener('click', hide); removeEventListener('scroll', hide) }
  })
  return <div ref={ref} className="loupe" aria-hidden="true">Inspect</div>
}
