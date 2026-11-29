import { useEffect, useRef } from 'react'

function createParticles(count) {
  const particles = []
  const goldenAngle = Math.PI * (3 - Math.sqrt(5))

  for (let index = 0; index < count; index += 1) {
    const y = 1 - (index / Math.max(1, count - 1)) * 2
    const radius = Math.sqrt(1 - y * y)
    const angle = goldenAngle * index
    const jitter = 0.92 + Math.random() * 0.16

    particles.push({
      x: Math.cos(angle) * radius * jitter,
      y: y * jitter,
      z: Math.sin(angle) * radius * jitter,
      phase: Math.random() * Math.PI * 2,
    })
  }

  return particles
}

/** Lightweight pseudo-3D network sphere drawn on Canvas; no WebGL dependency. */
export default function CyberParticleField({ className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: true })
    if (!canvas || !context) return undefined

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const particles = createParticles(window.innerWidth < 640 ? 86 : 148)
    const pointer = { x: -1000, y: -1000, active: false }
    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    let pulseStarted = 0

    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      width = Math.max(1, bounds.width)
      height = Math.max(1, bounds.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 1.8)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reducedMotion) draw(performance.now())
      else if (!frame && visible) frame = window.requestAnimationFrame(draw)
    }

    const draw = (time) => {
      frame = 0
      if (!width || !height) return
      context.clearRect(0, 0, width, height)

      const rotation = reducedMotion ? 0 : time * 0.00016
      const cosine = Math.cos(rotation)
      const sine = Math.sin(rotation)
      const tilt = Math.sin(rotation * 0.63) * 0.18 + 0.12
      const tiltCosine = Math.cos(tilt)
      const tiltSine = Math.sin(tilt)
      const radius = Math.min(width, height) * 0.37
      const focalLength = 2.65

      const projected = particles.map((particle) => {
        const rotatedX = particle.x * cosine - particle.z * sine
        const rotatedZ = particle.x * sine + particle.z * cosine
        const rotatedY = particle.y * tiltCosine - rotatedZ * tiltSine
        const depth = particle.y * tiltSine + rotatedZ * tiltCosine
        const perspective = focalLength / (focalLength - depth * 0.72)
        let x = width / 2 + rotatedX * radius * perspective
        let y = height / 2 + rotatedY * radius * perspective

        if (pointer.active) {
          const dx = x - pointer.x
          const dy = y - pointer.y
          const distance = Math.max(1, Math.hypot(dx, dy))
          const influence = Math.max(0, 1 - distance / 155)
          const force = influence * influence * 34
          x += (dx / distance) * force
          y += (dy / distance) * force
        }

        return { x, y, depth, perspective }
      })

      // Fine mesh lines connect nearby points to create a floating network structure.
      for (let first = 0; first < projected.length; first += 1) {
        for (let second = first + 1; second < projected.length; second += 1) {
          const a = projected[first]
          const b = projected[second]
          const distance = Math.hypot(a.x - b.x, a.y - b.y)
          if (distance < 78) {
            const opacity = (1 - distance / 78) * 0.27
            context.strokeStyle = `rgba(163, 78, 50, ${opacity})`
            context.lineWidth = 0.7
            context.beginPath()
            context.moveTo(a.x, a.y)
            context.lineTo(b.x, b.y)
            context.stroke()
          }
        }
      }

      // A soft central orbital ring reinforces the 3D depth without a static stock image.
      context.save()
      context.translate(width / 2, height / 2)
      context.rotate(-rotation * 0.7)
      context.strokeStyle = 'rgba(163, 78, 50, 0.18)'
      context.lineWidth = 1
      context.setLineDash([3, 8])
      context.beginPath()
      context.ellipse(0, 0, radius * 0.95, radius * 0.32, -0.22, 0, Math.PI * 2)
      context.stroke()
      context.setLineDash([])
      context.restore()

      projected.forEach((point, index) => {
        const depthAlpha = Math.max(0.28, Math.min(0.92, 0.58 + point.depth * 0.24))
        const size = Math.max(1.1, 2.2 * point.perspective)
        context.beginPath()
        context.fillStyle = `rgba(163, 78, 50, ${depthAlpha})`
        context.arc(point.x, point.y, size, 0, Math.PI * 2)
        context.fill()

        if (index % 13 === 0) {
          context.beginPath()
          context.fillStyle = 'rgba(224, 139, 101, 0.32)'
          context.arc(point.x, point.y, size * 3.2, 0, Math.PI * 2)
          context.fill()
        }
      })

      if (pulseStarted) {
        const elapsed = time - pulseStarted
        const progress = Math.min(1, elapsed / 720)
        if (progress < 1) {
          context.beginPath()
          context.strokeStyle = `rgba(163, 78, 50, ${(1 - progress) * 0.55})`
          context.lineWidth = 1.2
          context.arc(width / 2, height / 2, progress * radius * 1.35, 0, Math.PI * 2)
          context.stroke()
        } else {
          pulseStarted = 0
        }
      }

      if (!reducedMotion && visible) frame = window.requestAnimationFrame(draw)
    }

    const onPointerMove = (event) => {
      const bounds = canvas.getBoundingClientRect()
      pointer.x = event.clientX - bounds.left
      pointer.y = event.clientY - bounds.top
      pointer.active = true
      if (reducedMotion) draw(performance.now())
    }
    const onPointerLeave = () => {
      pointer.active = false
      if (reducedMotion) draw(performance.now())
    }
    const onPointerDown = () => {
      pulseStarted = performance.now()
      if (reducedMotion) draw(performance.now())
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !reducedMotion && !frame) frame = window.requestAnimationFrame(draw)
      if (!visible && frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
    })
    observer.observe(canvas)

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    canvas.addEventListener('pointermove', onPointerMove, { passive: true })
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('pointerdown', onPointerDown)
    resize()
    if (!reducedMotion && !frame) frame = window.requestAnimationFrame(draw)

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('pointerdown', onPointerDown)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={`cyber-particle-canvas ${className}`.trim()}
      aria-hidden="true"
    />
  )
}
