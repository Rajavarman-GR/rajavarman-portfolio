import { memo, useEffect, useRef, useState } from 'react'
import { createParticleSimulation } from './particleSimulation'

function SignalField({
  variant = 0,
  interactive = false,
  config = undefined,
  className = '',
  onStateChange = undefined,
}) {
  const canvasRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const sim = createParticleSimulation(canvas, {
      variant,
      interactive,
      onStateChange,
      ...(config || {}),
    })

    return () => {
      sim?.destroy()
    }
  }, [variant, interactive, config, onStateChange])

  const canInteract = interactive && !reducedMotion

  return (
    <canvas
      ref={canvasRef}
      className={`signal-field${canInteract ? ' is-interactive' : ''}${className ? ` ${className}` : ''}`}
      data-preset={variant}
      tabIndex={canInteract ? 0 : undefined}
      role={canInteract ? 'button' : interactive ? 'img' : undefined}
      aria-label={interactive
        ? canInteract
          ? 'Interactive 3D particle topology. Click or press Space to disintegrate and reconstruct.'
          : 'Static particle topology. Interaction is disabled while reduced motion is enabled.'
        : undefined}
      aria-hidden={interactive ? undefined : 'true'}
      width="640"
      height="560"
    />
  )
}

export default memo(SignalField)
