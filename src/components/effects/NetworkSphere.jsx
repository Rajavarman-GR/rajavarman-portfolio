import { useEffect, useRef } from 'react'

export default function NetworkSphere() {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    if (!ctx || !('IntersectionObserver' in window)) return
    const count = innerWidth < 768 ? 45 : 96
    const nodes = Array.from({ length: count }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / count
      const r = Math.sqrt(1 - y * y)
      return [Math.cos(i * 2.4) * r, y, Math.sin(i * 2.4) * r]
    })
    let frame,
      visible = false,
      target = 0,
      rotation = 0,
      pointer = null
    function draw(time) {
      ctx.clearRect(0, 0, 500, 500)
      rotation += (target - rotation) * 0.05
      const angle = motion.matches
        ? 0
        : time / 16000 + rotation + scrollY / 1600
      const dots = nodes.map(([x, y, z]) => {
        const depth = z * Math.cos(angle) - x * Math.sin(angle)
        let px = 250 + (x * Math.cos(angle) + z * Math.sin(angle)) * 218
        let py = 250 + y * 218
        if (pointer && !motion.matches) {
          const dx = px - pointer.x,
            dy = py - pointer.y,
            distance = Math.hypot(dx, dy)
          const push = Math.max(0, 1 - distance / 74)
          px += dx * push
          py += dy * push
        }
        return [px, py, depth]
      })
      dots.forEach(([x, y, z], i) => {
        ctx.fillStyle = 'rgba(187,215,255,' + (0.54 + 0.32 * z) + ')'
        ctx.beginPath()
        ctx.arc(x, y, 1.8 + z, 0, Math.PI * 2)
        ctx.fill()
        for (const hop of [5, 8]) {
          const other = dots[i + hop]
          if (!other || Math.abs(other[2] - z) > 0.7) continue
          ctx.strokeStyle = 'rgba(159,197,255,' + (0.15 + 0.08 * z) + ')'
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(other[0], other[1])
          ctx.stroke()
        }
      })
      if (visible && !document.hidden && !motion.matches && count > 45)
        frame = requestAnimationFrame(draw)
    }
    function restart() {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden) draw(performance.now())
    }
    function move(e) {
      const box = canvas.getBoundingClientRect()
      pointer = {
        x: ((e.clientX - box.left) * 500) / box.width,
        y: ((e.clientY - box.top) * 500) / box.height,
      }
      target = (pointer.x - 250) / 500
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      restart()
    })
    observer.observe(canvas)
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', restart)
    motion.addEventListener('change', restart)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', restart)
      motion.removeEventListener('change', restart)
    }
  }, [])
  return (
    <canvas
      ref={ref}
      width="500"
      height="500"
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  )
}
