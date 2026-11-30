import { useEffect, useRef } from 'react'
import { labScenes } from '../../data/labScenes'

const TAU = Math.PI * 2
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const rand = (i, salt) => { const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v) }
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const BLUE = '120,152,255'
const WHITE = '240,245,255'
const RED = '255,92,118'
const GREEN = '110,235,180'

// Topology of the lab: x = left/right, y = height, z = depth (negative is nearer).
const nodes = {
  it_pc: { p: [-2.25, 0, 0.1], ip: '10.10.1.11', kind: 'pc', zone: 'it' },
  it_srv: { p: [-1.65, 0, 1.05], ip: '10.10.1.12', kind: 'server', zone: 'it' },
  br_it: { p: [-1.1, 0, 0.1], ip: 'bridge', kind: 'bridge', zone: 'it', name: 'br-it' },
  ot_plc: { p: [2.25, 0, 0.1], ip: '10.10.2.21', kind: 'plc', zone: 'ot' },
  ot_hmi: { p: [1.65, 0, 1.05], ip: '10.10.2.22', kind: 'pc', zone: 'ot' },
  br_ot: { p: [1.1, 0, 0.1], ip: 'bridge', kind: 'bridge', zone: 'ot', name: 'br-ot' },
  branch_rtr: { p: [0, 0.2, 0.1], ip: 'SD-WAN edge', kind: 'router' },
  hq_rtr: { p: [0, 0.45, -1.55], ip: '10.10.9.1', kind: 'router' },
  br_hq: { p: [-0.8, 0.3, -1.75], ip: 'bridge', kind: 'bridge', name: 'br-hq' },
  hq_srv: { p: [-1.7, 0.2, -1.7], ip: '10.10.9.50', kind: 'server' },
}

const arc = (a, b, bend) => (t) => {
  const p = mix(a, b, t)
  const lift = Math.sin(t * Math.PI)
  return [p[0] + lift * bend, p[1] + lift * Math.abs(bend) * 0.35, p[2]]
}
const line = (a, b) => (t) => mix(nodes[a].p, nodes[b].p, t)
const wan1 = arc(nodes.branch_rtr.p, nodes.hq_rtr.p, -0.75)
const wan2 = arc(nodes.branch_rtr.p, nodes.hq_rtr.p, 0.75)
const cables = [['it_pc', 'br_it'], ['it_srv', 'br_it'], ['br_it', 'branch_rtr'], ['ot_plc', 'br_ot'], ['ot_hmi', 'br_ot'], ['br_ot', 'branch_rtr'], ['hq_rtr', 'br_hq'], ['br_hq', 'hq_srv']]

/* Wireframe building blocks, returned as lists of polylines. */
const box = (cx, cy, cz, w, h, d) => {
  const v = (i, j, k) => [cx + (i * w) / 2, cy + (j * h) / 2, cz + (k * d) / 2]
  const ring = (j) => [v(-1, j, -1), v(1, j, -1), v(1, j, 1), v(-1, j, 1), v(-1, j, -1)]
  return [ring(-1), ring(1), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [v(i, -1, k), v(i, 1, k)])]
}
const circle = (cx, cy, cz, r, steps = 24) => Array.from({ length: steps + 1 }, (_, i) => [cx + Math.cos((i / steps) * TAU) * r, cy, cz + Math.sin((i / steps) * TAU) * r])
const meshes = {
  pc: () => [...box(0, 0.12, 0, 0.36, 0.25, 0.05), ...box(0, -0.1, -0.08, 0.34, 0.03, 0.18), [[0, -0.01, 0], [0, -0.09, 0]]],
  server: () => [0, 1, 2].flatMap((i) => box(0, -0.1 + i * 0.13, 0, 0.3, 0.09, 0.26)),
  plc: () => [...box(0, 0, 0, 0.44, 0.28, 0.18), ...[-0.14, -0.045, 0.05, 0.145].flatMap((x) => box(x, 0, -0.1, 0.06, 0.18, 0.02))],
  bridge: () => [circle(0, -0.04, 0, 0.14, 6), circle(0, 0.04, 0, 0.14, 6), ...[0, 2, 4].map((i) => { const a = (i / 6) * TAU; return [[Math.cos(a) * 0.14, -0.04, Math.sin(a) * 0.14], [Math.cos(a) * 0.14, 0.04, Math.sin(a) * 0.14]] })],
  router: () => {
    const rim = circle(0, 0, 0, 0.27, 8)
    return [rim, circle(0, 0, 0, 0.15, 16), ...rim.slice(0, 8).flatMap((p) => [[p, [0, 0.24, 0]], [p, [0, -0.24, 0]]])]
  },
}
const models = Object.entries(nodes).map(([id, node]) => ({
  id, ...node, label: node.name || id,
  lines: meshes[node.kind]().map((points) => points.map((p) => p.map((v, i) => v + node.p[i]))),
}))
// Points along every edge: the model breaks into these and reassembles between scenes.
const dust = models.flatMap((m) => m.lines.flatMap((l) => l.slice(1).flatMap((p, i) => [0.2, 0.7].map((t) => mix(l[i], p, t)))))

/**
 * Wireframe 3D model of the SD-WAN lab on Canvas (no WebGL dependency).
 * sceneRef holds { index, start }; without it the model plays each scene in turn.
 */
export default function SentinelGrid({ sceneRef, className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0, y: 0 }
    const own = { index: 0, start: performance.now() }
    let camera = [...labScenes[sceneRef?.current.index ?? 0].camera]
    let width = 1
    let height = 1
    let frame = 0
    let visible = true
    let shown = -1
    let changed = 0
    let born = 0
    let last = 0

    const draw = (time) => {
      frame = 0
      born ||= time
      if (!sceneRef && !reduced && (time - own.start) / 1000 > labScenes[own.index].duration) {
        own.index = (own.index + 1) % labScenes.length
        own.start = time
      }
      const state = sceneRef?.current ?? own
      const index = state.index
      const scene = labScenes[index]
      if (index !== shown) { changed = shown < 0 ? -1e6 : time; shown = index }
      const t = reduced ? 0 : time / 1000
      // Seconds into the current scene; scenes loop so attacks replay.
      const clock = reduced ? scene.duration * 0.7 : (Math.max(0, time - state.start) / 1000) % scene.duration
      const is = (tag) => scene.tag === tag

      const ease = reduced || !last ? 1 : 1 - Math.exp(-(time - last) / 300)
      last = time
      const narrow = width < 640
      const goal = [...scene.camera]
      // The small hero panel and phones keep more of the topology in frame.
      if (!sceneRef) { goal[2] = 0.95; goal[3] = 0; goal[4] = -0.35 } else if (narrow) { goal[2] = 1 + (goal[2] - 1) * 0.55 }
      camera = camera.map((v, i) => v + (goal[i] - v) * ease)
      const [yawBase, pitchBase, zoom, fx, fz] = camera
      const yaw = yawBase + Math.sin(t * 0.22) * 0.12 + pointer.x * 0.45
      const pitch = clamp(pitchBase + pointer.y * 0.25, 0.2, 1.2)
      // On wide screens the story text sits on the left, so the model is centred to its right.
      const wide = Boolean(sceneRef) && width > 850
      const centreX = width * (wide ? 0.63 : 0.5)
      const centreY = height * (wide ? 0.52 : 0.5)
      const unit = Math.min((width * (wide ? 0.7 : 1)) / (narrow ? 4.5 : 5.2), height / (wide ? 3.6 : 3.3)) * zoom
      const placed = []
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)

      const project = ([x, y, z]) => {
        const dx = x - fx
        const dz = z - fz
        const rx = dx * cy - dz * sy
        const rz = dx * sy + dz * cy
        const ry = y * cp + rz * sp
        const depth = rz * cp - y * sp
        const s = 6.5 / Math.max(2, 6.5 + depth)
        return { x: centreX + rx * unit * s, y: centreY - ry * unit * s, s, depth }
      }
      const stroke = (points, color, alpha = 1, w = 1, dash, offset = 0) => {
        ctx.beginPath()
        points.forEach((p, i) => { const q = project(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y) })
        ctx.setLineDash(dash || []); ctx.lineDashOffset = offset
        ctx.strokeStyle = `rgba(${color},${alpha})`; ctx.lineWidth = w; ctx.stroke()
        ctx.setLineDash([])
      }
      const dot = (p, color, r = 3, alpha = 1) => {
        const q = project(p)
        ctx.fillStyle = `rgba(${color},${alpha * 0.18})`
        ctx.beginPath(); ctx.arc(q.x, q.y, r * 2.6 * q.s, 0, TAU); ctx.fill()
        ctx.fillStyle = `rgba(${color},${alpha})`
        ctx.beginPath(); ctx.arc(q.x, q.y, r * q.s, 0, TAU); ctx.fill()
      }
      const flow = (path, color, count = 3, speed = 0.35, from = 0, to = 1, r = 2.6) => {
        for (let i = 0; i < count; i += 1) {
          const u = from + (to - from) * ((t * speed + i / count) % 1)
          dot(path(u), color, r)
          stroke([path(Math.max(from, u - 0.07)), path(u)], color, 0.75, 2)
        }
      }
      const sampled = (path) => Array.from({ length: 33 }, (_, i) => path(i / 32))
      const tag = (p, text, color, lift = 0) => {
        const q = project(p)
        const size = narrow ? 9 : 11
        ctx.font = `700 ${size}px ui-monospace, Menlo, Consolas, monospace`
        const w = ctx.measureText(text).width + 14
        const x = Math.round(clamp(q.x - w / 2, 4, width - w - 4))
        let y = Math.round(clamp(q.y - lift - size, 4, height - size - 14))
        // Nudge a label up or down until it no longer covers an earlier one.
        const clash = (top) => placed.some((r) => x < r.x + r.w && x + w > r.x && top < r.y + size + 13 && top + size + 13 > r.y)
        for (let step = 1; step < 9 && clash(y); step += 1) y += (step % 2 ? 1 : -1) * step * (size + 13)
        placed.push({ x, y, w })
        ctx.fillStyle = 'rgba(3,6,18,0.9)'; ctx.fillRect(x, y, w, size + 10)
        ctx.strokeStyle = `rgba(${color},0.9)`; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, size + 9)
        ctx.fillStyle = `rgb(${color})`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
        ctx.fillText(text, x + 7, y + size / 2 + 6)
      }
      const rings = (p, color, speed = 0.7, max = 0.75) => {
        for (let i = 0; i < 3; i += 1) {
          const w = (t * speed + i / 3) % 1
          stroke(circle(p[0], p[1], p[2], 0.15 + w * max, 40), color, (1 - w) * 0.9, 1.5)
        }
      }
      const cross = (p, color) => {
        const q = project(p)
        const r = 11 + Math.sin(t * 8) * 2
        ctx.strokeStyle = `rgb(${color})`; ctx.lineWidth = 3; ctx.beginPath()
        ctx.moveTo(q.x - r, q.y - r); ctx.lineTo(q.x + r, q.y + r)
        ctx.moveTo(q.x + r, q.y - r); ctx.lineTo(q.x - r, q.y + r); ctx.stroke()
      }

      ctx.clearRect(0, 0, width, height)

      // Floor grid and zone plates.
      for (let x = -3.5; x <= 3.5; x += 0.35) stroke([[x, -0.45, -2.4], [x, -0.45, 1.8]], BLUE, 0.09)
      for (let z = -2.4; z <= 1.8; z += 0.35) stroke([[-3.5, -0.45, z], [3.5, -0.45, z]], BLUE, 0.09)
      ;[[-2.65, -0.75, -0.5, 1.45, 'IT ZONE'], [0.75, 2.65, -0.5, 1.45, 'OT ZONE'], [-2.15, 0.45, -2.1, -1.15, 'HQ ZONE']].forEach(([a, b, c, d, name]) => {
        const plate = [[a, -0.42, c], [b, -0.42, c], [b, -0.42, d], [a, -0.42, d], [a, -0.42, c]]
        stroke(plate, BLUE, 0.55, 1.2)
        ctx.fillStyle = 'rgba(70,104,230,0.09)'; ctx.fill()
        const q = project([(a + b) / 2, -0.42, c])
        ctx.fillStyle = `rgba(${WHITE},0.6)`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'
        ctx.font = `700 ${narrow ? 9 : 11}px ui-monospace, monospace`
        ctx.fillText(name, q.x, q.y + 7)
      })

      // Scene-dependent state.
      const wanDown = is('FAILOVER') && clock > 2.5 && clock < 8
      const blocked = is('LINK FLOOD') && clock > 4.6

      // Firewall lattice between the zones, brightest in the segmentation scene.
      ;[-0.55, 0.55].forEach((x) => {
        const a = is('SEGMENT') ? 0.75 : 0.2
        for (let y = -0.4; y <= 0.55; y += 0.19) stroke([[x, y, -0.4], [x, y, 0.9]], BLUE, a)
        for (let z = -0.4; z <= 0.91; z += 0.26) stroke([[x, -0.4, z], [x, 0.55, z]], BLUE, a)
      })

      cables.forEach(([a, b], i) => {
        stroke([nodes[a].p, nodes[b].p], BLUE, 0.6, 1.3)
        flow(line(a, b), BLUE, 1, 0.25 + (i % 3) * 0.04, 0, 1, 1.8)
      })
      ;[[wan1, 'WAN1', !wanDown, wanDown], [wan2, 'WAN2', wanDown, false]].forEach(([path, name, active, down]) => {
        const points = sampled(path)
        const color = down ? RED : active ? WHITE : BLUE
        stroke(points, color, active || down ? 0.16 : 0.06, 8)
        stroke(points, color, active || down ? 0.95 : 0.45, 1.5, down ? [3, 9] : active ? null : [8, 7], -t * 20)
        if (active) flow(path, WHITE, 4, 0.45)
        if (is('FAILOVER') || is('TOPOLOGY') || is('DASHBOARD')) tag(path(0.5), `${name} ${down ? 'DOWN' : active ? 'ACTIVE' : 'STANDBY'}`, color, 8)
      })

      // Node meshes, far to near.
      const hostile = { 'LINK FLOOD': 'it_pc', 'ARP SPOOF': 'it_srv', 'ROGUE GATEWAY': 'ot_hmi' }[scene.tag]
      models.map((m) => ({ m, depth: project(m.p).depth })).sort((a, b) => b.depth - a.depth).forEach(({ m }) => {
        const bad = m.id === hostile && clock > 1.5
        const color = bad ? RED : m.kind === 'router' ? WHITE : BLUE
        const jitter = bad ? Math.sin(t * 45) * 0.012 : 0
        m.lines.forEach((l) => {
          const points = jitter ? l.map(([x, y, z]) => [x + jitter, y, z]) : l
          stroke(points, color, 0.16, 5)
          stroke(points, color, 0.98, 1.25)
          if (l.length > 3) { ctx.fillStyle = `rgba(${color},0.1)`; ctx.fill() }
        })
        if (m.kind === 'router') stroke(circle(m.p[0], m.p[1] + Math.sin(t * 2) * 0.16, m.p[2], 0.36, 40), color, 0.6, 1, [5, 6], t * 25)
      })

      if (is('SEGMENT')) {
        flow((u) => (u < 0.5 ? line('it_pc', 'br_it')(u * 2) : line('br_it', 'branch_rtr')(u * 2 - 1)), WHITE, 3, 0.3)
        // An IT-to-OT packet travels to the firewall and is dropped.
        if (clock > 3) {
          const path = (u) => mix(nodes.br_it.p, [0.55, 0.12, 0.1], u)
          flow(path, RED, 4, 0.55, 0, 1, 3.5)
          cross([0.55, 0.12, 0.1], RED)
          for (let i = 0; i < 14; i += 1) {
            const w = (t * 1.1 + rand(i, 2)) % 1
            dot([0.55 - w * 0.25, 0.12 + (rand(i, 3) - 0.5) * w, 0.1 + (rand(i, 4) - 0.5) * w], RED, 1.6, 1 - w)
          }
          tag([0.55, 0.55, 0.1], 'IT → OT DROP', RED, 14)
        }
      }

      if (is('LINK FLOOD') && clock > 1.2) {
        const route = (u) => (u < 0.25 ? line('it_pc', 'br_it')(u * 4) : u < 0.5 ? line('br_it', 'branch_rtr')(u * 4 - 1) : wan1(u * 2 - 1))
        const end = blocked ? 0.47 : 1
        for (let i = 0; i < 90; i += 1) {
          const u = ((t * (0.55 + rand(i, 5) * 0.4) + rand(i, 6)) % 1) * end
          const p = route(u).map((v, a) => v + (rand(i, a + 7) - 0.5) * 0.16)
          stroke([route(Math.max(0, u - 0.025)).map((v, a) => v + (rand(i, a + 7) - 0.5) * 0.16), p], RED, 0.9, 2)
          dot(p, RED, 1.7)
        }
        rings(nodes.it_pc.p, RED, 1.1, 0.5)
        if (clock > 3) tag(nodes.hq_rtr.p, blocked ? 'WAN PROTECTED' : '~375 pkt/s ≥ 300', blocked ? GREEN : RED, 36)
        if (blocked) {
          const p = nodes.branch_rtr.p
          rings(p, GREEN, 0.8)
          for (let i = 0; i < 3; i += 1) stroke(circle(p[0], p[1] - 0.2 + i * 0.22, p[2], 0.48, 6), GREEN, 0.85, 1.5)
          cross(route(0.44), GREEN)
          tag(p, 'BLOCKED 10.10.1.11', GREEN, 48)
        }
      }

      const spoof = (attacker, bridge, victim, claim, sensor) => {
        if (clock < 1.5) return
        const lie = arc(nodes[attacker].p, nodes[victim].p, 0.25)
        stroke(sampled(lie), RED, 0.9, 1.5, [4, 5], -t * 40)
        flow(lie, RED, 5, 0.7, 0, 1, 3.5)
        rings(nodes[attacker].p, RED, 0.9)
        tag(nodes[attacker].p, `FAKE ARP: "I am ${claim}"`, RED, 38)
        if (clock > 4.5) {
          const p = nodes[bridge].p
          rings(p, WHITE, 1.2, 0.55)
          const sweep = t * 3
          stroke([p, [p[0] + Math.cos(sweep) * 0.7, p[1], p[2] + Math.sin(sweep) * 0.7]], WHITE, 0.9, 2)
          tag(p, `${sensor}: ALERT`, WHITE, -34)
        }
      }
      if (is('ARP SPOOF')) spoof('it_srv', 'br_it', 'it_pc', '10.10.1.1', 'br-it')
      if (is('ROGUE GATEWAY')) spoof('ot_hmi', 'br_ot', 'ot_plc', '10.10.2.1', 'br-ot')

      if (is('DASHBOARD')) {
        const hub = [0, 1.25, -0.4]
        stroke(box(...hub, 0.9, 0, 0.5)[0], WHITE, 0.9, 1.5)
        ctx.fillStyle = 'rgba(70,104,230,0.3)'; ctx.fill()
        ;['it_pc', 'it_srv', 'ot_plc', 'ot_hmi', 'branch_rtr', 'hq_srv'].forEach((id, i) => {
          const path = (u) => mix(nodes[id].p, hub, u)
          stroke([nodes[id].p, hub], BLUE, 0.35, 1, [2, 6], -t * 20)
          flow(path, WHITE, 1, 0.3 + i * 0.03)
        })
        tag(hub, 'FLASK DASHBOARD', WHITE, 14)
      }

      // Host labels: all in overview scenes, only the relevant ones otherwise.
      const focus = {
        'LINK FLOOD': ['it_pc', 'hq_srv'], 'ARP SPOOF': ['it_pc', 'it_srv'], 'ROGUE GATEWAY': ['ot_plc', 'ot_hmi'],
        FAILOVER: ['branch_rtr', 'hq_rtr'], SEGMENT: ['it_pc', 'ot_plc', 'branch_rtr'],
      }[scene.tag]
      models.forEach((m) => {
        if (focus && !focus.includes(m.id)) return
        if ((narrow || !sceneRef) && !focus && !['it_pc', 'ot_plc', 'branch_rtr', 'hq_srv'].includes(m.id)) return
        tag([m.p[0], m.p[1] - 0.3, m.p[2]], narrow ? m.label : `${m.label}  ${m.ip}`, m.id === hostile && clock > 1.5 ? RED : WHITE, -16)
      })

      // Break-apart and reassemble effect on entry and on scene changes.
      const intro = reduced ? 1 : clamp((time - born) / 1800)
      const change = reduced ? 1 : clamp((time - changed) / 1100)
      const scatter = Math.max((1 - intro) ** 2 * 1.8, Math.sin(change * Math.PI) * 0.55)
      if (scatter > 0.01) {
        dust.forEach((p, i) => {
          const q = [0, 1, 2].map((a) => p[a] + (rand(i, a + 21) - 0.5) * scatter * 2.2)
          dot(q, i % 3 ? BLUE : WHITE, 1.3, clamp(scatter * 1.8))
        })
      }

      if (!reduced && visible) frame = requestAnimationFrame(draw)
    }

    const request = () => { if (!frame && visible) frame = requestAnimationFrame(draw) }
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5)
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
    const events = { pointermove: move, pointerleave: leave, pointercancel: leave }
    Object.entries(events).forEach(([name, handler]) => canvas.addEventListener(name, handler))
    window.addEventListener('scroll', request, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      watcher.disconnect()
      Object.entries(events).forEach(([name, handler]) => canvas.removeEventListener(name, handler))
      window.removeEventListener('scroll', request)
    }
  }, [sceneRef])

  return <canvas ref={canvasRef} className={`sentinel-canvas ${className}`.trim()} aria-hidden="true" />
}
