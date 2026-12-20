import { useEffect, useRef } from 'react'

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const COUNT = 9500
const nodes = [
  ...[[.28,.48],[.72,.48],[.5,.22]].flatMap(([cx,cy], region) =>
    Array.from({ length: 12 }, (_, i) => [cx + Math.cos(i * Math.PI / 6) * (region === 2 ? .105 : .12), cy + Math.sin(i * Math.PI / 6) * .16, region])),
  [.5,.48,3],
]
const links = nodes.flatMap((node, i) => i < 36 ? [
  [node[0], node[1], nodes[Math.floor(i / 12) * 12 + (i + 1) % 12][0], nodes[Math.floor(i / 12) * 12 + (i + 1) % 12][1], node[2]],
  ...(i % 3 === 0 ? [[node[0], node[1], nodes[Math.floor(i / 12) * 12 + (i + 3) % 12][0], nodes[Math.floor(i / 12) * 12 + (i + 3) % 12][1], node[2]]] : []),
] : [])
links.push([.38,.48,.5,.48,0],[.62,.48,.5,.48,1],[.5,.36,.5,.48,2],[.38,.4,.48,.3,0],[.62,.4,.52,.3,1])

export default function WorldCanvas() {
  const canvas = useRef(null)
  const scene = useRef(null)
  useEffect(() => {
    const surface = canvas.current, section = scene.current
    const ctx = surface.getContext('2d', { alpha: true })
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const rand = n => { const v = Math.sin(n * 127.1 + 91.7) * 43758.5453; return v - Math.floor(v) }
    let pts = []
    async function prepareGlyph() {
      await document.fonts.load('700 310px "IBM Plex Sans Condensed"')
      await document.fonts.ready
      if (stopped) return
      const glyph = document.createElement('canvas'); glyph.width = 900; glyph.height = 380
      const g = glyph.getContext('2d', { willReadFrequently: true })
      g.fillStyle = '#fff'; g.font = '700 310px "IBM Plex Sans Condensed"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RG', 450, 190)
      const data = g.getImageData(0, 0, 900, 380).data, samples = []
      for (let y = 12; y < 368; y += 2) for (let x = 20; x < 880; x += 2) if (data[(y * 900 + x) * 4 + 3] > 120) samples.push([x / 900, y / 380])
      pts = Array.from({ length: COUNT }, (_, i) => {
        const [gx, gy] = samples[Math.floor(rand(i + 1) * samples.length)]
        const edge = i % links.length, l = links[edge], t = rand(i * 4 + 3)
        return { gx: gx + (rand(i * 3) - .5) * .004, gy: gy + (rand(i * 5) - .5) * .008, fx: rand(i * 7 + 9), fy: rand(i * 11 + 5), nx: mix(l[0], l[2], t) + (rand(i * 13) - .5) * .055, ny: mix(l[1], l[3], t) + (rand(i * 17) - .5) * .055, phase: rand(i * 19), lane: edge % 3 }
      })
      wake()
    }
    const particleX = new Float32Array(COUNT)
    const particleY = new Float32Array(COUNT)
    const particleAlpha = new Float32Array(COUNT)
    const baseParticles = new Uint16Array(COUNT)
    const accentParticles = new Uint16Array(COUNT)
    let w = 1, h = 1, dpr = 1, frame = 0, last = 0, elapsed = 0, progress = 0, targetProgress = 0, visible = true, stopped = false, impulse = 0
    const pointer = { x: -1000, y: -1000 }
    const resize = () => { const box = surface.getBoundingClientRect(); w = box.width; h = box.height; dpr = Math.min(devicePixelRatio || 1, 1.5); surface.width = Math.round(w * dpr); surface.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); wake() }
    const scroll = () => { const home = document.querySelector('.network-opening'); const work = document.querySelector('#work'); const about = document.querySelector('#about'); const contact = document.querySelector('#contact'); const y = scrollY; const anchors = [0, innerHeight * .75, innerHeight * 1.8, innerHeight * 2.8, work?.offsetTop || innerHeight * 3.5, (work?.offsetTop || 0) + innerHeight * 1.5, about?.offsetTop || innerHeight * 6, contact?.offsetTop || innerHeight * 8]; let i = 0; while (i < anchors.length - 2 && y > anchors[i + 1]) i++; targetProgress = home ? (i + clamp((y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]))) / (anchors.length - 1) : .62; wake() }
    const move = e => { pointer.x = e.clientX; pointer.y = e.clientY; wake() }
    const leave = () => { pointer.x = pointer.y = -1000 }
    const click = () => { impulse = 1; wake() }
    const disturb = event => {
      const { x, y } = event.detail || {}
      if (Number.isFinite(x) && Number.isFinite(y)) {
        pointer.x = x
        pointer.y = y
      }
      impulse = .65
      wake()
    }
    const updateMotion = () => { wake() }
    function wake() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw) }
    function draw(now) {
      frame = 0
      const moving = !media.matches && !stopped
      if (moving) elapsed += Math.min((now - (last || now)) / 1000, .04)
      const dt = Math.min((now - (last || now)) / 1000, .05); last = now; impulse *= moving ? .94 : 0
      progress += (targetProgress - progress) * (moving ? 1 - Math.exp(-dt * 8) : 1); ctx.clearRect(0, 0, w, h)
      const p = media.matches ? 0 : progress
      const scatter = smooth(.03, .2, p) * (1 - smooth(.26, .42, p))
      const topo = smooth(.24, .43, p) * (1 - smooth(.48, .67, p))
      const landscape = smooth(.47, .67, p) * (1 - smooth(.7, .93, p))
      const blend = clamp(scatter + topo + landscape)
      for (const [selector, strength] of [['.topology-chapter',topo],['.landscape-chapter',landscape]]) {
        const caption = document.querySelector(selector)?.querySelector('h2')
        if (caption) { caption.style.opacity = String(media.matches ? 1 : clamp(strength * 1.7)); caption.style.transform = `translateY(${(1 - (media.matches ? 1 : strength)) * 16}px)` }
      }
      const scale = Math.min(w * .68, h * 1.12)
      const count = w < 760 || (navigator.hardwareConcurrency || 8) <= 4 ? Math.min(3500, pts.length) : pts.length
      let baseCount = 0, accentCount = 0
      for (let i = 0; i < count; i++) {
        const q = pts[i], theta = q.fx * Math.PI * 12
        const stagger = smooth(.02 + q.phase * .1, .22 + q.phase * .1, p)
        const sx = .5 + (q.fx - .5) * 1.55 + Math.sin(q.fy * 19 + elapsed * .24) * .017, sy = .5 + (q.fy - .5) * 1.8 + Math.cos(q.fx * 17 + elapsed * .2) * .017
        const depth = .45 + q.lane * .28
        const waveX = q.fx, waveY = .53 + depth * .17 * Math.sin(q.fx * (10 + q.lane * 2) + elapsed * (.2 + q.lane * .1)) + (q.fy - .5) * (.12 + q.lane * .11)
        const tx = mix(mix(sx, q.nx, topo / Math.max(.001, scatter + topo)), waveX, landscape)
        const ty = mix(mix(sy, q.ny, topo / Math.max(.001, scatter + topo)), waveY, landscape)
        let x = mix(.52 + (q.gx - .5) * scale / w, tx, Math.max(stagger * scatter, topo, landscape)) * w
        let y = mix(.5 + (q.gy - .5) * scale * .85 / h, ty, Math.max(stagger * scatter, topo, landscape)) * h
        x += Math.sin(theta + elapsed * 2) * impulse * 35 * q.phase
        y += Math.cos(theta + elapsed * 2) * impulse * 35 * q.phase
        const dx = x - pointer.x, dy = y - pointer.y, distance = Math.hypot(dx, dy)
        if (moving && distance < 100) { const force = (1 - distance / 100) ** 2 * 22; x += dx / (distance || 1) * force; y += dy / (distance || 1) * force }
        const shimmer = moving ? .72 + .28 * Math.sin(elapsed * 2 + q.phase * 14) : 1
        particleX[i] = x
        particleY[i] = y
        particleAlpha[i] = (q.lane === 2 && blend > .3 ? .54 : .65 + .35 * q.phase) * shimmer * (p > .9 ? .24 : p > .55 ? .44 : 1)
        if (q.lane === 2 && blend > .3) accentParticles[accentCount++] = i
        else baseParticles[baseCount++] = i
      }
      ctx.fillStyle = '#EAEAE6'
      for (let i = 0; i < baseCount; i++) {
        const index = baseParticles[i]
        ctx.globalAlpha = particleAlpha[index]
        ctx.fillRect(particleX[index], particleY[index], w < 760 ? 1 : 1.25, w < 760 ? 1 : 1.25)
      }
      ctx.fillStyle = '#B7CDB0'
      for (let i = 0; i < accentCount; i++) {
        const index = accentParticles[i]
        ctx.globalAlpha = particleAlpha[index]
        const radius = w < 760 ? 1 : 1.25
        ctx.fillRect(particleX[index], particleY[index], radius, radius)
      }
      ctx.globalAlpha = 1
      if (topo > .1 && !media.matches) {
        ctx.lineWidth = 1
        for (let i = 0; i < links.length; i++) {
          const l = links[i], failover = i === links.length - 2 && elapsed % 12 > 6
          ctx.strokeStyle = l[4] === 1 ? `rgba(199,188,139,${topo * .27})` : `rgba(183,205,176,${topo * (failover ? .06 : .19)})`
          ctx.setLineDash(i === links.length - 1 ? [4,6] : [])
          ctx.beginPath(); ctx.moveTo(l[0] * w, l[1] * h); ctx.lineTo(l[2] * w, l[3] * h); ctx.stroke()
        }
        ctx.setLineDash([])
        for (const [nx,ny,region] of nodes) { ctx.fillStyle = region === 1 ? '#C7BC8B' : '#B7CDB0'; ctx.globalAlpha = topo * .45; ctx.beginPath(); ctx.arc(nx*w,ny*h,region===3 ? 5 : 2,0,Math.PI*2); ctx.fill() }
        ctx.fillStyle = '#EAEAE6'; ctx.globalAlpha = topo * .8
        for (let i=0;i<40;i++) { const l=links[(i*7)%links.length], t=(elapsed*(.12+(i%4)*.02)+i*.17)%1; ctx.fillRect(mix(l[0],l[2],t)*w,mix(l[1],l[3],t)*h,2,2) }
        ctx.strokeStyle = `rgba(183,205,176,${topo * (1-(elapsed%6)/6) * .3})`; ctx.beginPath(); ctx.arc(.5*w,.48*h,(elapsed%6)*24,0,Math.PI*2); ctx.stroke(); ctx.globalAlpha=1
      }
      if (moving && visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(resize); observer.observe(surface)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(frame); frame = 0 } }); io.observe(section)
    window.addEventListener('pointermove', move); window.addEventListener('pointerleave', leave); window.addEventListener('click', click)
    window.addEventListener('portfolio:particle-disturbance', disturb)
    window.addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', wake); media.addEventListener('change', updateMotion)
    resize(); scroll(); updateMotion(); prepareGlyph()
    return () => { stopped = true; cancelAnimationFrame(frame); observer.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerleave', leave); window.removeEventListener('click', click); window.removeEventListener('portfolio:particle-disturbance', disturb); window.removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); media.removeEventListener('change', updateMotion) }
  }, [])
  return <div ref={scene} className="world-canvas" aria-hidden="true"><canvas ref={canvas} /></div>
}

