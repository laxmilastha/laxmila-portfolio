import { useRef } from 'react'
import { about } from '../content'
import { reducedMotion } from '../lib/env'
import { gsap, useScene } from '../lib/scroll'

export function About() {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, () => {
    if (reducedMotion) return
    gsap.fromTo('.statement span', { opacity: 0.16 }, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: '.statement', start: 'top 78%', end: 'bottom 45%', scrub: true },
    })
  })
  return (
    <section ref={ref} id="about" className="about paper" data-theme="paper">
      <h2 className="sr">About</h2>
      <p className="statement">{about.statement.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
      <div className="practice">
        <h3 data-split>What I bring, and what I am still building</h3>
        <dl>
          {about.practice.map((p) => (
            <div key={p.name} data-rise>
              <dt>{p.name}</dt>
              <dd className="level" data-level={p.level}>{p.level}</dd>
              <dd>{p.note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
