import { useRef, useState } from 'react'
import { pipeline } from '../content'
import { reducedMotion } from '../lib/env'
import { gsap, useScene } from '../lib/scroll'

/** Half a period of the braid; alternate rows flip it, so strands cross at every step. */
const half = (sign: number, amp: number) => {
  let d = ''
  for (let i = 0; i <= 40; i++) d += `${i ? 'L' : 'M'}${(50 + sign * amp * Math.sin((i / 40) * Math.PI)).toFixed(2)} ${i * 2.5}`
  return d
}

function ReviewDemo() {
  const { demo } = pipeline
  const [calls, setCalls] = useState<Record<number, boolean>>({})
  const done = Object.keys(calls).length
  const agreed = demo.drafts.filter((d, i) => calls[i] === d.keep).length
  return (
    <div className="review">
      <div className="review-head">
        <h3 data-split>{demo.title}</h3>
        <blockquote>{demo.requirement}</blockquote>
        <p className="small">{demo.note}</p>
        <p className="review-score" role="status">
          {done < demo.drafts.length
            ? `${done} of ${demo.drafts.length} reviewed`
            : `You and I agree on ${agreed} of ${demo.drafts.length}.`}
          {done > 0 && <button className="text-btn" onClick={() => setCalls({})}>Start again</button>}
        </p>
      </div>
      <ol>
        {demo.drafts.map((d, i) => {
          const call = calls[i]
          const made = call !== undefined
          return (
            <li key={d.text} data-made={made || undefined} data-keep={made ? String(d.keep) : undefined}>
              <p>{d.text}</p>
              {made ? (
                <p className="verdict"><b>{call === d.keep ? 'Same here.' : d.keep ? 'I would keep it.' : 'I would reject it.'}</b> {d.why}</p>
              ) : (
                <div className="calls">
                  <button onClick={() => setCalls({ ...calls, [i]: true })} aria-label={`Keep draft ${i + 1}`}>Keep</button>
                  <button onClick={() => setCalls({ ...calls, [i]: false })} aria-label={`Reject draft ${i + 1}`}>Reject</button>
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function Pipeline() {
  const ref = useRef<HTMLElement>(null)
  useScene(ref, (el) => {
    if (reducedMotion) return
    el.querySelectorAll<HTMLElement>('.step').forEach((step) => {
      const trigger = { trigger: step, start: 'top 72%', end: 'bottom 72%', scrub: true }
      gsap.fromTo(step.querySelector('svg'), { clipPath: 'inset(0% -20% 100% -20%)' }, { clipPath: 'inset(0% -20% 0% -20%)', ease: 'none', scrollTrigger: trigger })
      gsap.from(step.querySelector('.knot'), { scale: 0, duration: 0.6, ease: 'back.out(2.5)', scrollTrigger: { trigger: step, start: 'top 72%', toggleActions: 'play none none reverse' } })
      gsap.from(step.querySelectorAll('.lane'), { y: 30, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: step, start: 'top 68%', once: true } })
    })
  })
  return (
    <section ref={ref} id="ai" className="pipeline rose" data-theme="rose">
      <header>
        <h2 data-split>{pipeline.title}</h2>
        <p data-rise>{pipeline.intro}</p>
      </header>
      <ol className="braid">
        {pipeline.steps.map((s, i) => {
          const sign = i % 2 ? 1 : -1
          return (
            <li className="step" key={s.name}>
              <h3>{s.name}</h3>
              <div className="cord" aria-hidden="true">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                  {[44, 38, 32].map((a) => <path key={a} className="s-ai" d={half(sign, a)} vectorEffect="non-scaling-stroke" />)}
                  {[44, 38, 32].map((a) => <path key={-a} className="s-me" d={half(-sign, a)} vectorEffect="non-scaling-stroke" />)}
                </svg>
                <i className="knot" />
              </div>
              <div className="lane lane-ai"><b>AI</b><p>{s.ai}</p></div>
              <div className="lane lane-me"><b>Me</b><p>{s.human}</p></div>
            </li>
          )
        })}
      </ol>
      <ReviewDemo />
    </section>
  )
}
