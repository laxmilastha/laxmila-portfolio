import { useRef, useState } from 'react'
import { Magnetic } from '../components/Magnetic'
import { contact, profile } from '../content'
import { reducedMotion } from '../lib/env'
import { field, setField } from '../lib/field'
import { gsap, ScrollTrigger, useScene } from '../lib/scroll'

export function Contact() {
  const ref = useRef<HTMLElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const tween = useRef<gsap.core.Tween | null>(null)
  const [signed, setSigned] = useState(false)
  const channels = contact.filter((c) => c.href)

  useScene(ref, (el) => {
    ScrollTrigger.create({
      trigger: el, start: 'top bottom', end: 'bottom top',
      onToggle: (s) => {
        document.documentElement.classList.toggle('tone-rhodo', s.isActive)
        if (s.isActive) setField('contact')
      },
    })
    return () => document.documentElement.classList.remove('tone-rhodo')
  })

  const paint = () => {
    btn.current?.style.setProperty('--hold', String(field.hold))
    if (reducedMotion) dispatchEvent(new Event('field'))
  }
  const press = () => {
    if (signed) return
    tween.current?.kill()
    if (reducedMotion) { field.hold = 1; paint(); setSigned(true); return }
    tween.current = gsap.to(field, { hold: 1, duration: 2 * (1 - field.hold), ease: 'power1.inOut', onUpdate: paint, onComplete: () => setSigned(true) })
  }
  const release = () => {
    if (signed || field.hold >= 1) return
    tween.current?.kill()
    tween.current = gsap.to(field, { hold: 0, duration: 1.1, ease: 'power3.out', onUpdate: paint })
  }
  const isKey = (e: React.KeyboardEvent) => e.key === ' ' || e.key === 'Enter'

  return (
    <section ref={ref} id="contact" className="contact" data-theme="rhodo" data-gl>
      <div className="contact-in">
        <h2 data-split>Something worth testing?</h2>
        <p className="contact-lead" data-rise>I am always glad to talk about fintech quality, API testing, and how intelligent QA systems should earn trust.</p>
        {channels.length > 0 && (
          <div className="channels">
            {channels.map((c) => <Magnetic key={c.label} href={c.href} className="btn btn-solid" aria-label={`${c.label}: ${c.value}`}>{c.value || c.label}</Magnetic>)}
          </div>
        )}
        <div className="signoff">
          <button
            ref={btn} className="hold" data-signed={signed || undefined}
            onPointerDown={press} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
            onKeyDown={(e) => { if (isKey(e)) { e.preventDefault(); if (!e.repeat) press() } }}
            onKeyUp={(e) => { if (isKey(e)) release() }}
            onBlur={release} onContextMenu={(e) => e.preventDefault()}
          >
            <span>{signed ? 'Signed off' : 'Hold to sign off'}</span>
          </button>
          <p role="status">{signed ? 'Everything found its place. Thank you for inspecting this closely.' : 'One last check: bring the loose pieces together.'}</p>
        </div>
      </div>
      <footer>
        <p>{profile.first} {profile.last}, {profile.role}</p>
        <Magnetic href="#top">Back to the top</Magnetic>
      </footer>
    </section>
  )
}
