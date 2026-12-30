import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'
import { useLayoutEffect, type RefObject } from 'react'
import { reducedMotion } from './env'

gsap.registerPlugin(ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })

let lenis: Lenis | null = null

/** One clock: Lenis is driven by GSAP's ticker, so scroll and timelines never drift apart. */
export function startSmoothScroll() {
  if (reducedMotion || lenis) return
  lenis = new Lenis({ lerp: 0.11 })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis?.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}

export const lockScroll = (on: boolean) => {
  if (on) lenis?.stop()
  else lenis?.start()
  document.documentElement.classList.toggle('is-locked', on)
}

export function scrollTo(target: string | number) {
  if (lenis) lenis.scrollTo(target, { duration: 1.4, force: true })
  else if (typeof target === 'number') scrollTo2(target)
  else document.querySelector(target)?.scrollIntoView()
}
const scrollTo2 = (y: number) => window.scrollTo(0, y)

/** Scoped GSAP setup that cleans up after itself. */
export function useScene(ref: RefObject<HTMLElement | null>, setup: (el: HTMLElement) => void | (() => void)) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let extra: void | (() => void)
    const ctx = gsap.context(() => { extra = setup(el) }, el)
    return () => { extra?.(); ctx.revert() }
    // Scenes are built once per mount by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

/** Shared entrance language: [data-split] headings set letter by letter, [data-rise] blocks lift in. */
export function revealAll(root: HTMLElement) {
  if (reducedMotion) return
  root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    SplitText.create(el, {
      type: 'words,chars', mask: 'words', autoSplit: true,
      onSplit: (s) => gsap.from(s.chars, {
        yPercent: 115, rotate: 6, duration: 0.9, ease: 'expo.out', stagger: { amount: 0.35 },
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      }),
    })
  })
  root.querySelectorAll<HTMLElement>('[data-rise]').forEach((el) => {
    gsap.from(el, { y: 36, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
  })
}

export { gsap, ScrollTrigger }
