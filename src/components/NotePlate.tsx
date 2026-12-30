import { useEffect, useRef } from 'react'
import type { Plate } from '../content'
import { drawPlate } from '../lib/guilloche'
import { finePointer, lerp, reducedMotion } from '../lib/env'

/** Generative engraving. It redraws only while the loupe is over it. */
export function NotePlate({ plate, className = '' }: { plate: Plate; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext('2d')!
    const lens = { x: 0, y: 0, power: 0 }
    const to = { x: 0, y: 0, power: 0 }
    let phase = 0, frame = 0, w = 0, h = 0
    const draw = () => drawPlate(ctx, w, h, plate, phase, lens)
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 1.75)
      w = Math.round(c.clientWidth * dpr); h = Math.round(c.clientHeight * dpr)
      if (!w || !h) return
      c.width = w; c.height = h
      draw()
    })
    ro.observe(c)
    const loop = () => {
      lens.x = lerp(lens.x, to.x, 0.18); lens.y = lerp(lens.y, to.y, 0.18)
      lens.power = lerp(lens.power, to.power, 0.1)
      phase += 0.012 * lens.power
      draw()
      frame = to.power || lens.power > 0.004 ? requestAnimationFrame(loop) : 0
    }
    const host = c.closest('[data-loupe]')
    const move = (ev: Event) => {
      const e = ev as PointerEvent
      const r = c.getBoundingClientRect()
      to.x = ((e.clientX - r.left) / r.width) * w
      to.y = ((e.clientY - r.top) / r.height) * h
      if (!to.power) { lens.x = to.x; lens.y = to.y }
      to.power = 1
      if (!frame) frame = requestAnimationFrame(loop)
    }
    const leave = () => { to.power = 0 }
    if (finePointer && !reducedMotion) {
      host?.addEventListener('pointermove', move)
      host?.addEventListener('pointerleave', leave)
    }
    return () => {
      ro.disconnect(); cancelAnimationFrame(frame)
      host?.removeEventListener('pointermove', move)
      host?.removeEventListener('pointerleave', leave)
    }
  }, [plate])
  return <canvas ref={ref} className={`plate ${className}`} aria-hidden="true" />
}
