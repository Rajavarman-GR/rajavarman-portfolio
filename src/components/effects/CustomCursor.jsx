import { useEffect, useRef } from 'react'

/** Desktop-only cursor treatment. Touch and reduced-motion users keep the native cursor. */
export default function CustomCursor() {
  const dotRef = useRef(null)
  const glowRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const root = document.documentElement
    const enabled=()=>finePointer.matches && !reducedMotion.matches
    const preference=()=>{root.classList.toggle('has-custom-cursor',enabled());leave()}


    let frame = 0
    let glowX = 0, glowY = 0, targetX = 0, targetY = 0
    const render = () => {
      glowX += (targetX - glowX) * .23
      glowY += (targetY - glowY) * .23
      glowRef.current?.style.setProperty('transform', `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`)
      frame = Math.hypot(glowX - targetX, glowY - targetY) > .25 ? requestAnimationFrame(render) : 0
    }
    const move = (event) => {
      if(!enabled() || event.pointerType==='touch') return
      if (!root.classList.contains('cursor-visible')) { glowX = event.clientX; glowY = event.clientY }
      targetX = event.clientX; targetY = event.clientY
      if (!frame) frame = requestAnimationFrame(render)
      root.classList.add('cursor-visible')
      const x = `${event.clientX}px`
      const y = `${event.clientY}px`
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}, ${y}, 0) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${x}, ${y}, 0) translate(-50%, -50%)`
      }

      const interactive = event.target?.closest?.('a, button, [role="button"], input, textarea, select, summary')
      root.classList.toggle('cursor-on-interactive', Boolean(interactive))
    }

    const leave = () => {cancelAnimationFrame(frame); frame = 0; root.classList.remove('cursor-on-interactive', 'cursor-visible','cursor-pressed')}
    const down = () => enabled() && root.classList.add('cursor-pressed')
    const up = () => root.classList.remove('cursor-pressed')

    preference()
    finePointer.addEventListener('change',preference)
    reducedMotion.addEventListener('change',preference)
    window.addEventListener('blur',leave)
    window.addEventListener('pointercancel',leave)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)

    return () => {
      cancelAnimationFrame(frame)
      finePointer.removeEventListener('change',preference)
      reducedMotion.removeEventListener('change',preference)
      window.removeEventListener('blur',leave)
      window.removeEventListener('pointercancel',leave)
      delete root.dataset.cursor
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
      root.classList.remove('has-custom-cursor', 'cursor-on-interactive', 'cursor-pressed', 'cursor-visible')
    }
  }, [])

  return (
    <div className="custom-cursor-layer" aria-hidden="true">
      <span ref={glowRef} className="cursor-glow" />
      <span ref={ringRef} className="custom-cursor-ring" />
      <span ref={dotRef} className="custom-cursor-dot" />
    </div>
  )
}
