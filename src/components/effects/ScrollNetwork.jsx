import { useEffect, useRef, useState } from 'react'

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const COUNT = 9500
const links = [[.2,.3,.5,.48],[.8,.3,.5,.48],[.2,.7,.5,.48],[.8,.7,.5,.48],[.5,.48,.5,.18],[.5,.48,.5,.82],[.2,.3,.2,.7],[.8,.3,.8,.7]]

export default function ScrollNetwork() {
  const canvas = useRef(null)
  const scene = useRef(null)
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const surface = canvas.current, section = scene.current
    const ctx = surface.getContext('2d', { alpha: false })
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const glyph = document.createElement('canvas'); glyph.width = 900; glyph.height = 380
    const g = glyph.getContext('2d', { willReadFrequently: true })
    g.fillStyle = '#fff'; g.font = '900 310px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RG', 450, 190)
    const data = g.getImageData(0, 0, 900, 380).data, samples = []
    for (let y = 20; y < 360; y += 3) for (let x = 30; x < 870; x += 3) if (data[(y * 900 + x) * 4 + 3] > 120) samples.push([x / 900, y / 380])
    const rand = n => { const v = Math.sin(n * 127.1 + 91.7) * 43758.5453; return v - Math.floor(v) }
    const pts = Array.from({ length: COUNT }, (_, i) => {
      const [gx, gy] = samples[Math.floor(rand(i + 1) * samples.length)]
      const edge = i % links.length, l = links[edge], t = rand(i * 4 + 3)
      return { gx: gx + (rand(i * 3) - .5) * .004, gy: gy + (rand(i * 5) - .5) * .008, fx: rand(i * 7 + 9), fy: rand(i * 11 + 5), nx: mix(l[0], l[2], t) + (rand(i * 13) - .5) * .055, ny: mix(l[1], l[3], t) + (rand(i * 17) - .5) * .055, phase: rand(i * 19), lane: edge % 3 }
    })
    let w = 1, h = 1, dpr = 1, frame = 0, last = 0, elapsed = 0, progress = 0, visible = true, stopped = false, impulse = 0
    const pointer = { x: -1000, y: -1000 }
    const resize = () => { const box = surface.getBoundingClientRect(); w = box.width; h = box.height; dpr = Math.min(devicePixelRatio || 1, 1.5); surface.width = Math.round(w * dpr); surface.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); wake() }
    const scroll = () => { const box = section.getBoundingClientRect(); progress = clamp(-box.top / Math.max(1, section.offsetHeight - innerHeight)); wake() }
    const move = e => { const box = surface.getBoundingClientRect(); pointer.x = e.clientX - box.left; pointer.y = e.clientY - box.top; wake() }
    const leave = () => { pointer.x = pointer.y = -1000 }
    const click = () => { impulse = 1; wake() }
    const updateMotion = () => { setReduced(media.matches); wake() }
    function wake() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw) }
    function draw(now) {
      frame = 0
      const moving = !media.matches && !stopped
      if (moving) elapsed += Math.min((now - (last || now)) / 1000, .04)
      last = now; impulse *= moving ? .94 : 0
      ctx.fillStyle = '#08090a'; ctx.fillRect(0, 0, w, h)
      const p = media.matches ? 0 : progress
      const scatter = smooth(.1, .36, p) * (1 - smooth(.48, .7, p))
      const topo = smooth(.48, .75, p) * (1 - smooth(.78, .98, p))
      const landscape = smooth(.76, 1, p)
      const blend = clamp(scatter + topo + landscape)
      const scale = Math.min(w * .62, h * .88)
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i], theta = q.fx * Math.PI * 12
        const sx = .5 + (q.fx - .5) * 1.55, sy = .5 + (q.fy - .5) * 1.8
        const waveX = q.fx, waveY = .52 + .19 * Math.sin(q.fx * 13 + q.lane * .8 + elapsed * .45) + (q.fy - .5) * .32
        const tx = mix(mix(sx, q.nx, topo / Math.max(.001, scatter + topo)), waveX, landscape)
        const ty = mix(mix(sy, q.ny, topo / Math.max(.001, scatter + topo)), waveY, landscape)
        let x = mix(.5 + (q.gx - .5) * scale / w, tx, blend) * w
        let y = mix(.5 + (q.gy - .5) * scale * .85 / h, ty, blend) * h
        x += Math.sin(theta + elapsed * 2) * impulse * 35 * q.phase
        y += Math.cos(theta + elapsed * 2) * impulse * 35 * q.phase
        const dx = x - pointer.x, dy = y - pointer.y, distance = Math.hypot(dx, dy)
        if (moving && distance < 100) { const force = (1 - distance / 100) ** 2 * 22; x += dx / (distance || 1) * force; y += dy / (distance || 1) * force }
        const shimmer = moving ? .72 + .28 * Math.sin(elapsed * 2 + q.phase * 14) : 1
        ctx.fillStyle = q.lane === 2 && blend > .3 ? `rgba(183,205,176,${.5 * shimmer})` : `rgba(234,234,230,${(.48 + .4 * q.phase) * shimmer})`
        const radius = w < 600 ? 1 : 1.25
        ctx.fillRect(x, y, radius, radius)
      }
      if (topo > .1) { ctx.strokeStyle = `rgba(183,205,176,${topo * .24})`; ctx.lineWidth = 1; for (const l of links) { ctx.beginPath(); ctx.moveTo(l[0] * w, l[1] * h); ctx.lineTo(l[2] * w, l[3] * h); ctx.stroke() } }
      if (moving && visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(resize); observer.observe(surface)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(frame); frame = 0 } }); io.observe(section)
    surface.addEventListener('pointermove', move); surface.addEventListener('pointerleave', leave); surface.addEventListener('click', click)
    window.addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', wake); media.addEventListener('change', updateMotion)
    resize(); scroll(); updateMotion()
    return () => { stopped = true; cancelAnimationFrame(frame); observer.disconnect(); io.disconnect(); surface.removeEventListener('pointermove', move); surface.removeEventListener('pointerleave', leave); surface.removeEventListener('click', click); window.removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); media.removeEventListener('change', updateMotion) }
  }, [])
  return <section ref={scene} className="scroll-network" aria-label="Living network artwork">
    <div className="scroll-network-sticky"><canvas ref={canvas} aria-hidden="true" />
      <div className="scroll-network-intro"><h1 id="portfolio-name">Rajavarman G.R.</h1><p>Cybersecurity engineering · Chennai, India</p><div><a href="/about">About</a><a href="/research">Research</a><a href="/resume.pdf">Résumé</a></div></div>
      <p className="scroll-network-claim">I investigate networks.<br />I engineer for resilience.</p>
      <a className="scroll-network-next" href="#work">Selected work ↓</a>
      <p className="scroll-network-description">{reduced ? 'Static RG particle artwork' : 'Scroll to reconstruct the network'}</p>
    </div>
  </section>
}

