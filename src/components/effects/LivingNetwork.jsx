import { useEffect, useRef, useState } from 'react'

/** A projected, woven topology. Shared edges, travelling signals and three separated domains. */
export default function LivingNetwork({ reducedMotion = false }) {
  const canvas = useRef(null)
  const controls = useRef({ separated: false, paused: false })
  const [separated, setSeparated] = useState(false)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const node = canvas.current
    const ctx = node.getContext('2d', { alpha: true })
    if (!ctx) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let width = 1, height = 1, frame = 0, time = 0, last = 0, spread = 0
    let visible = true, disposed = false
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 }
    const strands = 42, steps = 112
    const points = Array.from({ length: strands }, () => Array.from({ length: steps }, () => new Float32Array(4)))
    function draw(now) {
      frame = 0
      if (disposed) return
      const moving = !media.matches && !controls.current.paused
      if (moving) time += Math.min((now - (last || now)) / 1000, .045)
      last = now
      const target = controls.current.separated ? 1 : 0
      spread = moving ? spread + (target - spread) * .045 : target
      pointer.x += (pointer.tx - pointer.x) * .045
      pointer.y += (pointer.ty - pointer.y) * .045
      ctx.clearRect(0, 0, width, height)
      const scale = Math.min(width * .33, height * .49)
      const yaw = -.35 + pointer.x * .25 + Math.sin(time * .12) * .12
      const pitch = -.32 + pointer.y * .18
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
      for (let s = 0; s < strands; s++) {
        const v = s / (strands - 1), domain = Math.floor(s / 14) - 1
        for (let j = 0; j < steps; j++) {
          const u = j / (steps - 1), a = u * Math.PI * 2
          // A folded ribbon with a lobed centreline; unlike a sphere, it has open space and edges.
          const breadth = (v - .5) * (.65 + .22 * Math.sin(a * 3 + time * .18))
          const radius = .91 + breadth * Math.cos(a * 1.5 + time * .08)
          let x = radius * Math.cos(a) * 1.2
          let y = radius * Math.sin(a) * .68 + .28 * Math.sin(a * 2)
          let z = .42 * Math.sin(a * 2) + breadth * Math.sin(a * 1.5 + time * .08)
          x += spread * (domain * .37 + Math.sin(s * 7 + j * 13) * .13)
          y += spread * (domain * .25 + Math.cos(s * 11 + j * 3) * .14)
          z += spread * Math.sin(j * 4 + s) * .45
          const rx = x * cy + z * sy, rz = -x * sy + z * cy
          const ry = y * cp - rz * sp, depth = y * sp + rz * cp
          const perspective = 3.4 / (3.4 - depth)
          const point = points[s][j]
          point[0] = width * .5 + rx * scale * perspective
          point[1] = height * .48 + ry * scale * perspective
          point[2] = depth
          point[3] = perspective
        }
      }
      for (let s = 0; s < strands; s++) {
        const rgb = s < 14 ? '144,181,255' : s < 28 ? '219,228,247' : '187,144,117'
        ctx.strokeStyle = `rgba(${rgb},${.19 * (1 - spread * .65)})`
        ctx.lineWidth = .55
        ctx.beginPath()
        points[s].forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
        ctx.stroke()
        for (let j = 0; j < steps; j++) {
          const [x, y, z, perspective] = points[s][j]
          const pulse = (j / steps - time * .075 - s * .021 + 100) % 1 < .025
          const opacity = Math.min(1, .37 + (z + .8) * .3 + (pulse ? .35 : 0))
          ctx.fillStyle = `rgba(${pulse ? '243,248,255' : rgb},${opacity})`
          const r = (pulse ? 1.35 : .65) * perspective
          ctx.fillRect(x, y, r, r)
          if (s < strands - 1 && j % 7 === 0 && spread < .8) {
            const q = points[s + 1][j]
            ctx.strokeStyle = `rgba(${rgb},${.12 * (1 - spread)})`
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(q[0], q[1]); ctx.stroke()
          }
        }
      }
      if (moving && visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    function wake() { if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw) }
    function resize() {
      const rect = node.getBoundingClientRect()
      width = rect.width; height = rect.height
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      node.width = Math.round(width * dpr); node.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); wake()
    }
    function preference() { wake() }
    function move(e) {
      if (media.matches || controls.current.paused) return
      const rect = node.getBoundingClientRect()
      pointer.tx = (e.clientX - rect.left) / width - .5
      pointer.ty = (e.clientY - rect.top) / height - .5
      wake()
    }
    function leave() { pointer.tx = pointer.ty = 0 }
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) { last = 0; wake() } else { cancelAnimationFrame(frame); frame = 0 } })
    intersection.observe(node)
    media.addEventListener('change', preference)
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerleave', leave)
    node.addEventListener('networkchange', wake)
    document.addEventListener('visibilitychange', wake)
    preference(); resize()
    return () => {
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); intersection.disconnect()
      media.removeEventListener('change', preference); node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', leave); node.removeEventListener('networkchange', wake)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])
  function transform() {
    controls.current.separated = !controls.current.separated
    setSeparated(controls.current.separated)
    canvas.current?.dispatchEvent(new Event('networkchange'))
  }
  function pause() {
    controls.current.paused = !controls.current.paused
    setPaused(controls.current.paused)
    canvas.current?.dispatchEvent(new Event('networkchange'))
  }
  function onCanvasKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      transform()
    }
  }
  return <div className="living-art">
    <canvas
      ref={canvas}
      role="button"
      tabIndex={0}
      aria-pressed={separated}
      aria-label={separated ? 'Reconnect the three network domains' : 'Separate the three network domains'}
      aria-keyshortcuts="Enter Space"
      onClick={transform}
      onKeyDown={onCanvasKeyDown}
    />
    <div className="art-controls">
      <button type="button" onClick={transform} aria-pressed={separated}>{separated ? 'Reconnect the network' : 'Disperse the network'} <span aria-hidden="true">{separated ? '↗' : '↔'}</span></button>
      <button type="button" onClick={pause} disabled={reducedMotion} aria-pressed={paused || reducedMotion}>{reducedMotion ? 'Motion reduced' : paused ? 'Resume motion' : 'Pause motion'}</button>
    </div>
  </div>
}
