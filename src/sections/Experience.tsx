import { useRef, type CSSProperties } from 'react'
import { experience } from '../content'
import { reducedMotion } from '../lib/env'
import { setField } from '../lib/field'
import { gsap, ScrollTrigger, useScene } from '../lib/scroll'

const COUNT = experience.length
/** Strand n joins the weave at chapter n, so the line grows richer as the scope does. */
const strands = experience.map((_, n) => {
  let d = ''
  for (let i = n * 40; i <= COUNT * 40; i++) {
    const x = i / 40
    const grow = Math.min(1, (x - n) * 1.4)
    const y = 50 + 40 * grow * Math.sin(x * Math.PI + (n * Math.PI) / COUNT) * (0.6 + 0.4 * Math.cos(x * 0.9 + n))
    d += `${d ? 'L' : 'M'}${(x * 100).toFixed(1)} ${y.toFixed(2)}`
  }
  return d
})

export function Experience() {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, (el) => {
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => s.isActive && setField('drift') })
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const track = el.querySelector<HTMLElement>('.track')!
      const run = () => track.scrollWidth - innerWidth
      const slide = gsap.to(track, {
        x: () => -run(), ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true },
      })
      gsap.fromTo('.weave svg', { clipPath: 'inset(-10% 88% -10% 0%)' }, {
        clipPath: 'inset(-10% 0% -10% 0%)', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 60%', end: 'bottom bottom', scrub: true },
      })
      el.querySelectorAll<HTMLElement>('.chapter').forEach((c, i) => {
        if (i < 3) return
        gsap.from(c.children, { y: 50, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: c, containerAnimation: slide, start: 'left 82%', toggleActions: 'play none none reverse' } })
      })
    })
    mm.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', () => {
      el.querySelectorAll<HTMLElement>('.chapter').forEach((c) => {
        gsap.from(c.children, { y: 30, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: c, start: 'top 85%', once: true } })
      })
    })
    if (reducedMotion) el.classList.add('is-static')
    return () => mm.revert()
  })
  return (
    <section ref={ref} id="experience" className="experience" data-theme="ink" data-gl style={{ '--n': COUNT } as CSSProperties}>
      <div className="exp-stick">
        <header>
          <h2 data-split>One strand at a time</h2>
          <p>Each kind of testing I learned stayed in the weave. Nothing was replaced.</p>
        </header>
        <div className="track">
          <div className="weave" aria-hidden="true">
            <svg viewBox={`0 0 ${COUNT * 100} 100`} preserveAspectRatio="none">
              {strands.map((d, i) => <path key={i} d={d} data-next={experience[i].next} vectorEffect="non-scaling-stroke" />)}
            </svg>
          </div>
          <ol>
            {experience.map((c) => (
              <li className="chapter" key={c.name} data-next={c.next}>
                {(c.when || c.where) && <p className="when">{[c.when, c.where].filter(Boolean).join(', ')}</p>}
                <h3>{c.name}</h3>
                <p>{c.text}</p>
                {c.tools && <p className="tools">{c.tools}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
