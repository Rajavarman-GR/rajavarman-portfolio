import { useEffect, useRef } from 'react'

// Scene layout: x = left/right, y = height (up is positive), z = depth.
const nodes = {
  hq: { p: [-1.9, 0.95, 0], label: 'HQ', tone: 'it' },
  user: { p: [-1.55, -0.45, 0.75], label: 'IT HOST', tone: 'it' },
  server: { p: [-1.6, -0.45, -0.75], label: 'IT SERVER', tone: 'it' },
  wan1: { p: [-0.95, 1.05, 0.7], label: 'WAN 1', tone: 'it' },
  wan2: { p: [-0.95, 1.05, -0.7], label: 'WAN 2', tone: 'it' },
  router: { p: [0, 0.35, 0], label: 'BRANCH ROUTER / FIREWALL', tone: 'core' },
  hmi: { p: [1.15, -0.45, 0.75], label: 'HMI', tone: 'ot' },
  plc: { p: [1.7, -0.45, 0], label: 'PLC', tone: 'ot' },
  sensor: { p: [1.15, -0.45, -0.75], label: 'SENSOR', tone: 'ot' },
  threat: { p: [0.15, 1.5, -1.15], label: 'ATTACKER', tone: 'threat' },
}
const links = [
  ['hq', 'wan1'], ['wan1', 'router'], ['hq', 'wan2'], ['wan2', 'router'],
  ['user', 'router'], ['server', 'router'],
  ['router', 'hmi'], ['router', 'plc'], ['router', 'sensor'],
]
const colors = { it: '#8fb8d8', ot: '#e4a184', core: '#f7f6f2', threat: '#ff6b57' }

const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t)

/**
 * Pseudo-3D IT/OT network drawn on Canvas (no WebGL dependency).
 * stageRef holds scroll progress from 0 to 1; without it the scene shows the overview.
 */
export default function SentinelGrid({ stageRef, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0, y: 0 }
    let width = 1
    let height = 1
    let frame = 0
    let visible = true
    let eased = stageRef?.current ?? 0

    const draw = (time) => {
      frame = 0
      const t = reduced ? 0 : time / 1000
      const progress = stageRef?.current ?? 0
      eased = reduced ? progress : eased + (progress - eased) * 0.08
      const stage = stageRef ? Math.min(3, Math.floor(progress * 4)) : -1

      const yaw = (stageRef ? -0.55 + eased * 1.1 : Math.sin(t * 0.25) * 0.5) + pointer.x * 0.25
      const pitch = (stageRef ? 0.62 - eased * 0.3 : 0.42) + pointer.y * 0.15
      const zoom = stageRef ? 0.85 + Math.sin(eased * Math.PI) * 0.18 : 1
      const unit = Math.min(width / 5, height / 4.2) * zoom

      const project = ([x, y, z]) => {
        const rx = x * Math.cos(yaw) - z * Math.sin(yaw)
        const rz = x * Math.sin(yaw) + z * Math.cos(yaw)
        const ry = y * Math.cos(pitch) + rz * Math.sin(pitch)
        const depth = rz * Math.cos(pitch) - y * Math.sin(pitch)
        const s = 6 / (6 + depth)
        return { x: width / 2 + rx * unit * s, y: height / 2 - (ry - 0.05) * unit * s, s, depth }
      }
      const path = (points, close) => {
        ctx.beginPath()
        points.map(project).forEach((q, i) => (i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)))
        if (close) ctx.closePath()
      }

      ctx.clearRect(0, 0, width, height)

      // Moving floor grid.
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'
      const shift = (t * 0.15) % 0.5
      for (let i = -3; i <= 3.01; i += 0.5) {
        path([[i, -0.8, -1.5], [i, -0.8, 1.5]]); ctx.stroke()
        const z = i / 2 + shift - 0.25
        if (Math.abs(z) <= 1.5) { path([[-3, -0.8, z], [3, -0.8, z]]); ctx.stroke() }
      }

      // Zone platforms.
      ;[[-2.3, -0.55, colors.it, 'IT ZONE'], [0.55, 2.3, colors.ot, 'OT ZONE']].forEach(([a, b, color, name]) => {
        path([[a, -0.75, -1.15], [b, -0.75, -1.15], [b, -0.75, 1.15], [a, -0.75, 1.15]], true)
        ctx.fillStyle = `${color}14`; ctx.fill()
        ctx.strokeStyle = `${color}88`; ctx.stroke()
        const q = project([(a + b) / 2, -0.75, -1.45])
        ctx.fillStyle = color; ctx.textAlign = 'center'
        ctx.font = `700 ${Math.max(9, unit * 0.1)}px ui-monospace, monospace`
        ctx.fillText(name, q.x, q.y)
      })

      // Segmentation wall between the zones.
      for (let y = -0.75; y <= 0.15; y += 0.18) {
        path([[0.28, y, -1.15], [0.28, y, 1.15]])
        ctx.strokeStyle = `rgba(228,161,132,${stage === 0 ? 0.8 : 0.28})`; ctx.stroke()
      }

      // Links and packets. In the failover stage WAN 1 goes down and WAN 2 takes over.
      links.forEach(([from, to], index) => {
        const down = stage === 1 && (from === 'wan1' || to === 'wan1')
        const a = nodes[from].p
        const b = nodes[to].p
        path([a, b])
        ctx.setLineDash(down ? [4, 6] : [])
        ctx.strokeStyle = down ? colors.threat : 'rgba(255,255,255,0.28)'
        ctx.stroke()
        ctx.setLineDash([])
        if (down) return
        const q = project(mix(a, b, (t * 0.35 + index * 0.17) % 1))
        ctx.fillStyle = colors[nodes[to].tone === 'core' ? nodes[from].tone : nodes[to].tone]
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10
        ctx.beginPath(); ctx.arc(q.x, q.y, 3 * q.s, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0
      })

      // Attack traffic and detection.
      if (stage >= 2) {
        const a = nodes.threat.p
        const b = nodes.router.p
        path([a, b])
        ctx.setLineDash([3, 6])
        ctx.strokeStyle = colors.threat; ctx.stroke(); ctx.setLineDash([])
        const reach = stage === 3 ? 0.6 : 1
        for (let i = 0; i < 5; i += 1) {
          const q = project(mix(a, b, ((t * 0.7 + i / 5) % 1) * reach))
          ctx.fillStyle = colors.threat; ctx.fillRect(q.x - 3, q.y - 3, 6, 6)
        }
        if (stage === 3) {
          const q = project(mix(a, b, 0.66))
          const r = unit * 0.16
          ctx.strokeStyle = '#8fe0b0'; ctx.lineWidth = 3
          ctx.beginPath(); ctx.moveTo(q.x - r, q.y - r); ctx.lineTo(q.x + r, q.y + r)
          ctx.moveTo(q.x + r, q.y - r); ctx.lineTo(q.x - r, q.y + r); ctx.stroke()
          ctx.lineWidth = 1
          const c = project(b)
          for (let i = 0; i < 3; i += 1) {
            const wave = (t * 0.6 + i / 3) % 1
            ctx.strokeStyle = `rgba(143,224,176,${1 - wave})`
            ctx.beginPath(); ctx.arc(c.x, c.y, unit * (0.2 + wave * 0.8), 0, Math.PI * 2); ctx.stroke()
          }
        }
      }

      // Devices as small cubes, drawn back to front.
      Object.entries(nodes)
        .filter(([key]) => key !== 'threat' || stage >= 2)
        .map(([key, node]) => ({ key, node, at: project(node.p) }))
        .sort((m, n) => n.at.depth - m.at.depth)
        .forEach(({ key, node, at }) => {
          const size = key === 'router' ? 0.17 : 0.1
          const [x, y, z] = node.p
          const corner = (i, j, k) => [x + i * size, y + j * size, z + k * size]
          // All six faces, painted far to near so the cube stays solid at any angle.
          const quad = (axis, side) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
            const point = [u, v]
            point.splice(axis, 0, side)
            return corner(...point)
          })
          const color = colors[node.tone]
          ;[0, 1, 2].flatMap((axis) => [-1, 1].map((side) => ({ points: quad(axis, side), shade: ['3d', '66', '24'][axis] })))
            .map((face) => ({ ...face, depth: face.points.reduce((sum, v) => sum + project(v).depth, 0) }))
            .sort((m, n) => n.depth - m.depth)
            .forEach((face) => {
              path(face.points, true)
              ctx.fillStyle = '#171b1d'; ctx.fill()
              ctx.fillStyle = `${color}${face.shade}`; ctx.fill()
              ctx.strokeStyle = color; ctx.stroke()
            })
          // Narrow screens only label the key devices to avoid overlap.
          if (width < 420 && !['router', 'hq', 'plc', 'threat'].includes(key)) return
          ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.textAlign = 'center'
          ctx.font = `${Math.max(8, unit * 0.075)}px ui-monospace, monospace`
          ctx.fillText(node.label, at.x, at.y - unit * (size + 0.12) * at.s)
        })

      if (!reduced && visible) frame = requestAnimationFrame(draw)
    }

    const request = () => { if (!frame && visible) frame = requestAnimationFrame(draw) }
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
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
      pointer.x = (event.clientX - bounds.left) / width - 0.5
      pointer.y = (event.clientY - bounds.top) / height - 0.5
    }
    const leave = () => { pointer.x = 0; pointer.y = 0 }

    const resizer = new ResizeObserver(resize)
    resizer.observe(canvas)
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) request()
      else { cancelAnimationFrame(frame); frame = 0 }
    })
    watcher.observe(canvas)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    window.addEventListener('scroll', request, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      watcher.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      window.removeEventListener('scroll', request)
    }
  }, [stageRef])

  return <canvas ref={canvasRef} className={`sentinel-canvas ${className}`.trim()} aria-hidden="true" />
}
