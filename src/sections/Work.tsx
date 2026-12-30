import { useRef } from 'react'
import { NotePlate } from '../components/NotePlate'
import { projects } from '../content'
import { finePointer, reducedMotion } from '../lib/env'
import { gsap, useScene } from '../lib/scroll'

export function Work({ onOpen }: { onOpen: (slug: string) => void }) {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, (el) => {
    if (reducedMotion) return
    const off: (() => void)[] = []
    el.querySelectorAll<HTMLElement>('.note').forEach((note) => {
      const face = note.querySelector<HTMLElement>('.note-face')!
      gsap.fromTo(face, { clipPath: 'inset(0% 0% 100% 0%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath',
        scrollTrigger: { trigger: note, start: 'top 82%', once: true },
      })
      gsap.from(note.querySelector('.plate'), { scale: 1.25, duration: 1.7, ease: 'expo.out', scrollTrigger: { trigger: note, start: 'top 82%', once: true } })
      if (!finePointer) return
      const rx = gsap.quickTo(face, 'rotationX', { duration: 0.6, ease: 'power3' })
      const ry = gsap.quickTo(face, 'rotationY', { duration: 0.6, ease: 'power3' })
      const move = (e: PointerEvent) => {
        const r = note.getBoundingClientRect()
        ry(((e.clientX - r.left) / r.width - 0.5) * 9)
        rx((0.5 - (e.clientY - r.top) / r.height) * 9)
      }
      const leave = () => { rx(0); ry(0) }
      note.addEventListener('pointermove', move)
      note.addEventListener('pointerleave', leave)
      off.push(() => { note.removeEventListener('pointermove', move); note.removeEventListener('pointerleave', leave) })
    })
    return () => off.forEach((f) => f())
  })
  return (
    <section ref={ref} id="work" className="work paper" data-theme="paper">
      <header>
        <h2 data-split>Notes from the work</h2>
        <p data-rise>Four areas I have worked on. Client names, system details and real data are left out on purpose.</p>
      </header>
      <ul>
        {projects.map((p) => (
          <li key={p.slug}>
            <a className="note" href={`#work/${p.slug}`} data-loupe data-slug={p.slug} onClick={(e) => { e.preventDefault(); onOpen(p.slug) }}>
              <div className="note-face"><NotePlate plate={p.plate} /></div>
              <h3>{p.title}</h3>
              <p className="note-kind">{p.kind}</p>
              <p>{p.summary}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
