import { useRef, type CSSProperties } from 'react'
import { gsap, useScene } from '../lib/scroll'
import { reducedMotion } from '../lib/env'

const LINES = 14

/** Section change drawn the way an engraver shades: lines thicken until they become solid colour. */
export function Engrave({ to, from }: { to: 'ink' | 'paper' | 'rose' | 'rhodo'; from?: 'paper' | 'rose' }) {
  const ref = useRef<HTMLDivElement>(null)
  useScene(ref, (el) => {
    if (reducedMotion) return
    gsap.from(el.children, {
      scaleY: 0, ease: 'none', stagger: { each: 0.05, from: 'end' },
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 65%', scrub: true },
    })
  })
  return (
    <div ref={ref} className="engrave" data-to={to} data-from={from} data-gl={from ? undefined : ''} aria-hidden="true">
      {Array.from({ length: LINES }, (_, i) => <i key={i} style={{ '--k': (i + 1) / LINES } as CSSProperties} />)}
    </div>
  )
}
