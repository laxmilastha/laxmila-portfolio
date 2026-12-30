import type { Plate } from '../content'
import { TAU } from './env'

/** Radius of one engraved strand. The whole visual identity comes from this line. */
export const strandRadius = (t: number, phase: number, petals: number, depth: number, harmonic: number) =>
  1 - depth + depth * Math.cos(petals * t + phase) * (0.72 + 0.28 * Math.cos(harmonic * t))

type Lens = { x: number; y: number; power: number }

/** Draws a project "note": woven bands behind a rosette, magnified wherever the loupe sits. */
export function drawPlate(ctx: CanvasRenderingContext2D, w: number, h: number, p: Plate, phase: number, lens: Lens) {
  ctx.fillStyle = p.paper
  ctx.fillRect(0, 0, w, h)
  const reach = Math.min(w, h) * 0.34
  const point = (x: number, y: number, first: boolean) => {
    if (lens.power > 0.001) {
      const dx = x - lens.x, dy = y - lens.y
      const d = Math.hypot(dx, dy)
      if (d < reach) {
        const f = 1 + lens.power * 0.75 * (1 - d / reach) ** 2
        x = lens.x + dx * f
        y = lens.y + dy * f
      }
    }
    if (first) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }

  ctx.lineWidth = Math.max(0.6, w / 1100)
  ctx.strokeStyle = p.ink
  ctx.globalAlpha = 0.3
  const step = Math.max(5, w / 170)
  for (let i = 0; i < 26; i++) {
    const o = (i / 26) * TAU
    ctx.beginPath()
    for (let x = -10; x <= w + 10; x += step) {
      const u = x / w
      const y = h * (0.5 + 0.44 * Math.sin(u * TAU * 1.5 + o + phase * 0.4) * (0.55 + 0.45 * Math.cos(u * TAU * p.harmonic * 0.5 + o)))
      point(x, y, x === -10)
    }
    ctx.stroke()
  }

  const cx = w * 0.62, cy = h * 0.5, R = h * 0.47
  ctx.globalAlpha = 1
  ctx.fillStyle = p.paper
  ctx.beginPath()
  ctx.arc(cx, cy, R * 0.98, 0, TAU)
  ctx.fill()
  const n = Math.max(220, p.petals * 26)
  for (let s = 0; s < p.strands; s++) {
    const f = s / p.strands
    ctx.strokeStyle = s % 3 === 0 ? p.ink2 : p.ink
    ctx.globalAlpha = 0.85
    ctx.beginPath()
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * TAU
      const r = R * strandRadius(t, f * TAU + phase, p.petals, p.depth, p.harmonic)
      point(cx + r * Math.cos(t), cy + r * Math.sin(t), i === 0)
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}
