import { useEffect, useRef } from 'react'
import { gsap } from '../lib/scroll'
import { clamp, finePointer, lerp, reducedMotion } from '../lib/env'

const MIN = 50, MID = 100, MAX = 150
type Letter = { el: HTMLElement; adv: [number, number, number]; pull: number; w: number }

/**
 * The name as a balanced ledger. Letters widen near the pointer and the rest give up
 * exactly that much space, so each row always adds up to the full width.
 */
export function ElasticName({ rows, play }: { rows: string[]; play: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const intro = useRef({ open: reducedMotion ? 1 : 0 })

  useEffect(() => {
    const el = ref.current!
    let sets: Letter[][] = []
    let width = 0
    const advance = (l: Letter, w: number) =>
      w < MID ? lerp(l.adv[0], l.adv[1], (w - MIN) / (MID - MIN)) : lerp(l.adv[1], l.adv[2], (w - MID) / (MAX - MID))

    const measure = () => {
      width = el.clientWidth
      const probe = document.createElement('span')
      probe.className = 'probe'
      el.append(probe)
      const read = (ch: string, w: number) => {
        probe.textContent = ch.repeat(10)
        probe.style.fontStretch = `${w}%`
        return probe.getBoundingClientRect().width / 1000
      }
      sets = [...el.querySelectorAll<HTMLElement>('.row')].map((row) =>
        [...row.children].map((c) => {
          const ch = c.textContent!
          return { el: c as HTMLElement, adv: [read(ch, MIN), read(ch, MID), read(ch, MAX)], pull: 0, w: MID }
        }))
      probe.remove()
      // Narrow screens get tall, condensed letters; wide screens get broad ones.
      const rest = width < 700 ? 66 : 104
      const longest = Math.max(...sets.map((s) => s.reduce((a, l) => a + advance(l, rest), 0)))
      const size = Math.min(width / longest, innerHeight * (width < 700 ? 0.2 : 0.3))
      el.style.setProperty('--size', `${size}px`)
      solve(size)
    }

    const solve = (size: number) => {
      for (const set of sets) {
        const total = (base: number) => set.reduce((a, l) => a + advance(l, clamp(base * (1 + l.pull), MIN, MAX)), 0) * size
        let lo = MIN * 0.4, hi = MAX * 1.6
        for (let i = 0; i < 18; i++) {
          const mid = (lo + hi) / 2
          if (total(mid) > width) hi = mid
          else lo = mid
        }
        // Letters are placed with `translate`, which moves them without shifting layout.
        let x = 0
        for (const l of set) {
          const w = lerp(MIN, clamp(lo * (1 + l.pull), MIN, MAX), intro.current.open)
          if (Math.abs(w - l.w) > 0.05) { l.w = w; l.el.style.fontStretch = `${w.toFixed(2)}%` }
          l.el.style.translate = `${(x * size).toFixed(2)}px 0`
          x += advance(l, w)
        }
      }
    }

    let px = -1, py = -1, near = 0, t = 0
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      px = (e.clientX - r.left) / r.width
      py = (e.clientY - r.top) / r.height
      near = py > -0.35 && py < 1.35 ? 1 : 0
    }
    const tick = (_: number, dt: number) => {
      if (!visible || !sets.length) return
      t += dt / 1000
      const size = parseFloat(el.style.getPropertyValue('--size'))
      const ease = 1 - Math.exp((-dt / 1000) * 7)
      sets.forEach((set, r) => {
        let x = 0
        const sum = set.reduce((a, l) => a + advance(l, l.w), 0)
        for (const l of set) {
          const c = (x + advance(l, l.w) / 2) / sum
          x += advance(l, l.w)
          const row = Math.exp(-(((py * rows.length - r - 0.5) / 0.9) ** 2))
          const target = near ? 1.15 * row * Math.exp(-(((c - px) / 0.13) ** 2)) : 0.22 * Math.sin(t * 0.7 + c * 5 + r * 1.8)
          l.pull = lerp(l.pull, target, ease)
        }
      })
      solve(size)
    }

    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    io.observe(el)
    let live = true
    let seenWidth = 0
    const ro = new ResizeObserver(() => { if (live && el.clientWidth !== seenWidth) { seenWidth = el.clientWidth; measure() } })
    // Ask for the face by name: `fonts.ready` can resolve before this font has even been requested.
    document.fonts.load('850 100px "Anybody Variable"').then(() => { if (live) { measure(); ro.observe(el) } })
    const remeasure = () => measure()
    document.fonts.addEventListener('loadingdone', remeasure)
    if (!reducedMotion) {
      gsap.ticker.add(tick)
      if (finePointer) addEventListener('pointermove', move, { passive: true })
    }
    return () => {
      live = false
      io.disconnect(); ro.disconnect()
      gsap.ticker.remove(tick)
      removeEventListener('pointermove', move)
      document.fonts.removeEventListener('loadingdone', remeasure)
    }
  }, [rows])

  useEffect(() => {
    if (!play || reducedMotion) return
    const letters = ref.current!.querySelectorAll('.row b')
    const tl = gsap.timeline()
      .fromTo(letters, { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.035 })
      .to(intro.current, { open: 1, duration: 1.5, ease: 'expo.inOut' }, 0.25)
    return () => { tl.kill() }
  }, [play])

  return (
    <h1 ref={ref} className="elastic" aria-label={rows.join(' ')}>
      {rows.map((r) => (
        <span className="row" key={r} aria-hidden="true">{[...r].map((c, i) => <span key={i}><b>{c}</b></span>)}</span>
      ))}
    </h1>
  )
}
