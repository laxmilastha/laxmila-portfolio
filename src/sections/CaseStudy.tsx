import { useEffect, useRef, useState } from 'react'
import { NotePlate } from '../components/NotePlate'
import { projects } from '../content'
import { reducedMotion } from '../lib/env'
import { gsap, lockScroll } from '../lib/scroll'

const cardInset = (slug: string) => {
  const r = document.querySelector(`[data-slug="${slug}"] .note-face`)?.getBoundingClientRect()
  if (!r || r.bottom < 0 || r.top > innerHeight) return 'inset(50% 0% 50% 0%)'
  return `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px)`
}

/** Case study as a page: the chosen note opens to fill the screen and folds back when closed. */
export function CaseStudy({ slug, onClose, onOpen }: { slug: string | null; onClose: () => void; onOpen: (s: string, replace?: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [shown, setShown] = useState(slug)
  if (slug && slug !== shown) setShown(slug)

  useEffect(() => {
    const d = dialog.current!
    if (slug) {
      const fresh = !d.open
      if (fresh) { d.showModal(); lockScroll(true) }
      d.scrollTop = 0
      if (reducedMotion) return
      const tl = gsap.timeline()
      if (fresh) tl.fromTo(d, { clipPath: cardInset(slug) }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 1, ease: 'expo.inOut' })
      else tl.fromTo('.case-hero .plate', { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut' })
      tl.fromTo('.case-in', { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', stagger: 0.06 }, '-=0.35')
      return () => { tl.progress(1).kill() }
    }
    if (!d.open) return
    const done = () => { d.close(); lockScroll(false); gsap.set(d, { clearProps: 'clipPath' }) }
    if (reducedMotion || !shown) { done(); return }
    const t = gsap.to(d, { clipPath: cardInset(shown), duration: 0.75, ease: 'expo.inOut', onComplete: done })
    return () => { t.kill() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  const i = Math.max(0, projects.findIndex((p) => p.slug === shown))
  const p = projects[i]
  const next = projects[(i + 1) % projects.length]
  return (
    <dialog ref={dialog} className="case" aria-labelledby="case-title" data-lenis-prevent onCancel={(e) => { e.preventDefault(); onClose() }}>
      {shown && (
        <article>
          <button className="case-close btn btn-solid" onClick={onClose}>Close</button>
          <div className="case-hero"><NotePlate key={p.slug} plate={p.plate} /></div>
          <header>
            <h2 id="case-title" className="case-in">{p.title}</h2>
            <p className="case-in case-kind">{p.kind}</p>
          </header>
          <div className="case-body">
            <section className="case-in"><h3>The challenge</h3><p className="big">{p.challenge}</p></section>
            <section className="case-in"><h3>How I approached it</h3><ul>{p.approach.map((a) => <li key={a}>{a}</li>)}</ul></section>
            <section className="case-in">
              <h3>Checks that earn their place</h3>
              <dl>{p.checks.map((c) => <div key={c.check}><dt>{c.check}</dt><dd>{c.reason}</dd></div>)}</dl>
            </section>
            <section className="case-in"><h3>What I took from it</h3><p className="big">{p.takeaway}</p></section>
          </div>
          <button className="case-next" onClick={() => onOpen(next.slug, true)}>
            <span>Next</span><b>{next.title}</b>
          </button>
        </article>
      )}
    </dialog>
  )
}
