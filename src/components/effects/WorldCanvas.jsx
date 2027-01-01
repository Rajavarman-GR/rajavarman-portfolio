import { drawSecurityArt } from './securityArt'
import { useEffect, useRef } from 'react'
import { projectTunnel } from './tunnel'

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
const COUNT = 6500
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
    let openingTrack = null, openingVisible = false
    let onHome = false
    let velocity = 0
    let warpStarted = -Infinity
    const startWarp = () => { warpStarted = performance.now(); wake() }
    let previousOpacity = -1
    let intro = !media.matches && scrollY === 0 && !sessionStorage.getItem("portfolio-particles-arrived") ? 0 : 1
    const skipIntro = () => { intro = 1; sessionStorage.setItem("portfolio-particles-arrived", "1") }
    let anchors = [[0, 0], [1, 1]], otY = Infinity
    const streakSeeds = Array.from({ length: 96 }, (_, i) => ({ fx: rand(i * 3), fy: rand(i * 7), phase: rand(i * 11) }))
    const projection = { x: 0, y: 0 }
    const pointer = { x: -1000, y: -1000 }
    let rippleX = 0, rippleY = 0, rippleAge = 1
    const ripple = (x, y) => { rippleX = x; rippleY = y; rippleAge = 0 }
    const resize = () => { const box = surface.getBoundingClientRect(); w = box.width; h = box.height; dpr = Math.min(devicePixelRatio || 1, 1.25); surface.width = Math.round(w * dpr); surface.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); measure(true) }
    const measure = (reset = false) => {
      const nextHome = Boolean(document.getElementById('skills'))
      const changedPage = nextHome !== onHome
      onHome = nextHome
      const offset = id => {
        const section = document.getElementById(id)
        return section ? section.getBoundingClientRect().top + scrollY : Infinity
      }
      openingTrack = document.querySelector('.opening-journey')
      otY = offset('ot')
      anchors = [[0, 0], ...Object.entries({ descent: .08, skills: .24, about: .29, it: .37, work: .62, ot: .76, research: .87, experience: .93, contact: 1 })
        .map(([id, phase]) => [offset(id), phase]).filter(([y]) => Number.isFinite(y))]
      scroll()
      if (changedPage || reset) {
        progress = targetProgress
        projectFocus = targetFocus
        velocity = 0
      }
    }
    const scroll = () => {
      if (scrollY > 10 && intro < 1) skipIntro()
      openingVisible = Boolean(openingTrack && openingTrack.getBoundingClientRect().bottom > 0)
      surface.hidden = openingVisible
      surface.style.visibility = openingVisible ? 'hidden' : 'visible'
      let segment = 0
      while (segment < anchors.length - 2 && scrollY > anchors[segment + 1][0]) segment++
      targetProgress = onHome && anchors.length > 1 ? mix(anchors[segment][1], anchors[segment + 1][1], clamp((scrollY - anchors[segment][0]) / Math.max(1, anchors[segment + 1][0] - anchors[segment][0]))) : .22 + .48 * clamp(scrollY / Math.max(innerHeight, document.documentElement.scrollHeight - innerHeight))
      targetFocus = onHome && scrollY > otY - innerHeight * .4 ? 1 : 0
      wake()
    }
    const move = e => { if (e.pointerType === 'touch' || media.matches) return; pointer.x = e.clientX; pointer.y = e.clientY; wake() }
    const leave = () => { pointer.x = pointer.y = -1000 }
    const click = e => { skipIntro(); if (e.target.closest('a, button, input, select, textarea, dialog, summary')) return; ripple(e.clientX, e.clientY); wake() }
    const disturb = event => {
      const { x, y } = event.detail || {}
      if (Number.isFinite(x) && Number.isFinite(y)) {
        pointer.x = x
        pointer.y = y
      }
      impulse = .65
      wake()
    }
    const updateMotion = () => {
      pointer.x = pointer.y = -1000
      wake()
    }
    function wake() { if (!frame && !openingVisible && visible && !document.hidden) frame = requestAnimationFrame(draw) }
    function draw(now) {
      frame = 0
      if (openingVisible) return
      if (intro < 1 && onHome && pts.length) { intro = Math.min(1, intro + (last ? (now - last) / 690 : 0)); if (intro === 1) skipIntro() }
      const moving = !media.matches && !stopped
      if (moving) elapsed += Math.min((now - (last || now)) / 1000, .04)
      const dt = Math.min((now - (last || now)) / 1000, .05); last = now; impulse *= moving ? Math.exp(-dt * 3.7) : 0
      progress += (targetProgress - progress) * (moving ? 1 - Math.exp(-dt * 15) : 1); ctx.clearRect(0, 0, w, h)
      projectFocus += (targetFocus - projectFocus) * (moving ? 1 - Math.exp(-dt * 5) : 1)
      velocity = mix(velocity, Math.min(1, Math.abs(targetProgress - progress) * 14), 1 - Math.exp(-dt * 7))
      rippleAge = Math.min(1, rippleAge + dt * 1.8)
      const warpPhase = clamp((now - warpStarted) / 720)
      const warp = moving ? smooth(0, .18, warpPhase) * (1 - smooth(.18, 1, warpPhase)) : 0
      const opacity = onHome ? mix(.92, .66, smooth(.01, .055, progress)) : .66
      if (opacity !== previousOpacity) {
        surface.style.opacity = String(opacity)
        previousOpacity = opacity
      }
      const p = moving ? progress : .9
      const scatter = smooth(.08, .25, p) * (1 - smooth(.35, .52, p))
      const topo = smooth(.25, .42, p) * (1 - smooth(.53, .7, p)) + smooth(.74, .86, p) * (1 - smooth(.94, 1, p))
      const landscape = smooth(.4, .56, p) * (1 - smooth(.71, .83, p))
      const blend = clamp(scatter + topo + landscape)
      const scale = w < 760 ? Math.min(w * 1.35, h * .95) : Math.min(w * .68, h * 1.12)
      const mobile = w < 760 || (navigator.hardwareConcurrency || 8) <= 4
      const particleLimit = moving && velocity > .035 ? (mobile ? 1150 : 1650) : (mobile ? 1800 : 3200)
      const count = Math.min(particleLimit, pts.length)
      const travel = p + (targetProgress - p) * .55 + warp * .13
      const tunnel = moving ? (onHome ? .25 + .75 * smooth(.025, .085, travel) : 1) : 0
      const portalMix = tunnel * smooth(.005, .17, travel) * (1 - .82 * smooth(.87, 1, travel))
      const reassemble = moving && onHome ? smooth(.90, .995, p) : 0
      const skillsFade = smooth(.18, .24, progress) * (1 - smooth(.27, .35, progress))
      const ambient = (1 - .97 * skillsFade) * mix(1, .18, smooth(.62, .8, p)) * mix(1, 3.5, reassemble)
      const tunnelSize = Math.min(w, h)
      const tunnelX = w * (.52 + Math.sin(travel * 9) * .075)
      const tunnelY = h * (.47 + Math.cos(travel * 7) * .045)
      const workMix = smooth(.49, .66, p)
      let baseCount = 0, accentCount = 0
      for (let i = 0; i < count; i++) {
        const q = pts[i], theta = q.fx * Math.PI * 12
        const stagger = smooth(.02 + q.phase * .1, .22 + q.phase * .1, p)
        const sx = .5 + (q.fx - .5) * 1.55 + Math.sin(q.fy * 19 + elapsed * .24) * .017, sy = .5 + (q.fy - .5) * 1.8 + Math.cos(q.fx * 17 + elapsed * .2) * .017
        const depth = .45 + q.lane * .28
        const waveX = q.fx, waveY = .53 + depth * .17 * Math.sin(q.fx * (10 + q.lane * 2) + elapsed * (.2 + q.lane * .1)) + (q.fy - .5) * (.12 + q.lane * .11)
        const streamY = .18 + (i % 36) / 36 * .65 + Math.sin(q.fx * 8 + elapsed * .7 + q.phase * 5) * .007
        const tx = mix(mix(mix(sx, q.nx, topo / Math.max(.001, scatter + topo)), waveX, landscape), mix(.58 + q.fx * .48, .55 + (q.nx - .5) * .65, projectFocus), workMix)
        const ty = mix(mix(mix(sy, q.ny, topo / Math.max(.001, scatter + topo)), waveY, landscape), mix(streamY, q.ny, projectFocus), workMix)
        let x = mix(.52 + (q.gx - .5) * scale / w, tx, Math.max(stagger * scatter, topo, landscape, workMix)) * w
        let y = mix(.5 + (q.gy - .5) * scale * .85 / h, ty, Math.max(stagger * scatter, topo, landscape, workMix)) * h
        if (intro < 1 && moving && onHome && p < .02) {
          const arrival = smooth(0, 1, intro)
          const entry = projectTunnel(q, 0, w * .52, h * .47, tunnelSize, projection)
          x = mix(w * .52 + (entry.x - w * .52) * (.24 + intro), x, arrival)
          y = mix(h * .47 + (entry.y - h * .47) * (.24 + intro), y, arrival)
        }
        if (portalMix > .001) {
          const portal = projectTunnel(q, travel, tunnelX, tunnelY, tunnelSize, projection)
          x = mix(x, portal.x, portalMix)
          y = mix(y, portal.y, portalMix)
        }
        x = mix(x, w * (w < 760 ? .5 : .49) + (q.gx - .5) * scale * .63, reassemble)
        y = mix(y, h * (w < 760 ? .78 : .49) + (q.gy - .5) * scale * .64, reassemble)
        x += Math.sin(theta + elapsed * 2) * impulse * 35 * q.phase
        y += Math.cos(theta + elapsed * 2) * impulse * 35 * q.phase
        const dx = x - pointer.x, dy = y - pointer.y, distance = Math.hypot(dx, dy)
        if (moving && distance < 100) { const force = (1 - distance / 100) ** 2 * 22; x += dx / (distance || 1) * force; y += dy / (distance || 1) * force }
        if (moving && rippleAge < 1) {
          const rx = x - rippleX, ry = y - rippleY
          const distance = Math.hypot(rx, ry)
          const wave = Math.max(0, 1 - Math.abs(distance - rippleAge * 280) / 45) * (1 - rippleAge) * 28
          x += rx / Math.max(1, distance) * wave
          y += ry / Math.max(1, distance) * wave
        }
        const shimmer = moving ? .82 + .18 * Math.sin(elapsed * 1.4 + q.phase * 14) : 1
        particleX[i] = x
        particleY[i] = y
        const lit = moving && distance < 160 ? .28 * (1 - distance / 160) : 0
        particleAlpha[i] = (q.lane === 2 && blend > .3 ? .54 : .65 + .35 * q.phase) * shimmer * ambient * (1 + .32 * tunnel) + lit
        if (moving && onHome && intro < 1) particleAlpha[i] *= smooth(0, .28, intro)
        particleSize[i] = (w < 760 ? .9 : 1.2) * mix(1, .55 + q.lane * .32, landscape)
        if (q.lane === 2 && blend > .3) accentParticles[accentCount++] = i
        else baseParticles[baseCount++] = i
      }
      ctx.fillStyle = '#EAEAE6'
      for (let i = 0; i < baseCount; i++) {
        const index = baseParticles[i]
        ctx.globalAlpha = particleAlpha[index]
        ctx.fillRect(particleX[index], particleY[index], particleSize[index] * (1 + 6 * tunnel * Math.max(velocity, warp)), particleSize[index])
      }
      ctx.fillStyle = '#B7CDB0'
      for (let i = 0; i < accentCount; i++) {
        const index = accentParticles[i]
        ctx.globalAlpha = particleAlpha[index]
        const radius = particleSize[index]
        ctx.fillRect(particleX[index], particleY[index], radius * (1 + 6 * tunnel * Math.max(velocity, warp)), radius)
      }
      ctx.globalAlpha = 1
      if (tunnel > .02) {
        const streak = .028 + velocity * .23 + warp * .3
        ctx.beginPath()
        for (let i = 0; i < 10; i++) {
          const z = .27 + (((i / 10 - travel * 7) % 1 + 1) % 1) * 2.4
          const radius = tunnelSize * .37 / z
          ctx.moveTo(tunnelX + radius, tunnelY)
          ctx.arc(tunnelX, tunnelY, radius, 0, Math.PI * 2)
        }
        ctx.strokeStyle = '#739ca8'
        ctx.globalAlpha = tunnel * .66
        ctx.stroke()
        ctx.beginPath()
        for (const point of streakSeeds) {
          const ray = projectTunnel(point, travel, tunnelX, tunnelY, tunnelSize, projection)
          ctx.moveTo(ray.x, ray.y)
          ctx.lineTo(ray.x + (ray.x - tunnelX) * streak, ray.y + (ray.y - tunnelY) * streak)
        }
        ctx.strokeStyle = '#b7cdb0'
        ctx.globalAlpha = tunnel * .68
        ctx.stroke()
        ctx.globalAlpha = 1
      }
      if (!moving || (onHome && p > .09 && p < .94 && (p < .31 || p > .75))) {
        drawSecurityArt(ctx, w, h, p, moving ? elapsed : 0, pointer)
      }
      if (moving && visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(resize); observer.observe(surface)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(frame); frame = 0 } }); io.observe(section)
    window.addEventListener('pointermove', move); window.addEventListener('pointerleave', leave); window.addEventListener('click', click)
    window.addEventListener('portfolio:route-warp', startWarp)
    window.addEventListener('portfolio:particle-disturbance', disturb)
    window.addEventListener('keydown', skipIntro); window.addEventListener('scroll', scroll, { passive: true }); document.addEventListener('visibilitychange', wake); media.addEventListener('change', updateMotion)
    const routeObserver = new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes, ...record.removedNodes].some(node => node.nodeType === 1 && (node.matches('.route-surface, .opening-journey, .network-v2') || node.querySelector('.opening-journey'))))) measure(true)
    })
    const main = document.getElementById('main')
    if (main) { routeObserver.observe(main, { childList: true, subtree: true }); observer.observe(main) }
    resize(); measure(); updateMotion(); prepareGlyph()
    document.fonts.ready.then(() => { if (!stopped) measure() })
    return () => { stopped = true; routeObserver.disconnect(); window.removeEventListener('portfolio:route-warp', startWarp); cancelAnimationFrame(frame); observer.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('pointerleave', leave); window.removeEventListener('click', click); window.removeEventListener('portfolio:particle-disturbance', disturb); window.removeEventListener('keydown', skipIntro); window.removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', wake); media.removeEventListener('change', updateMotion) }
  }, [])
  return <div ref={scene} className="world-canvas" aria-hidden="true"><canvas ref={canvas} /></div>
}

