import { BufferAttribute, BufferGeometry, Color, Group, LineSegments, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, Vector4, WebGLRenderer } from 'three'
import { field } from '../lib/field'
import { strandRadius } from '../lib/guilloche'
import { finePointer, reducedMotion, TAU, clamp, lerp } from '../lib/env'

const vertex = /* glsl */ `
  attribute vec3 aScatter; attribute vec3 aLedger; attribute vec3 aBloom; attribute vec2 aSeed;
  uniform vec4 uMix; uniform float uTime, uSize, uPower; uniform vec2 uMouse;
  varying float vSeed; varying float vDepth;
  void main() {
    // Each particle leaves on its own beat, so a morph reads as weaving, not cross-fading.
    vec4 w = pow(uMix, vec4(1.0 + aSeed.x * 1.6));
    w /= max(0.0001, w.x + w.y + w.z + w.w);
    vec3 ledger = aLedger;
    ledger.z += 0.32 * sin(aLedger.x * 0.9 + uTime * 0.5 + aLedger.y) + 0.16 * sin(aLedger.y * 2.1 - uTime * 0.35);
    vec3 p = position * w.x + aScatter * w.y + ledger * w.z + aBloom * w.w;
    p += w.y * 0.22 * vec3(sin(uTime * 0.3 + aSeed.x * 40.0), cos(uTime * 0.26 + aSeed.y * 40.0), sin(uTime * 0.2 + aSeed.y * 20.0));
    vec4 world = modelMatrix * vec4(p, 1.0);
    vec2 away = world.xy - uMouse;
    float push = exp(-dot(away, away) / 0.55) * uPower;
    world.xy += normalize(away + 0.0001) * push * 0.34;
    world.z += push * 0.55;
    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.55 + aSeed.y * 0.9) / -mv.z;
    vSeed = aSeed.x;
    vDepth = smoothstep(11.0, 4.0, -mv.z);
  }`

const fragment = /* glsl */ `
  uniform vec3 uInkA, uInkB; uniform float uAlpha; uniform bool uLine;
  varying float vSeed; varying float vDepth;
  void main() {
    float a = uAlpha * mix(0.18, 1.0, vDepth);
    if (!uLine) a *= smoothstep(0.5, 0.32, length(gl_PointCoord - 0.5));
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(uInkA, uInkB, step(0.7, vSeed)), a);
  }`

export function mountUniverse(canvas: HTMLCanvasElement) {
  const small = innerWidth < 800
  const STRANDS = small ? 24 : 36
  const PER = small ? 260 : 420
  const N = STRANDS * PER

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !small, powerPreference: 'high-performance' })
  const scene = new Scene()
  const camera = new PerspectiveCamera(42, 1, 0.1, 40)
  camera.position.z = 7

  const make = () => new Float32Array(N * 3)
  const rosette = make(), scatter = make(), ledger = make(), bloom = make()
  const seed = new Float32Array(N * 2)
  const index: number[] = []
  for (let s = 0; s < STRANDS; s++) {
    const f = s / STRANDS
    const strandSeed = Math.random()
    for (let i = 0; i < PER; i++) {
      const n = s * PER + i, k = n * 3
      const u = i / (PER - 1), t = u * TAU
      const ph = f * TAU
      const r = 2.5 * strandRadius(t, ph, 7, 0.4, 3)
      rosette.set([r * Math.cos(t), r * Math.sin(t), 0.62 * Math.sin(7 * t + ph)], k)

      const a = Math.random() * TAU, c = Math.random() * 2 - 1, d = 1.6 + 5 * Math.cbrt(Math.random())
      const q = Math.sqrt(1 - c * c)
      scatter.set([d * q * Math.cos(a) * 1.25, d * q * Math.sin(a) * 0.8, d * c * 0.6], k)

      ledger.set([(u - 0.5) * 17, (f - 0.5) * 9, 0], k)

      // Five soft petals in nested rings: a rhododendron, engraved.
      const ring = 0.12 + 0.88 * f
      const petal = 0.66 + 0.34 * Math.pow(Math.abs(Math.cos(2.5 * t + f * 1.1)), 0.7)
      const br = 2.55 * ring * petal
      bloom.set([br * Math.cos(t), br * Math.sin(t), 1.15 * ring * ring - 0.5 + 0.28 * Math.sin(10 * t) * ring], k)

      seed[n * 2] = strandSeed
      seed[n * 2 + 1] = Math.random()
      if (i < PER - 1) index.push(n, n + 1)
    }
  }

  const geo = new BufferGeometry()
  geo.setAttribute('position', new BufferAttribute(rosette, 3))
  geo.setAttribute('aScatter', new BufferAttribute(scatter, 3))
  geo.setAttribute('aLedger', new BufferAttribute(ledger, 3))
  geo.setAttribute('aBloom', new BufferAttribute(bloom, 3))
  geo.setAttribute('aSeed', new BufferAttribute(seed, 2))
  const lineGeo = geo.clone()
  lineGeo.setIndex(index)

  const shared = {
    uMix: { value: new Vector4(1, 0, 0, 0) }, uTime: { value: 0 }, uMouse: { value: new Vector2(99, 99) },
    uPower: { value: 0 }, uSize: { value: 1 }, uInkA: { value: new Color() }, uInkB: { value: new Color() },
  }
  const material = (line: boolean) => new ShaderMaterial({
    vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false, depthTest: false,
    uniforms: { ...shared, uAlpha: { value: 1 }, uLine: { value: line } },
  })
  const dotMat = material(false), lineMat = material(true)
  const points = new Points(geo, dotMat), lines = new LineSegments(lineGeo, lineMat)
  points.frustumCulled = lines.frustumCulled = false
  const group = new Group()
  group.add(lines, points)
  scene.add(group)

  const [inkA, inkB, noteA, noteB] = ['#DDE8E0', '#F0476B', '#FBE9E4', '#F3B7BB'].map((c) => {
    // Colours are written straight to the canvas, so keep them in display space.
    const v = parseInt(c.slice(1), 16)
    return new Color((v >> 16) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255)
  })

  let half = { x: 1, y: 1 }
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const dpr = Math.min(devicePixelRatio, small ? 1.5 : 1.75)
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    half.y = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z
    half.x = half.y * camera.aspect
    shared.uSize.value = 13 * dpr * (h / 900)
    render()
  }

  const mouse = { x: 0, y: 0, sx: 0, sy: 0, power: 0 }
  const onMove = (e: PointerEvent) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1
    mouse.y = 1 - (e.clientY / innerHeight) * 2
    mouse.power = 1
  }

  let time = 0
  function render() {
    const f = field
    // Scoped to their own scene, so leaving the hero or a finished sign-off never leaks elsewhere.
    const gone = clamp(f.dissolve) * f.rosette
    const held = clamp(f.hold) * f.tone
    const keep = (1 - gone) * (1 - held)
    shared.uMix.value.set(f.rosette * keep, lerp(f.scatter, 1, gone) * (1 - held), f.ledger * keep, lerp(f.bloom, 1, held))
    shared.uTime.value = time
    shared.uInkA.value.copy(inkA).lerp(noteA, f.tone)
    shared.uInkB.value.copy(inkB).lerp(noteB, f.tone)
    const order = 1 - clamp(shared.uMix.value.y * 1.6)
    dotMat.uniforms.uAlpha.value = f.alpha * 0.85
    lineMat.uniforms.uAlpha.value = f.alpha * 0.3 * order
    lines.visible = order > 0.01
    group.position.set(f.x, f.y, 0)
    group.scale.setScalar(f.scale)
    group.rotation.x = -f.tilt - mouse.sy * 0.14
    group.rotation.y = mouse.sx * 0.22
    group.rotation.z = f.ledger > 0.5 ? 0 : time * 0.05
    renderer.render(scene, camera)
  }

  let frame = 0, last = 0, visible = true
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    time += dt
    const ease = 1 - Math.exp(-dt * 6)
    mouse.sx = lerp(mouse.sx, mouse.x, ease)
    mouse.sy = lerp(mouse.sy, mouse.y, ease)
    shared.uPower.value = lerp(shared.uPower.value, mouse.power, ease)
    shared.uMouse.value.set(mouse.sx * half.x, mouse.sy * half.y)
    render()
  }
  const sync = () => {
    const run = visible && !document.hidden && !reducedMotion
    if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(loop) }
    if (!run && frame) { cancelAnimationFrame(frame); frame = 0 }
    canvas.style.visibility = visible ? 'visible' : 'hidden'
  }

  // Nothing is drawn while opaque sections cover the canvas.
  const onScreen = new Set<Element>()
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)))
    visible = onScreen.size > 0
    sync()
  })
  document.querySelectorAll('[data-gl]').forEach((el) => io.observe(el))

  resize()
  sync()
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', sync)
  if (finePointer) addEventListener('pointermove', onMove, { passive: true })
  if (reducedMotion) addEventListener('field', render)

  return () => {
    cancelAnimationFrame(frame)
    io.disconnect()
    removeEventListener('resize', resize)
    document.removeEventListener('visibilitychange', sync)
    removeEventListener('pointermove', onMove)
    removeEventListener('field', render)
    geo.dispose(); lineGeo.dispose(); dotMat.dispose(); lineMat.dispose(); renderer.dispose()
  }
}
