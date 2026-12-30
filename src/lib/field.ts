import { gsap } from './scroll'
import { reducedMotion } from './env'

/** Live state of the 3D field. Sections animate it, the renderer only reads it. */
export const field = {
  rosette: 1, scatter: 0, ledger: 0, bloom: 0,
  dissolve: 0, // hero scroll: order back into noise
  hold: 0,     // contact: noise into bloom
  x: 0, y: 0, scale: 1, tilt: 0.5, alpha: 1, tone: 0,
}

type Preset = Partial<typeof field>
const shape = (s: Preset): Preset => ({ rosette: 0, scatter: 0, ledger: 0, bloom: 0, ...s })

/** Landscape places the figure beside the text; portrait places it above. */
const wide = () => innerWidth > innerHeight && innerWidth > 800

export const presets = {
  hero: () => shape({ rosette: 1, x: wide() ? 1.5 : 0, y: wide() ? 0.75 : 1.7, scale: wide() ? 1.12 : 0.72, tilt: 0.55, alpha: 1, tone: 0 }),
  ledger: () => shape({ ledger: 1, x: 0, y: -0.6, scale: 1, tilt: 1.12, alpha: 0.42, tone: 0 }),
  drift: () => shape({ scatter: 1, x: 0, y: 0, scale: 1, tilt: 0.3, alpha: 0.4, tone: 0 }),
  contact: () => shape({ scatter: 1, x: wide() ? 2 : 0, y: wide() ? 0 : 1.35, scale: wide() ? 1 : 0.62, tilt: 0.42, alpha: wide() ? 1 : 0.6, tone: 1 }),
}

export function setField(name: keyof typeof presets) {
  const to = presets[name]()
  if (reducedMotion) Object.assign(field, to)
  else gsap.to(field, { ...to, duration: 1.8, ease: 'power3.inOut', overwrite: 'auto' })
  dispatchEvent(new Event('field'))
}
