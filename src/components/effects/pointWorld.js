import { tubePosition } from './journeyShapes'
import { createPointSurface } from './pointSurface'

export const clamp = x => Math.max(0, Math.min(1, x))
export function ease(x) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}
export function createPointWorld(host, track, points) {
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const reduced = () => media.matches
  let width, height, frame = 0, visible = false, elapsed = 0, previous = 0, disposed = false
  let anchors = [], step = 1, warpStart = -Infinity, pointerX = -10000, pointerY = -10000, pulse = 0
  const tube = [0, 0, 0]
  const offsets = new Float32Array(points.length * 4)
  let driftX = 0, driftY = 0, settleUntil = 0
  const surface = createPointSurface(host, points, wake)
  function wake() {
    if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw)
  }
  function measure() {
    const box = host.getBoundingClientRect()
    width = box.width
    height = box.height
    const panels = [...track.querySelectorAll('.opening-panel')]
    step = panels[0]?.offsetHeight || innerHeight
    anchors = panels.map(panel => Math.round(panel.getBoundingClientRect().top + scrollY))
    if (host.firstChild.width !== Math.round(width * Math.min(devicePixelRatio || 1, 1.5)) || host.firstChild.height !== Math.round(height * Math.min(devicePixelRatio || 1, 1.5))) surface.resize(width, height)
    wake()
  }
  function draw(now) {
    frame = 0
    if (!visible || document.hidden) return
    const dt = Math.min((now - (previous || now)) / 1000, .05)
    previous = now
    const still = reduced()
    if (!still) elapsed += dt
    pulse *= Math.exp(-dt * 5)
    const t = still ? 0 : elapsed
    const index = Math.max(0, anchors.findLastIndex(y => y <= scrollY + .5))
    const next = anchors[index + 1]
    const scroll = scrollY === anchors[index] ? index : index + (next === undefined ? 0 : clamp(1 - (next - scrollY) / step))
    const galleryHold = index === 6 && next !== undefined && next - scrollY >= step
    const gap = galleryHold ? 0 : Math.min(Math.abs(scrollY - (anchors[index] ?? 0)), Math.abs((next ?? Infinity) - scrollY)) / step
    const quiet = anchors.length ? 1 - .95 * ease((gap - .52) / .42) : .13
    const phase = clamp((now - warpStart) / 720)
    const warp = still ? 0 : ease(phase / .23) * (1 - ease((phase - .48) / .52))
    const p = still ? Math.round(scroll) : scroll
    const entry = still || scroll > .05 ? 1 : ease(elapsed / .85)
    const swell = ease(p)
    const turn = (1 - ease(p - 2)) * (Math.sin(t * .18) * .055 + ease(p - 1) * (.33 + Math.sin(t * .12) * .17))
    const cs = Math.cos(turn), sn = Math.sin(turn)
    const scale = Math.min(width * .31, height * .31)
    const springDt = Math.min(.033, dt)
    const drag = Math.exp(-springDt * 10)
    driftX *= drag; driftY *= drag
    const scene = Math.floor(p), fraction = p - scene
    const tunnelWeight = Math.max(0, 1 - Math.abs(p - 6))
    const ambientTravel = still ? 0 : scrollY / step * .065
    const fly = ambientTravel + ease((p - 5.48) / 1.5) * .82 + phase * warp * .48
    const data = surface.data
    const gpuTunnel = host.dataset.renderer === 'webgl2' && scene >= 5 && scene <= 6 &&
      !warp && pointerX < -9999 && now >= settleUntil
    if (!gpuTunnel) for (let i = 0; i < points.length; i++) {
      const q = points[i]
      let x = q.x, y = q.y, z = q.z, alpha = .56 + .44 * q.seed
      if (p <= 2 && !q.wall) {
        const morph = ease((p - 1 - q.seed * .16) / .84)
        const loose = Math.sin(Math.PI * morph)
        x *= 1 + swell * .38; y *= 1 + swell * .38
        if (q.letter) {
          const gather = ease((p - .18 - q.seed * .12) / .67)
          x += (q.letter[0] - x) * gather
          y += (q.letter[1] - y) * gather
          y *= 1 - .94 * Math.sin(Math.PI * gather)
        }
        x += (q.target[0] - x) * morph
        y += (q.target[1] - y) * morph
        z += (q.target[2] - z) * morph
        // Curl of a sinusoidal vector potential, sampled at each seed position.
        x += loose * (Math.cos(q.y * 7 + p) - Math.sin(q.z * 5 - p)) * .52
        y += loose * (Math.cos(q.z * 5 - p) - Math.sin(q.x * 6 + p)) * .52
        z += loose * (Math.cos(q.x * 6 + p) - Math.sin(q.y * 7 + p)) * 1.15
        alpha = (1 - .85 * swell * (1 - morph)) * (.56 + .44 * q.seed)
        if (q.letter) alpha += .32 * swell * (1 - morph)
      }
      let aspect = 1, angle = 0, tint = q.tint
      if (p > 2 && !q.wall) {
        const from = scene === 2 ? q.target : q.shapes[scene - 3]
        const to = q.shapes[Math.min(8, scene - 2)]
        const delay = scene === 4 ? .13 * (to[0] + 1.5) / 3 + .32 * (to[1] + .35) : .16 * q.seed
        const blend = ease((fraction - delay) / Math.max(.1, 1 - delay))
        const scatter = 4 * blend * (1 - blend)
        x = from[0] + (to[0] - from[0]) * blend
        y = from[1] + (to[1] - from[1]) * blend
        z = from[2] + (to[2] - from[2]) * blend
        // Neighbours share the same vortices; the depth component rotates out of plane.
        const flow = .9 * q.target[0] + .6 * q.target[1] + p
        x += scatter * .28 * Math.sin(flow * 3 + q.z)
        y += scatter * .31 * Math.cos(flow * 2 - q.x)
        z += scatter * .89 * Math.sin(flow * 2 + q.y)
        const terrain = scene === 4 ? 1 - blend : scene === 3 ? blend : 0
        if (terrain) {
          const ridge = Math.sin(3.7 * x - 1.7 * z - t * .76)
          y -= terrain * (.32 * ridge + .13 * Math.sin(7 * z + x + t * .5))
        }
        const stack = scene === 7 ? 1 - blend : scene === 6 ? blend : 0
        if (scene === 6 && stack) y -= (i % 4 - 1.5) * .44 * stack * (1 - ease((fraction - .65) / .35))
        const paths = scene === 8 ? 1 - blend : scene === 7 ? blend : 0
        if (paths) {
          const backup = still ? 1 : ease((Math.sin(t * .9) + .45) / .9)
          const active = i % 2 ? backup : 1 - backup
          const stream = (q.along - t * .26 + 1000) % .24
          alpha *= 1 - paths * (1 - active * (.42 + .58 * (stream < .09 ? 1 : 0)) - .16)
          tint += paths * (active - tint)
        }
        tint -= (scene === 9 ? 1 - blend : scene === 8 ? blend : 0) * (1 + tint)
      }
      if (q.wall || tunnelWeight || warp || !anchors.length) {
        tubePosition(q.angle, q.along, q.seed, fly, tube)
        const weight = q.wall || !anchors.length ? 1 : Math.max(ease(tunnelWeight), warp)
        x += (tube[0] - x) * weight
        y += (tube[1] - y) * weight
        z += (tube[2] - z) * weight
        aspect += weight * Math.max(0, z + .8) * 1.45
        angle = Math.atan2(y, x)
      }
      if (q.wall) {
        alpha = .22 + .14 * q.seed + .30 * Math.max(warp, tunnelWeight)
      } else {
        const rx = x * cs + z * sn
        z = z * cs - x * sn - (1 - entry) * (6 + q.seed * 5)
        x = rx
      }
      const depth = 4 / Math.max(1, 4 - z)
      const zoom = depth * scale * (1 + Math.sin(t * .65) * .012)
      let sx = width / 2 + x * zoom, sy = height / 2 + y * zoom
      const dx = sx - pointerX, dy = sy - pointerY
      // A damped displacement field carries a little of the pointer's momentum.
      // Front particles displace farther and settle after the pointer has left.
      const k = i * 4
      if (!still) {
        const radius = Math.min(135, width * .23) * Math.sqrt(depth)
        const distance2 = dx * dx + dy * dy
        let forceX = 0, forceY = 0
        if (distance2 < radius * radius) {
          const d = Math.sqrt(distance2) + 1
          const weight = (1 - d / radius) ** 2 * Math.min(depth, 2)
          const push = (22 + pulse * 42) / d
          forceX = weight * (dx * push + driftX * .3 - dy * .065)
          forceY = weight * (dy * push + driftY * .3 + dx * .065)
        }
        offsets[k + 2] = (offsets[k + 2] + (forceX - offsets[k]) * 155 * springDt) * drag
        offsets[k + 3] = (offsets[k + 3] + (forceY - offsets[k + 1]) * 155 * springDt) * drag
        offsets[k] += offsets[k + 2] * springDt
        offsets[k + 1] += offsets[k + 3] * springDt
        sx += offsets[k]; sy += offsets[k + 1]
      }
      const j = i * 7
      data[j] = sx; data[j + 1] = sy
      data[j + 2] = Math.max(1, (1.45 + q.seed * 1.25) * depth * (width < 650 ? .76 : 1))
      data[j + 3] = clamp(alpha * Math.min(1.2, depth) * Math.max(quiet, warp))
      data[j + 4] = tint
      data[j + 5] = aspect
      data[j + 6] = angle
    }
    host.style.setProperty('--mouth', String(tunnelWeight * (.13 + .025 * Math.sin(t * .8))))
    const restingTunnel = tunnelWeight === 1 && phase === 1 && !still
    host.classList.toggle('resting-tunnel', restingTunnel)
    surface.draw(gpuTunnel ? [p, fly, scale * (1 + Math.sin(t * .65) * .012), quiet] : null)
    if (!still && (!restingTunnel || now < settleUntil)) wake()
  }
  const resize = new ResizeObserver(measure)
  resize.observe(host); resize.observe(track)
  const routes = new MutationObserver(measure)
  routes.observe(track, { childList: true, subtree: true })
  const warp = () => { warpStart = performance.now(); wake() }
  window.addEventListener('portfolio:route-warp', warp)
  const observe = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; previous = 0; wake() })
  observe.observe(host)
  function move(e) {
    if (e.pointerType === 'touch' || reduced()) return
    const box = host.getBoundingClientRect()
    if (pointerX > -9999) {
      driftX = Math.max(-80, Math.min(80, e.clientX - box.left - pointerX))
      driftY = Math.max(-80, Math.min(80, e.clientY - box.top - pointerY))
    }
    pointerX = e.clientX - box.left; pointerY = e.clientY - box.top
    settleUntil = performance.now() + 1200; wake()
  }
  function leave() { pointerX = pointerY = -10000; settleUntil = performance.now() + 1200; wake() }
  function click(e) { if (!e.target.closest('a,button')) { move(e); pulse = 1 } }
  function visibility() {
    cancelAnimationFrame(frame); frame = 0; previous = 0; wake()
  }
  window.addEventListener('scroll', wake, { passive: true })
  track.addEventListener('pointermove', move); track.addEventListener('pointerleave', leave)
  track.addEventListener('click', click)
  media.addEventListener('change', wake); document.addEventListener('visibilitychange', visibility)
  measure()
  return () => {
    disposed = true; cancelAnimationFrame(frame); resize.disconnect(); observe.disconnect(); routes.disconnect()
    window.removeEventListener('portfolio:route-warp', warp)
    window.removeEventListener('scroll', wake); track.removeEventListener('pointermove', move)
    track.removeEventListener('click', click); track.removeEventListener('pointerleave', leave)
    media.removeEventListener('change', wake); document.removeEventListener('visibilitychange', visibility)
    surface.dispose()
  }
}
