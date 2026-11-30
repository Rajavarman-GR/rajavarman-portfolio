import { useEffect, useRef } from 'react'

const TAU = Math.PI * 2
const clamp = (v) => Math.min(1, Math.max(0, v))
const smooth = (v) => v * v * (3 - 2 * v)
// Repeatable pseudo-random value from 0 to 1.
const rand = (i, salt) => { const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v) }

const sphere = (i, n, r) => {
  const y = 1 - (2 * (i + 0.5)) / n
  const ring = Math.sqrt(1 - y * y)
  const a = i * 2.39996
  return [Math.cos(a) * ring * r, y * r, Math.sin(a) * ring * r]
}

/* Each shape maps particle i of n to a point. Order matches the four story stages. */
const shapes = [
  // Segment: two separate cores (IT and OT) divided by a firewall lattice.
  (i, n) => {
    if (i % 5 === 0) {
      const k = i / 5
      return [0, ((k % 17) / 16) * 2.2 - 1.1, (Math.floor(k / 17) / (n / 85)) * 2 - 1]
    }
    const [x, y, z] = sphere(i, n, 0.72)
    return [x + (i % 2 ? 1.25 : -1.25), y, z]
  },
  // Failover: two end points joined by a broken primary path and a live backup path.
  (i, n) => {
    if (i % 3 === 0) {
      const [x, y, z] = sphere(i, n, 0.38)
      return [x + (i % 2 ? 1.6 : -1.6), y, z]
    }
    const primary = i % 3 === 1
    let u = rand(i, 1)
    if (primary && u > 0.4 && u < 0.6) u = u < 0.5 ? u - 0.2 : u + 0.2
    const a = rand(i, 2) * TAU
    return [u * 3.2 - 1.6, Math.sin(u * Math.PI) * (primary ? 0.9 : -0.9) + Math.sin(a) * 0.07, Math.cos(a) * 0.07]
  },
  // Attack: a core under fire from jagged streams.
  (i, n) => {
    if (i % 2) return sphere(i, n, 0.62)
    const stream = sphere((i / 2) % 14, 14, 1)
    const d = 0.75 + rand(i, 3) * 1.25
    return stream.map((v, axis) => v * d + (rand(i, axis + 4) - 0.5) * 0.16)
  },
  // Detect: the core sealed inside a shield lattice and orbit rings.
  (i, n) => {
    if (i % 3 === 0) return sphere(i, n, 0.5)
    if (i % 3 === 1) {
      const band = i % 9
      const a = rand(i, 7) * TAU
      const y = ((band % 3) - 1) * 0.65
      const r = Math.sqrt(1.5 * 1.5 - y * y)
      return [Math.cos(a) * r, y, Math.sin(a) * r]
    }
    const a = rand(i, 8) * TAU
    const t = ((i % 4) / 4) * Math.PI
    return [Math.cos(a) * 1.5 * Math.cos(t), Math.sin(a) * 1.5, Math.cos(a) * 1.5 * Math.sin(t)]
  },
]

const labels = [
  [['IT ZONE', -1.25, -1], ['FIREWALL', 0, 1.35], ['OT ZONE', 1.25, -1]],
  [['BRANCH', -1.6, -0.65], ['WAN 1 DOWN', 0, 1.2], ['WAN 2 ACTIVE', 0, -1.2], ['HQ', 1.6, -0.65]],
  [['SIMULATED ATTACK', 0, -1.5]],
  [['DETECTION ACTIVE', 0, -1.75]],
]

const sprite = (color) => {
  const c = document.createElement('canvas')
  c.width = c.height = 32
  const g = c.getContext('2d')
  const fill = g.createRadialGradient(16, 16, 0, 16, 16, 16)
  fill.addColorStop(0, '#fff')
  fill.addColorStop(0.2, color)
  fill.addColorStop(1, 'transparent')
  g.fillStyle = fill
  g.fillRect(0, 0, 32, 32)
  return c
}

/**
 * Particle model drawn on Canvas (no WebGL dependency). Particles break apart and
 * reassemble between shapes. stageRef holds scroll progress from 0 to 1;
 * without it the model cycles through the shapes on its own.
 */
export default function SentinelGrid({ stageRef, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const count = window.innerWidth < 640 ? 1100 : 2400
    const targets = shapes.map((shape) => Array.from({ length: count }, (_, i) => shape(i, count)))
    const noise = Array.from({ length: count }, (_, i) => [rand(i, 11) - 0.5, rand(i, 12) - 0.5, rand(i, 13) - 0.5, rand(i, 14)])
    const sprites = [sprite('#4f74ff'), sprite('#a9bcff'), sprite('#2f4bd0')]
    const pointer = { x: -999, y: -999, nx: 0 }
    let width = 1
    let height = 1
    let frame = 0
    let visible = true
    let started = 0
    let burst = 0
    let eased = stageRef?.current ?? 0

    const draw = (time) => {
      frame = 0
      started ||= time
      const t = reduced ? 0 : time / 1000
      const progress = stageRef?.current ?? 0
      eased = reduced ? progress : eased + (progress - eased) * 0.09

      // Position along the shape sequence: whole part = shape, fraction = morph.
      const position = stageRef ? Math.min(3, Math.max(0, eased * 4 - 0.5)) : (reduced ? 3 : (t / 6) % 4)
      const from = Math.floor(position) % 4
      const to = stageRef ? Math.min(3, from + 1) : (from + 1) % 4
      const raw = position - Math.floor(position)
      const blend = smooth(clamp(stageRef ? (raw - 0.2) / 0.6 : (raw - 0.65) / 0.35))
      const assemble = reduced ? 1 : smooth(clamp((time - started) / 1800))
      const scatter = Math.sin(blend * Math.PI) + (1 - assemble) * 2 + burst
      burst *= 0.93

      const yaw = (stageRef ? Math.sin(t * 0.35) * 0.35 + (eased - 0.5) * 0.9 : t * 0.22) + pointer.nx * 0.5
      const swing = stageRef ? yaw : Math.sin(yaw) * 0.7
      const cos = Math.cos(swing)
      const sin = Math.sin(swing)
      const unit = Math.min(width / 4.3, height / 3.9)

      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = 0; i < count; i += 1) {
        const a = targets[from][i]
        const b = targets[to][i]
        const n = noise[i]
        // Particles leave at slightly different times, then swirl on the way.
        const m = smooth(clamp(blend * 1.5 - n[3] * 0.5))
        const wobble = Math.sin(t * 1.6 + n[3] * TAU) * 0.018
        let x = a[0] + (b[0] - a[0]) * m + n[0] * scatter * 1.8 + wobble
        const y = a[1] + (b[1] - a[1]) * m + n[1] * scatter * 1.8 + wobble
        let z = a[2] + (b[2] - a[2]) * m + n[2] * scatter * 1.8
        const spin = scatter * (n[3] - 0.5) * 1.6
        ;[x, z] = [x * Math.cos(spin) - z * Math.sin(spin), x * Math.sin(spin) + z * Math.cos(spin)]

        const rx = x * cos - z * sin
        const depth = x * sin + z * cos
        const s = 4.2 / Math.max(1.2, 4.2 + depth)
        let px = width / 2 + rx * unit * s
        let py = height / 2 - (y + depth * 0.16) * unit * s

        const dx = px - pointer.x
        const dy = py - pointer.y
        const distance = Math.hypot(dx, dy)
        if (distance < 110 && distance > 0) {
          const force = (1 - distance / 110) ** 2 * 55
          px += (dx / distance) * force
          py += (dy / distance) * force
        }

        const flash = !reduced && Math.sin(t * 2.2 + n[3] * 90) > 0.985
        const size = (flash ? 13 : 3.4 + n[3] * 3.4) * s * s
        ctx.globalAlpha = clamp(0.35 + s * s * 0.45)
        ctx.drawImage(sprites[flash ? 1 : i % 3], px - size / 2, py - size / 2, size, size)
      }

      // Orbit rings and a scan line give the model its depth.
      ctx.globalAlpha = 1
      ctx.lineWidth = 1
      for (let i = 0; i < 3; i += 1) {
        ctx.strokeStyle = `rgba(138,164,255,${0.22 - i * 0.05})`
        ctx.setLineDash([2 + i * 5, 7 + i * 4])
        ctx.lineDashOffset = t * (i % 2 ? 22 : -16)
        ctx.beginPath()
        ctx.ellipse(width / 2, height / 2, unit * (1.75 + i * 0.22), unit * (0.45 + i * 0.12), Math.sin(t * 0.2 + i * 2) * 0.35, 0, TAU)
        ctx.stroke()
      }
      ctx.setLineDash([])
      if (!reduced) {
        const scan = height / 2 + Math.sin(t * 0.8) * unit * 1.5
        const glow = ctx.createLinearGradient(width / 2 - unit * 2, 0, width / 2 + unit * 2, 0)
        glow.addColorStop(0, 'transparent')
        glow.addColorStop(0.5, 'rgba(190,206,255,0.35)')
        glow.addColorStop(1, 'transparent')
        ctx.fillStyle = glow
        ctx.fillRect(width / 2 - unit * 2, scan, unit * 4, 1)
      }

      if (stageRef) {
        ctx.globalCompositeOperation = 'source-over'
        ctx.textAlign = 'center'
        ctx.font = `700 ${Math.max(9, unit * 0.085)}px ui-monospace, monospace`
        const shown = blend < 0.5 ? from : to
        ctx.fillStyle = `rgba(255,255,255,${Math.abs(1 - blend * 2) * assemble})`
        labels[shown].forEach(([text, x, y]) => ctx.fillText(text, width / 2 + x * unit * cos, height / 2 - y * unit))
      }

      if (!reduced && visible) frame = requestAnimationFrame(draw)
    }

    const request = () => { if (!frame && visible) frame = requestAnimationFrame(draw) }
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6)
      width = Math.max(1, bounds.width)
      height = Math.max(1, bounds.height)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      request()
    }
    const move = (event) => {
      if (reduced) return
      const bounds = canvas.getBoundingClientRect()
      pointer.x = event.clientX - bounds.left
      pointer.y = event.clientY - bounds.top
      pointer.nx = pointer.x / width - 0.5
    }
    const leave = () => { pointer.x = -999; pointer.y = -999; pointer.nx = 0 }
    const tap = () => { if (!reduced) burst = 1.1 }

    const resizer = new ResizeObserver(resize)
    resizer.observe(canvas)
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) request()
      else { cancelAnimationFrame(frame); frame = 0 }
    })
    watcher.observe(canvas)
    const events = { pointermove: move, pointerleave: leave, pointercancel: leave, click: tap }
    Object.entries(events).forEach(([name, handler]) => canvas.addEventListener(name, handler))
    window.addEventListener('scroll', request, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      watcher.disconnect()
      Object.entries(events).forEach(([name, handler]) => canvas.removeEventListener(name, handler))
      window.removeEventListener('scroll', request)
    }
  }, [stageRef])

  return <canvas ref={canvasRef} className={`sentinel-canvas ${className}`.trim()} aria-hidden="true" />
}
