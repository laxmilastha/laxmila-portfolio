import { useCallback, useEffect, useRef, useState } from 'react'
import { Cursor } from './components/Cursor'
import { Engrave } from './components/Engrave'
import { Nav } from './components/Nav'
import { Preloader } from './components/Preloader'
import { projects } from './content'
import { revealAll, ScrollTrigger, startSmoothScroll, useScene } from './lib/scroll'
import { About } from './sections/About'
import { CaseStudy } from './sections/CaseStudy'
import { Contact } from './sections/Contact'
import { Experience } from './sections/Experience'
import { Hero } from './sections/Hero'
import { Journey } from './sections/Journey'
import { Pipeline } from './sections/Pipeline'
import { Work } from './sections/Work'

const slugFromHash = () => {
  const slug = location.hash.match(/^#work\/(.+)$/)?.[1]
  return projects.some((p) => p.slug === slug) ? slug! : null
}

export default function App() {
  const main = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [assets, setAssets] = useState(false)
  const [open, setOpen] = useState(false)
  const [slug, setSlug] = useState<string | null>(slugFromHash)

  // Three.js is its own chunk. If WebGL is missing, the page simply goes without it.
  useEffect(() => {
    let dispose: (() => void) | undefined
    let dead = false
    const gl = import('./gl/universe')
      .then((m) => { if (!dead && canvas.current) dispose = m.mountUniverse(canvas.current) })
      .catch(() => canvas.current?.remove())
    const fonts = Promise.all([document.fonts.load('800 80px "Anybody Variable"'), document.fonts.load('16px "Schibsted Grotesk Variable"')])
    const limit = new Promise((r) => setTimeout(r, 4000))
    Promise.race([Promise.allSettled([gl, fonts]), limit]).then(() => { if (!dead) setAssets(true) })
    return () => { dead = true; dispose?.() }
  }, [])

  useEffect(() => {
    const sync = () => setSlug(slugFromHash())
    addEventListener('popstate', sync)
    return () => removeEventListener('popstate', sync)
  }, [])

  useScene(main, (el) => {
    startSmoothScroll()
    el.querySelectorAll<HTMLElement>('[data-theme]').forEach((s) => {
      ScrollTrigger.create({
        trigger: s, start: 'top 40px', end: 'bottom 40px',
        onToggle: (t) => { if (t.isActive) document.documentElement.dataset.theme = s.dataset.theme },
      })
    })
  })

  // Headings are split only once the real fonts are in, so lines never re-wrap mid-animation.
  useEffect(() => {
    if (!assets || !main.current) return
    revealAll(main.current)
    ScrollTrigger.refresh()
  }, [assets])

  const openCase = useCallback((s: string, replace = false) => {
    history[replace ? 'replaceState' : 'pushState']({ inApp: true }, '', `#work/${s}`)
    setSlug(s)
  }, [])
  const closeCase = useCallback(() => {
    if (history.state?.inApp) history.back()
    else { history.replaceState(null, '', location.pathname + location.search); setSlug(null) }
  }, [])

  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <canvas ref={canvas} className="universe" aria-hidden="true" />
      <Nav />
      <main ref={main}>
        <Hero play={open} />
        <Engrave to="paper" />
        <About />
        <Engrave to="ink" from="paper" />
        <Journey />
        <Engrave to="rose" />
        <Pipeline />
        <Engrave to="ink" from="rose" />
        <Experience />
        <Engrave to="paper" />
        <Work onOpen={openCase} />
        <Engrave to="rhodo" from="paper" />
        <Contact />
      </main>
      <CaseStudy slug={slug} onClose={closeCase} onOpen={openCase} />
      <Cursor />
      <Preloader ready={assets} onDone={() => setOpen(true)} />
    </>
  )
}
