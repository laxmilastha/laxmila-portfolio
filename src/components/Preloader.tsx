import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/scroll'
import { strandRadius } from '../lib/guilloche'
import { reducedMotion, TAU } from '../lib/env'

/** Opening sequence: a rosette engraves itself, then widens into the hero. */
export function Preloader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [gone, setGone] = useState(false)
  const drawn = useRef<gsap.core.Tween | null>(null)

  useEffect(() => {
    const c = canvas.current!, ctx = c.getContext('2d')!
    const S = 640, STRANDS = 18, N = 260
    c.width = c.height = S
    const draw = (p: number) => {
      ctx.clearRect(0, 0, S, S)
      ctx.lineWidth = 1.3
      for (let s = 0; s < STRANDS; s++) {
        ctx.strokeStyle = s % 3 ? '#DDE8E0' : '#F0476B'
        ctx.beginPath()
        const from = (s / STRANDS) * TAU
        for (let i = 0; i <= N * p; i++) {
          const t = from + (i / N) * TAU
          const r = S * 0.47 * strandRadius(t, from, 7, 0.4, 3)
          ctx.lineTo(S / 2 + r * Math.cos(t), S / 2 + r * Math.sin(t))
        }
        ctx.stroke()
      }
    }
    if (reducedMotion) { draw(1); return }
    const seen = sessionStorage.getItem('seen')
    const o = { p: 0 }
    drawn.current = gsap.to(o, { p: 1, duration: seen ? 0.7 : 1.7, ease: 'power2.inOut', onUpdate: () => draw(o.p) })
    return () => { drawn.current?.kill() }
  }, [])

  useEffect(() => {
    if (!ready) return
    let tl: gsap.core.Timeline | undefined
    let live = true
    const leave = () => {
      if (!live) return
      sessionStorage.setItem('seen', '1')
      if (reducedMotion) { onDone(); setGone(true); return }
      tl = gsap.timeline({ onComplete: () => setGone(true) })
        .to(canvas.current, { scale: 5, rotate: 70, autoAlpha: 0, duration: 1.1, ease: 'power3.in' })
        .to(root.current, { autoAlpha: 0, duration: 0.5 }, 0.7)
        .call(onDone, [], 0.75)
    }
    const d = drawn.current
    if (d && d.progress() < 1) d.then(leave)
    else leave()
    return () => { live = false; tl?.kill() }
    // onDone is stable in effect: this runs once, when assets are ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  if (gone) return null
  return (
    <div ref={root} className="preloader" role="status" aria-label="Loading">
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  )
}
