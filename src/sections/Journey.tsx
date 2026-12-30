import { useRef, useState, type ReactNode } from 'react'
import { journey, type Stage } from '../content'
import { setField } from '../lib/field'
import { clamp } from '../lib/env'
import { scrollTo, ScrollTrigger, useScene } from '../lib/scroll'

const LAST = journey.stages.length - 1
const wave = (p: number, amp: number) => 50 + amp * Math.sin(p * LAST * Math.PI)
const strand = (amp: number) => {
  let d = ''
  for (let i = 0; i <= 200; i++) d += `${i ? 'L' : 'M'}${i * 5} ${wave(i / 200, amp).toFixed(2)}`
  return d
}
const strands = [38, 19, -19, -38].map(strand)
const Strands = () => (
  <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">{strands.map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}</svg>
)

/** The same payment as it looks inside each layer, clean or with a defect. */
const artefacts: Record<Stage['id'], (bad: boolean) => ReactNode> = {
  requirement: (bad) => (
    <blockquote>
      A maker creates a transfer. {bad ? <mark>An approver</mark> : <b>A different user</b>} must approve it before any money moves.
    </blockquote>
  ),
  ui: (bad) => (
    <div className="a-form">
      <div><span>Beneficiary</span><b>Himal Traders</b></div>
      <div><span>Amount (NPR)</span>{bad ? <mark>-25,000.00</mark> : <b>25,000.00</b>}</div>
      <div className="a-btn">Submit for approval</div>
    </div>
  ),
  api: (bad) => (
    <pre>{`POST /transfers
{ "ref": "TX-001", "amount": 25000.00 }

201 Created
{ "id": 71, "status": "PENDING" }`}{bad && <>{'\n\n'}<mark>{`201 Created
{ "id": 72, "status": "PENDING" }`}</mark></>}</pre>
  ),
  database: (bad) => (
    <table>
      <tbody>
        <tr><th scope="row">id</th><td>71</td></tr>
        <tr><th scope="row">amount</th><td>{bad ? <mark>2500.00</mark> : '25000.00'}</td></tr>
        <tr><th scope="row">status</th><td>PENDING</td></tr>
        <tr><th scope="row">approved_by</th><td>null</td></tr>
      </tbody>
    </table>
  ),
  validation: (bad) => (
    <table>
      <thead><tr><th scope="col">Maker approves own transfer</th><th scope="col">Result</th></tr></thead>
      <tbody>
        <tr><th scope="row">Expected</th><td>Refused</td></tr>
        <tr><th scope="row">Actual</th><td>{bad ? <mark>Approved</mark> : 'Refused'}</td></tr>
      </tbody>
    </table>
  ),
  quality: (bad) => (
    <div className="a-stamp" data-bad={bad || undefined}>
      <b>{bad ? 'Hold release' : 'Ready to release'}</b>
      <span>{bad ? 'Open defects need a fix and a retest' : 'NPR 25,000.00 moved once, to the right place'}</span>
    </div>
  ),
}

export function Journey() {
  const ref = useRef<HTMLElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const [bad, setBad] = useState(false)

  useScene(ref, (el) => {
    ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (s) => s.isActive && setField('ledger') })
    ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (s) => {
        // Hold briefly at both ends so the first and last stages get time on screen.
        const p = clamp((s.progress - 0.07) / 0.86)
        line.current!.style.setProperty('--p', String(p))
        line.current!.style.setProperty('--y', String(wave(p, 38)))
        setAt(Math.round(p * LAST))
      },
    })
  })
  const jump = (i: number) => {
    const el = ref.current!
    const run = el.offsetHeight - innerHeight
    scrollTo(el.getBoundingClientRect().top + scrollY + run * (0.07 + (0.86 * i) / LAST))
  }
  const stage = journey.stages[at]
  return (
    <section ref={ref} id="journey" className="journey" data-theme="ink" data-gl>
      <div className="journey-stick">
        <header>
          <h2 data-split>{journey.title}</h2>
          <p>{journey.intro}</p>
        </header>
        <div className="line" ref={line}>
          <Strands />
          <div className="line-done"><Strands /></div>
          <ol>
            {journey.stages.map((s, i) => (
              <li key={s.id} style={{ left: `${(i / LAST) * 100}%` }}>
                <button onClick={() => jump(i)} aria-current={i === at ? 'step' : undefined} data-done={i <= at || undefined}><i /><span>{s.name}</span></button>
              </li>
            ))}
          </ol>
          <i className="packet" aria-hidden="true" />
        </div>
        <div className="stage">
          <div className="stage-text" key={`t${at}`}>
            <h3>{stage.name}</h3>
            <p>{stage.lead}</p>
          </div>
          <figure className="artefact" key={`a${at}${bad}`} data-bad={bad || undefined}>
            {artefacts[stage.id](bad)}
            <figcaption>{bad ? stage.finding : 'As it should be. Example data.'}</figcaption>
          </figure>
        </div>
        <button className="switch" role="switch" aria-checked={bad} onClick={() => setBad(!bad)}><i />Inject a defect</button>
      </div>
    </section>
  )
}
