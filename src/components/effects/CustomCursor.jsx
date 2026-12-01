import { useEffect, useRef } from 'react'

/** Desktop-only cursor treatment. Touch and reduced-motion users keep the native cursor. */
export default function CustomCursor() {
  const dotRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!finePointer.matches || reducedMotion.matches) return undefined

    const root = document.documentElement
    root.classList.add('has-custom-cursor')

    let magnet=null
    const resetMagnet=()=>{magnet?.style.removeProperty("--mag-x");magnet?.style.removeProperty("--mag-y");magnet=null}
    const move = (event) => {
      root.classList.add('cursor-visible')
      const x = `${event.clientX}px`
      const y = `${event.clientY}px`
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}, ${y}, 0) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${x}, ${y}, 0) translate(-50%, -50%)`
      }

      const target=event.target
      root.dataset.cursor=target.closest?.('[draggable="true"]')?'drag':target.closest?.('.portfolio-signature-visual')?'View':target.closest?.('img')?'Inspect':target.closest?.('canvas')?'Explore':target.closest?.('a[href*="insights"]')?'Read':'default'
      if(ringRef.current) ringRef.current.textContent=root.dataset.cursor==='default'?'':root.dataset.cursor
      const hero=target.closest?.('.portfolio-intro')
      if(hero) {
        const rect=hero.getBoundingClientRect()
        hero.style.setProperty('--signal-x', ((event.clientX-rect.left)/rect.width-.5)*12+'px')
        hero.style.setProperty('--signal-y', ((event.clientY-rect.top)/rect.height-.5)*8+'px')
      }
      const button=target.closest?.('.portfolio-intro-actions a')
      if(button!==magnet){resetMagnet();magnet=button}
      if(button){
        const box=button.getBoundingClientRect()
        button.style.setProperty('--mag-x',((event.clientX-box.left)/box.width-.5)*5+'px')
        button.style.setProperty('--mag-y',((event.clientY-box.top)/box.height-.5)*5+'px')
      }
      const interactive = event.target?.closest?.('a, button, [role="button"], input, textarea, select, summary')
      root.classList.toggle('cursor-on-interactive', Boolean(interactive))
    }

    const leave = () => root.classList.remove('cursor-on-interactive', 'cursor-visible')
    const down = () => root.classList.add('cursor-pressed')
    const up = () => root.classList.remove('cursor-pressed')

    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)

    return () => {
      resetMagnet()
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
      <span ref={ringRef} className="custom-cursor-ring" />
      <span ref={dotRef} className="custom-cursor-dot" />
    </div>
  )
}
