import { useEffect, useRef } from 'react'
import { ElasticName } from '../components/ElasticName'
import { Magnetic } from '../components/Magnetic'
import { profile } from '../content'
import { reducedMotion } from '../lib/env'
import { field, setField } from '../lib/field'
import { gsap, ScrollTrigger, useScene } from '../lib/scroll'

const rows = [profile.first, profile.last]

export function Hero({ play }: { play: boolean }) {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, (el) => {
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => s.isActive && setField('hero') })
    if (reducedMotion) return
    gsap.set('.hero-fade', { autoAlpha: 0, y: 24 })
    gsap.fromTo(field, { dissolve: 0 }, { dissolve: 1, ease: 'none', immediateRender: false, scrollTrigger: { trigger: el, start: 'top top', end: 'bottom 25%', scrub: 0.6 } })
    gsap.to('.hero-in', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
  })
  useEffect(() => {
    if (!play || reducedMotion) return
    const t = gsap.to(ref.current!.querySelectorAll('.hero-fade'), { autoAlpha: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, delay: 0.9 })
    return () => { t.kill() }
  }, [play])

  return (
    <section ref={ref} id="top" className="hero" data-theme="ink" data-gl>
      <div className="hero-in">
        <p className="hero-creed hero-fade">QA × Fintech × Intelligence</p>
        <ElasticName rows={rows} play={play} />
        <div className="hero-foot">
          <p className="hero-role hero-fade"><strong>{profile.role}</strong>{profile.facets.map((f) => <span key={f}>{f}</span>)}</p>
          <p className="hero-intro hero-fade">{profile.intro}</p>
          <div className="hero-cta hero-fade">
            <Magnetic href="#journey" className="btn btn-solid">Follow a payment</Magnetic>
            <Magnetic href="#work" className="btn">See my work</Magnetic>
          </div>
        </div>
      </div>
    </section>
  )
}
