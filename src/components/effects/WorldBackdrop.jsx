import { useEffect, useRef } from 'react'

const stars = Array.from({ length: 220 }, (_, i) => {
  const r = (salt) => { const v = Math.sin(i * 91.7 + salt * 47.3) * 43758.5453; return v - Math.floor(v) }
  return { x: r(1) * 2 - 1, y: r(2) * 2 - 1, z: r(3) }
})

/** Site-wide depth field: scrolling flies the visitor forward through it. Draws only while moving. */
export default function WorldBackdrop() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let travel = window.scrollY
    let frame = 0

    const draw = () => {
      frame = 0
      const goal = reduced ? 0 : window.scrollY
      const speed = (goal - travel) * 0.1
      travel += speed
      const { innerWidth: w, innerHeight: h } = window
      ctx.clearRect(0, 0, w, h)
      stars.forEach((star) => {
        const place = (offset) => {
          const z = (((star.z - offset * 0.00022) % 1) + 1) % 1
          const s = 0.55 / (z + 0.12)
          return { x: w / 2 + star.x * w * 0.5 * s, y: h / 2 + star.y * h * 0.5 * s, s, z }
        }
        const a = place(travel)
        const b = place(travel - Math.max(-90, Math.min(90, speed * 5)))
        ctx.strokeStyle = `rgba(170,190,255,${Math.min(0.75, (1 - a.z) * 0.8)})`
        ctx.lineWidth = Math.min(2.4, 0.5 + a.s * 0.35)
        ctx.lineCap = 'round'
        ctx.beginPath()
        // Streaks only when the depth did not wrap around between the two positions.
        const from = Math.abs(a.z - b.z) < 0.5 ? b : a
        ctx.moveTo(from.x, from.y)
        ctx.lineTo(a.x + 0.1, a.y)
        ctx.stroke()
      })
      if (Math.abs(goal - travel) > 0.5) frame = requestAnimationFrame(draw)
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(draw) }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      request()
    }
    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', request, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', request)
    }
  }, [])

  return <canvas ref={canvasRef} className="world-backdrop" aria-hidden="true" />
}
