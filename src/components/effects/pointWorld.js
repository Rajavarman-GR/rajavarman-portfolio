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
  let top = 0, step = 1, pointerX = -10000, pointerY = -10000, pulse = 0
  const offsets = new Float32Array(points.length * 4)
  let driftX = 0, driftY = 0
  const surface = createPointSurface(host, points.length, wake)
  function wake() {
    if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw)
  }
  function measure() {
    const box = host.getBoundingClientRect()
    width = box.width
    height = box.height
    top = track.getBoundingClientRect().top + scrollY
    step = track.querySelector('section').getBoundingClientRect().height
    surface.resize(width, height)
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
    const scroll = Math.min(2, Math.max(0, (scrollY - top) / step))
    const p = still ? Math.round(scroll) : scroll
    const entry = still || scroll > .05 ? 1 : ease(elapsed / .85)
    const swell = ease(p)
    const turn = Math.sin(t * .18) * .055 + ease(p - 1) * (.33 + Math.sin(t * .12) * .17)
    const cs = Math.cos(turn), sn = Math.sin(turn)
    const scale = Math.min(width * .31, height * .31)
    const springDt = Math.min(.033, dt)
    const drag = Math.exp(-springDt * 10)
    driftX *= drag; driftY *= drag
    const data = surface.data
    for (let i = 0; i < points.length; i++) {
      const q = points[i]
      const morph = ease((p - 1 - q.seed * .16) / .84)
      const loose = Math.sin(Math.PI * morph)
      let x = q.x * (1 + swell * .38), y = q.y * (1 + swell * .38), z = q.z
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
      let alpha = (1 - .85 * swell * (1 - morph)) * (.56 + .44 * q.seed)
      if (q.letter) alpha += .32 * swell * (1 - morph)
      if (q.wall) {
        x = q.x; y = q.y; z = q.z
        alpha = .12 + .09 * q.seed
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
      const j = i * 6
      data[j] = sx; data[j + 1] = sy
      data[j + 2] = Math.max(1, (1.45 + q.seed * 1.25) * depth * (width < 650 ? .76 : 1))
      data[j + 3] = clamp(alpha * Math.min(1.2, depth))
      data[j + 4] = q.tint
      data[j + 5] = q.wall ? 1 + depth * .8 : 1
    }
    surface.draw()
    if (!still) wake()
  }
  const resize = new ResizeObserver(measure)
  resize.observe(host); resize.observe(track)
  const observe = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; previous = 0; wake() })
  observe.observe(track)
  function move(e) {
    if (e.pointerType === 'touch' || reduced()) return
    const box = host.getBoundingClientRect()
    if (pointerX > -9999) {
      driftX = Math.max(-80, Math.min(80, e.clientX - box.left - pointerX))
      driftY = Math.max(-80, Math.min(80, e.clientY - box.top - pointerY))
    }
    pointerX = e.clientX - box.left; pointerY = e.clientY - box.top
  }
  function leave() { pointerX = pointerY = -10000 }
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
    disposed = true; cancelAnimationFrame(frame); resize.disconnect(); observe.disconnect()
    window.removeEventListener('scroll', wake); track.removeEventListener('pointermove', move)
    track.removeEventListener('click', click); track.removeEventListener('pointerleave', leave)
    media.removeEventListener('change', wake); document.removeEventListener('visibilitychange', visibility)
    surface.dispose()
  }
}
