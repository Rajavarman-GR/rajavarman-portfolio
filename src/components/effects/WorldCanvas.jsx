import { useEffect, useRef } from 'react'
import { projectTunnel } from './tunnel'

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const COUNT = 8000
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
      try { await document.fonts.load('700 310px "IBM Plex Sans Condensed"'); await document.fonts.ready } catch { /* The canvas still has a local sans-serif fallback. */ }
      if (stopped) return
      const glyph = document.createElement('canvas'); glyph.width = 900; glyph.height = 380
      const g = glyph.getContext('2d', { willReadFrequently: true })
      g.fillStyle = '#fff'; g.font = '700 310px "IBM Plex Sans Condensed", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GR', 450, 190)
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
    const particleSize = new Float32Array(COUNT)
    const baseParticles = new Uint16Array(COUNT)
    const accentParticles = new Uint16Array(COUNT)
    let w = 1, h = 1, dpr = 1, frame = 0, last = 0, elapsed = 0, progress = 0, targetProgress = 0, visible = true, stopped = false, impulse = 0, projectFocus = 0, targetFocus = 0
    let onHome = false
    let velocity = 0
    let anchors = [[0, 0], [1, 1]], otY = Infinity
    const pointer = { x: -1000, y: -1000 }
    const resize = () => { const box = surface.getBoundingClientRect(); w = box.width; h = box.height; dpr = Math.min(devicePixelRatio || 1, 1.5); surface.width = Math.round(w * dpr); surface.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); measure() }
    const measure = () => {
      const nextHome = Boolean(document.getElementById('skills'))
      const changedPage = nextHome !== onHome
      onHome = nextHome
      const offset = id => {
        const section = document.getElementById(id)
        return section ? section.getBoundingClientRect().top + scrollY : Infinity
      }
      otY = offset('ot')
      anchors = [[0, 0], ...Object.entries({ skills: .08, about: .16, it: .37, work: .62, ot: .79, research: .94, contact: 1 })
        .map(([id, phase]) => [offset(id), phase]).filter(([y]) => Number.isFinite(y))]
      scroll()
      if (changedPage) progress = targetProgress
    }
    const scroll = () => {
      let segment = 0
      while (segment < anchors.length - 2 && scrollY > anchors[segment + 1][0]) segment++
      targetProgress = onHome && anchors.length > 1 ? mix(anchors[segment][1], anchors[segment + 1][1], clamp((scrollY - anchors[segment][0]) / Math.max(1, anchors[segment + 1][0] - anchors[segment][0]))) : .78
      targetFocus = onHome && scrollY > otY - innerHeight * .4 ? 1 : 0
      wake()
    }
    const move = e => { pointer.x = e.clientX; pointer.y = e.clientY; wake() }
    const leave = () => { pointer.x = pointer.y = -1000 }
    const click = e => { if (e.target.closest('a, button, input, select, textarea, dialog, summary')) return; impulse = 1; wake() }
    const disturb = event => {
      const { x, y } = event.detail || {}
      if (Number.isFinite(x) && Number.isFinite(y)) {
        pointer.x = x
        pointer.y = y
      }
      impulse = .65
      wake()
    }
    const updateMotion = () => wake()
    function wake() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw) }
    function draw(now) {
      frame = 0
      const moving = !media.matches && !stopped
      if (moving) elapsed += Math.min((now - (last || now)) / 1000, .04)
      const dt = Math.min((now - (last || now)) / 1000, .05); last = now; impulse *= moving ? Math.exp(-dt * 3.7) : 0
      progress += (targetProgress - progress) * (moving ? 1 - Math.exp(-dt * 8) : 1); ctx.clearRect(0, 0, w, h)
      projectFocus += (targetFocus - projectFocus) * (moving ? 1 - Math.exp(-dt * 5) : 1)
      velocity = mix(velocity, Math.min(1, Math.abs(targetProgress - progress) * 14), 1 - Math.exp(-dt * 7))
      const p = media.matches && onHome ? 0 : progress
      const scatter = smooth(.08, .25, p) * (1 - smooth(.35, .52, p))
      const topo = smooth(.25, .42, p) * (1 - smooth(.53, .7, p)) + smooth(.74, .86, p) * (1 - smooth(.94, 1, p))
      const landscape = smooth(.4, .56, p) * (1 - smooth(.71, .83, p))
      const blend = clamp(scatter + topo + landscape)
      const scale = w < 760 ? Math.min(w * 1.35, h * .95) : Math.min(w * .68, h * 1.12)
      const count = w < 760 || (navigator.hardwareConcurrency || 8) <= 4 ? Math.min(2500, pts.length) : pts.length
      const tunnel = moving && onHome ? smooth(.13, .32, p) * (1 - smooth(.76, .98, p)) : 0
      const reassemble = onHome ? smooth(.91, 1, p) : 0
      const skillsFade = smooth(.035, .075, progress) * (1 - smooth(.16, .3, progress))
      const ambient = (1 - .97 * skillsFade) * mix(1, .18, smooth(.62, .8, p)) * mix(1, .6, smooth(.92, 1, p))
      let baseCount = 0, accentCount = 0
      for (let i = 0; i < count; i++) {
        const q = pts[i], theta = q.fx * Math.PI * 12
        const stagger = smooth(.02 + q.phase * .1, .22 + q.phase * .1, p)
        const sx = .5 + (q.fx - .5) * 1.55 + Math.sin(q.fy * 19 + elapsed * .24) * .017, sy = .5 + (q.fy - .5) * 1.8 + Math.cos(q.fx * 17 + elapsed * .2) * .017
        const depth = .45 + q.lane * .28
        const waveX = q.fx, waveY = .53 + depth * .17 * Math.sin(q.fx * (10 + q.lane * 2) + elapsed * (.2 + q.lane * .1)) + (q.fy - .5) * (.12 + q.lane * .11)
        const workMix = smooth(.49, .66, p)
        const streamY = .18 + (i % 36) / 36 * .65 + Math.sin(q.fx * 8 + elapsed * .7 + q.phase * 5) * .007
        const tx = mix(mix(mix(sx, q.nx, topo / Math.max(.001, scatter + topo)), waveX, landscape), mix(.58 + q.fx * .48, .55 + (q.nx - .5) * .65, projectFocus), workMix)
        const ty = mix(mix(mix(sy, q.ny, topo / Math.max(.001, scatter + topo)), waveY, landscape), mix(streamY, q.ny, projectFocus), workMix)
        let x = mix(.52 + (q.gx - .5) * scale / w, tx, Math.max(stagger * scatter, topo, landscape, workMix)) * w
        let y = mix(.5 + (q.gy - .5) * scale * .85 / h, ty, Math.max(stagger * scatter, topo, landscape, workMix)) * h
        const portal = projectTunnel(q, p, elapsed, w, h)
        x = mix(mix(x, portal.x, tunnel), w * .52 + (q.gx - .5) * scale, reassemble)
        y = mix(mix(y, portal.y, tunnel), h * .5 + (q.gy - .5) * scale * .85, reassemble)
        x += Math.sin(theta + elapsed * 2) * impulse * 35 * q.phase
        y += Math.cos(theta + elapsed * 2) * impulse * 35 * q.phase
        const dx = x - pointer.x, dy = y - pointer.y, distance = Math.hypot(dx, dy)
        if (moving && distance < 100) { const force = (1 - distance / 100) ** 2 * 22; x += dx / (distance || 1) * force; y += dy / (distance || 1) * force }
        const shimmer = moving ? .72 + .28 * Math.sin(elapsed * 2 + q.phase * 14) : 1
        particleX[i] = x
        particleY[i] = y
        particleAlpha[i] = (q.lane === 2 && blend > .3 ? .54 : .65 + .35 * q.phase) * shimmer * ambient * (1 - .45 * tunnel)
        particleSize[i] = (w < 760 ? .9 : 1.2) * mix(1, .55 + q.lane * .32, landscape)
        if (q.lane === 2 && blend > .3) accentParticles[accentCount++] = i
        else baseParticles[baseCount++] = i
      }
      ctx.fillStyle = '#EAEAE6'
      for (let i = 0; i < baseCount; i++) {
        const index = baseParticles[i]
        ctx.globalAlpha = particleAlpha[index]
        ctx.fillRect(particleX[index], particleY[index], particleSize[index] * (1 + 6 * tunnel * velocity), particleSize[index])
      }
      ctx.fillStyle = '#B7CDB0'
      for (let i = 0; i < accentCount; i++) {
        const index = accentParticles[i]
        ctx.globalAlpha = particleAlpha[index]
        const radius = particleSize[index]
        ctx.fillRect(particleX[index], particleY[index], radius * (1 + 6 * tunnel * velocity), radius)
      }
      ctx.globalAlpha = 1
      if (tunnel > .02) {
        for (let ring = 0; ring < 8; ring++) {
          const depth = .26 + ((ring / 8 - p * 2.4 + 3) % 1) * 2.5
          const radius = Math.min(w, h) * .25 / depth
          ctx.strokeStyle = 'rgba(183,205,176,' + tunnel * .065 + ')'
          ctx.beginPath()
          ctx.arc(w * .52 + Math.sin(elapsed * .21) * w * .025, h * .47 + Math.cos(elapsed * .17) * h * .022, radius, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
      if (topo > .1 && !media.matches && tunnel < .7) {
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
    const routeObserver = new MutationObserver(measure)
    const main = document.getElementById('main')
    if (main) { routeObserver.observe(main, { childList: true, subtree: true }); observer.observe(main) }
    resize(); measure(); updateMotion(); prepareGlyph()
    document.fonts.ready.then(() => { if (!stopped) measure() })
    return () => { stopped = true; routeObserver.disconnect(); cancelAnimationFrame(frame); observer.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerleave', leave); window.removeEventListener('click', click); window.removeEventListener('portfolio:particle-disturbance', disturb); window.removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); media.removeEventListener('change', updateMotion) }
  }, [])
  return <div ref={scene} className="world-canvas" aria-hidden="true"><canvas ref={canvas} /></div>
}

