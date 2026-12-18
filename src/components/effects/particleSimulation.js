/**
 * Real-time computational ASCII topographic particle simulation.
 * Renders folded, flowing iso-contour ribbons using a pre-baked Canvas 2D glyph atlas
 * with frame-rate-independent 3D/pseudo-3D spring physics, pointer distortion, and click disintegration.
 */

export const PARTICLE_STATES = {
  IDLE: 'IDLE',
  DISTURBED: 'DISTURBED',
  DISPERSED: 'DISPERSED',
  RECONSTRUCTING: 'RECONSTRUCTING',
}

const ASCII_GLYPHS = ['.', '+', '*', ':', ';', '#', '@', '0', '1']

export const DEFAULT_PARTICLE_CONFIG = {
  particleCount: 3000,
  mobileParticleCount: 950,
  particleSize: 10.2,
  rotationSpeed: 0.045,
  repulsionRadius: 115,
  repulsionStrength: 720,
  impulseStrength: 560,
  turbulence: 85,
  springStrength: 18,
  damping: 4.2,
  reconstructionSpeed: 1.0,
  focalLength: 560,
  quality: 'auto', // 'auto' | 'high' | 'medium' | 'low'
  // Antique gold, warm ivory, sage green, muted olive
  palette: ['#C7BC8B', '#E5E5DB', '#B7CDB0', '#8A9380'],
  timings: {
    impulseEnd: 0.25,
    dispersionEnd: 0.85,
    decelerationEnd: 1.2,
    reconstructionEnd: 2.55,
    stabilizeEnd: 3.0,
  },
}

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / Math.max(0.0001, edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * Generates deterministic 3D coordinates for a sculptural folded topographic contour field.
 * ~92% of particles form concentric folded iso-contour rings; ~8% form a sparse upper-right field.
 */
function generateTargetPoint(variant, index, count) {
  const tau = Math.PI * 2
  const u = (index + 0.5) / count

  if (variant === 1) {
    // Segmented IT/OT dual-contour clusters
    const cluster = index % 2 === 0 ? -0.42 : 0.42
    const ring = (index % 7) / 6
    const angle = u * tau * 9
    const r = 0.08 + ring * 0.28 + 0.04 * Math.sin(angle * 3)
    return [
      cluster + r * Math.cos(angle),
      r * Math.sin(angle) * 0.85,
      Math.cos(angle * 2 + ring * 3) * 0.14,
    ]
  }

  if (variant === 2) {
    // Layered packet-stream wave contours
    const cols = Math.max(16, Math.round(Math.sqrt(count * 1.4)))
    const rows = Math.max(10, Math.ceil(count / cols))
    const col = index % cols
    const row = Math.floor(index / cols)
    const nx = (col / Math.max(1, cols - 1)) * 2 - 1
    const nz = (row / Math.max(1, rows - 1)) * 2 - 1
    const wave = Math.sin(nx * 3.2 + nz * 1.6) * 0.2 + Math.cos(nz * 2.6) * 0.12
    return [nx * 0.78, wave, nz * 0.55]
  }

  // Upper-right sparse atmospheric scatter (matching reference silhouette)
  if (u > 0.945) {
    const k = (u - 0.945) / 0.055
    const sx = -0.05 + (((index * 97) % 1000) / 1000) * 0.95
    const sy = -0.88 + (((index * 173) % 1000) / 1000) * 0.45
    const sz = (k - 0.5) * 0.3
    return [sx, sy, sz]
  }

  // Primary folded topographic contour rings (18 nested iso-contour levels for coherent density)
  const rings = 18
  const ringIdx = index % rings
  const ringNorm = (ringIdx + 0.5) / rings
  const ptsPerRing = Math.max(1, Math.floor((count * 0.945) / rings))
  const posInRing = Math.floor(index / rings) % ptsPerRing
  const theta = (posInRing / ptsPerRing) * tau

  // Asymmetric folded saddle/ridge envelope matching the reference silhouette
  const baseR = 0.11 + ringNorm * 0.78
  const fold1 = 0.25 * Math.cos(2 * theta - 0.65) * (0.35 + ringNorm * 0.65)
  const fold2 = 0.14 * Math.sin(3 * theta + 0.9) * ringNorm
  const pinch = 1.0 - 0.18 * Math.sin(theta + 0.4)
  const r = baseR * pinch + fold1 + fold2

  // Tilted/sheared organic contour plane
  const rawX = r * Math.cos(theta) * 0.92
  const rawY = r * Math.sin(theta) * 0.82
  const x = rawX * 0.92 - rawY * 0.22 + 0.04
  const y = rawX * 0.18 + rawY * 0.92 + 0.06
  // 3D elevation creates natural topographic depth
  const z =
    (1 - ringNorm) * 0.32 +
    0.16 * Math.sin(2 * theta - 0.4) -
    0.08 * Math.cos(3 * theta)

  return [x, y, z]
}

export function createParticleSimulation(canvas, userConfig = {}) {
  const ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return null

  const config = {
    ...DEFAULT_PARTICLE_CONFIG,
    ...userConfig,
    timings: { ...DEFAULT_PARTICLE_CONFIG.timings, ...(userConfig.timings || {}) },
  }

  // Pre-render crisp ASCII glyph atlas (glyphs x palette colors)
  const tile = 32
  const atlas = document.createElement('canvas')
  atlas.width = ASCII_GLYPHS.length * tile
  atlas.height = config.palette.length * tile
  const atlasCtx = atlas.getContext('2d')
  if (!atlasCtx) return null

  function buildAtlas() {
    atlasCtx.clearRect(0, 0, atlas.width, atlas.height)
    atlasCtx.font = '700 22px "IBM Plex Mono", ui-monospace, monospace'
    atlasCtx.textAlign = 'center'
    atlasCtx.textBaseline = 'middle'
    config.palette.forEach((ink, row) => {
      atlasCtx.fillStyle = ink
      ASCII_GLYPHS.forEach((glyph, col) => {
        atlasCtx.fillText(glyph, col * tile + tile * 0.5, row * tile + tile * 0.5)
      })
    })
  }
  buildAtlas()

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

  let width = 0
  let height = 0
  let dpr = 1
  let scaleFactor = 220
  let activeCount = 0
  let maxCount = 0

  let hx, hy, hz
  let x, y, z
  let vx, vy, vz
  let mass, baseSize, baseAlpha, phase, freq, colorIdx, glyphIdx
  let order, projX, projY, projScale, projDepth

  let state = PARTICLE_STATES.IDLE
  let rotY = -0.18
  let rotX = 0.16
  let pointerX = -9999
  let pointerY = -9999
  let pointerActive = false
  let pointerSpeed = 0

  let clickOriginX = 0
  let clickOriginY = 0
  let burstAge = 0
  let isBursting = false

  let rafId = 0
  let lastTime = 0
  let visible = false
  let alive = true
  let qualityScale = 1
  let frameTimeAccum = 0
  let frameTimeSamples = 0

  function setState(next) {
    if (state !== next) {
      state = next
      canvas.dataset.state = state
      if (typeof config.onStateChange === 'function') {
        config.onStateChange(state)
      }
    }
  }
  canvas.dataset.state = state

  function computeTargetCount() {
    const isMobile = window.innerWidth < 768
    const base = isMobile ? config.mobileParticleCount : config.particleCount
    const cores = navigator.hardwareConcurrency || 4
    const hwFactor = cores <= 4 ? 0.8 : 1
    let qFactor = qualityScale
    if (config.quality === 'high') qFactor = 1.25
    else if (config.quality === 'medium') qFactor = 0.75
    else if (config.quality === 'low') qFactor = 0.45

    return Math.max(260, Math.min(4000, Math.round(base * hwFactor * qFactor)))
  }

  function allocateParticles(count) {
    maxCount = count
    activeCount = count
    hx = new Float32Array(count)
    hy = new Float32Array(count)
    hz = new Float32Array(count)
    x = new Float32Array(count)
    y = new Float32Array(count)
    z = new Float32Array(count)
    vx = new Float32Array(count)
    vy = new Float32Array(count)
    vz = new Float32Array(count)
    mass = new Float32Array(count)
    baseSize = new Float32Array(count)
    baseAlpha = new Float32Array(count)
    phase = new Float32Array(count)
    freq = new Float32Array(count)
    colorIdx = new Uint8Array(count)
    glyphIdx = new Uint8Array(count)

    order = new Int32Array(count)
    projX = new Float32Array(count)
    projY = new Float32Array(count)
    projScale = new Float32Array(count)
    projDepth = new Float32Array(count)

    const variant = config.variant || 0
    for (let i = 0; i < count; i++) {
      const [tx, ty, tz] = generateTargetPoint(variant, i, count)
      hx[i] = tx
      hy[i] = ty
      hz[i] = tz
      x[i] = tx
      y[i] = ty
      z[i] = tz
      vx[i] = 0
      vy[i] = 0
      vz[i] = 0
      mass[i] = 0.75 + ((i * 37) % 100) / 140
      baseSize[i] = 0.82 + ((i * 53) % 100) / 160
      baseAlpha[i] = 0.7 + ((i * 29) % 100) / 340
      phase[i] = ((i * 19) % 628) / 100
      freq[i] = 0.55 + ((i * 41) % 100) / 160

      const u = (i + 0.5) / count
      if (u > 0.945) {
        // Upper-right scatter: muted sage & olive '+' and '.'
        colorIdx[i] = i % 2 === 0 ? 2 : 3
        glyphIdx[i] = i % 3 === 0 ? 0 : 1
        baseAlpha[i] = 0.45 + ((i * 17) % 100) / 260
      } else {
        // Contour ridges: antique gold, warm ivory, sage green
        const ringBand = i % 18
        if (ringBand % 3 === 0) {
          colorIdx[i] = 0 // antique gold
          glyphIdx[i] = (i * 5) % ASCII_GLYPHS.length
        } else if (ringBand % 4 === 0) {
          colorIdx[i] = 1 // warm ivory
          glyphIdx[i] = (i * 3 + 2) % ASCII_GLYPHS.length
        } else {
          colorIdx[i] = 2 // sage green
          glyphIdx[i] = (i * 7) % ASCII_GLYPHS.length
        }
      }
      order[i] = i
    }
  }

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return

    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    scaleFactor = Math.min(width, height) * 0.54

    const desired = computeTargetCount()
    if (desired !== maxCount) {
      allocateParticles(desired)
    }
    if (reducedMotionQuery.matches) {
      stepPhysics(0.016, 0)
      renderFrame()
    } else {
      schedule()
    }
  }

  function triggerDisintegration(clientX, clientY) {
    if (reducedMotionQuery.matches || !width || !height) return

    const rect = canvas.getBoundingClientRect()
    const lx = clientX !== undefined ? clientX - rect.left : width * 0.5
    const ly = clientY !== undefined ? clientY - rect.top : height * 0.5
    clickOriginX = (lx - width * 0.5) / Math.max(1, scaleFactor)
    clickOriginY = (ly - height * 0.5) / Math.max(1, scaleFactor)

    burstAge = 0
    isBursting = true
    setState(PARTICLE_STATES.DISPERSED)

    const cosY = Math.cos(rotY)
    const sinY = Math.sin(rotY)
    const cosX = Math.cos(rotX)
    const sinX = Math.sin(rotX)

    const strength = (config.impulseStrength / 255) * (0.9 + Math.min(0.4, pointerSpeed * 0.01))

    for (let i = 0; i < activeCount; i++) {
      const rx = x[i] * cosY - z[i] * sinY
      const rz1 = x[i] * sinY + z[i] * cosY
      const ry = y[i] * cosX - rz1 * sinX

      const dx = rx - clickOriginX
      const dy = ry - clickOriginY
      const dist = Math.hypot(dx, dy) + 0.08
      const proximity = Math.exp(-dist * 1.1)
      const inv = 1 / dist

      const swirlAngle = phase[i] * 2.1
      const impulse = (strength * (0.45 + 0.95 * proximity)) / mass[i]

      vx[i] = clamp(
        vx[i] * 0.35 + (dx * inv * 0.85 + Math.cos(swirlAngle) * 0.55) * impulse,
        -4.5,
        4.5,
      )
      vy[i] = clamp(
        vy[i] * 0.35 + (dy * inv * 0.85 + Math.sin(swirlAngle) * 0.55) * impulse,
        -4.5,
        4.5,
      )
      vz[i] = clamp(
        vz[i] * 0.35 + Math.sin(phase[i] * 3.7) * 0.95 * impulse,
        -4.5,
        4.5,
      )
    }

    schedule()
  }

  function stepPhysics(dt, timeSec) {
    const { timings } = config
    let burstSpringFactor = 1.0
    let burstTurbFactor = 0.0
    let burstDampFactor = config.damping

    if (isBursting) {
      burstAge += dt
      if (burstAge < timings.impulseEnd) {
        burstSpringFactor = 0.0
        burstTurbFactor = 1.0
        burstDampFactor = 1.2
        setState(PARTICLE_STATES.DISPERSED)
      } else if (burstAge < timings.dispersionEnd) {
        burstSpringFactor = 0.02
        burstTurbFactor = 0.85
        burstDampFactor = 1.65
        setState(PARTICLE_STATES.DISPERSED)
      } else if (burstAge < timings.decelerationEnd) {
        const t = smoothstep(timings.dispersionEnd, timings.decelerationEnd, burstAge)
        burstSpringFactor = 0.04 + t * 0.22
        burstTurbFactor = 0.85 * (1 - t)
        burstDampFactor = 1.65 + t * 2.2
        setState(PARTICLE_STATES.RECONSTRUCTING)
      } else if (burstAge < timings.reconstructionEnd) {
        const t = smoothstep(timings.decelerationEnd, timings.reconstructionEnd, burstAge)
        burstSpringFactor = (0.26 + t * 1.15) * config.reconstructionSpeed
        burstTurbFactor = 0.08 * (1 - t)
        burstDampFactor = config.damping * (1.05 + 0.2 * t)
        setState(PARTICLE_STATES.RECONSTRUCTING)
      } else if (burstAge < timings.stabilizeEnd) {
        burstSpringFactor = 1.35 * config.reconstructionSpeed
        burstTurbFactor = 0
        burstDampFactor = config.damping * 1.25
        setState(PARTICLE_STATES.RECONSTRUCTING)
      } else {
        isBursting = false
        setState(PARTICLE_STATES.IDLE)
      }
    }

    // Gentle organic contour sway rather than spinning wildly
    if (!reducedMotionQuery.matches) {
      rotY = -0.18 + Math.sin(timeSec * config.rotationSpeed * 3.0) * 0.14
      rotX = 0.16 + Math.cos(timeSec * config.rotationSpeed * 2.2) * 0.07
    }

    const cosY = Math.cos(rotY)
    const sinY = Math.sin(rotY)
    const cosX = Math.cos(rotX)
    const sinX = Math.sin(rotX)

    const halfW = width * 0.5
    const halfH = height * 0.5
    const focal = config.focalLength
    const repRad = config.repulsionRadius
    const repForce = config.repulsionStrength / Math.max(1, scaleFactor)
    const turbScale = (config.turbulence / 260) * burstTurbFactor
    const springK = config.springStrength * burstSpringFactor
    const dampMul = Math.exp(-burstDampFactor * dt)

    let anyDisturbed = false

    for (let i = 0; i < activeCount; i++) {
      const pPhase = phase[i] + timeSec * freq[i] * 0.85
      const drift = reducedMotionQuery.matches ? 0 : 0.013
      const thx = hx[i] + Math.sin(pPhase) * drift
      const thy = hy[i] + Math.cos(pPhase * 0.85) * drift
      const thz = hz[i] + Math.sin(pPhase * 0.7 + 1.2) * drift

      let fx = (thx - x[i]) * springK
      let fy = (thy - y[i]) * springK
      let fz = (thz - z[i]) * springK

      if (turbScale > 0.001) {
        fx += Math.sin(y[i] * 4.5 + timeSec * 3.1 + phase[i]) * turbScale
        fy += Math.cos(z[i] * 4.5 - timeSec * 2.7 + phase[i]) * turbScale
        fz += Math.sin(x[i] * 4.5 + timeSec * 2.9 - phase[i]) * turbScale
      }

      const rx = x[i] * cosY - z[i] * sinY
      const rz1 = x[i] * sinY + z[i] * cosY
      const ry = y[i] * cosX - rz1 * sinX
      const rz = y[i] * sinX + rz1 * cosX

      const zCam = rz * scaleFactor
      const persp = focal / Math.max(90, focal + zCam)
      const sx = halfW + rx * scaleFactor * persp
      const sy = halfH + ry * scaleFactor * persp

      projX[i] = sx
      projY[i] = sy
      projScale[i] = persp
      projDepth[i] = rz

      if (pointerActive && !reducedMotionQuery.matches) {
        const dx = sx - pointerX
        const dy = sy - pointerY
        const dist = Math.hypot(dx, dy)
        if (dist < repRad) {
          anyDisturbed = true
          const falloff = 1 - dist / repRad
          const push = (falloff * falloff * repForce) / mass[i]
          const inv = 1 / Math.max(1, dist)
          const pushX = (dx * inv - (dy * inv) * 0.25) * push
          const pushY = (dy * inv + (dx * inv) * 0.25) * push

          const ux = pushX
          const uy = pushY * cosX
          const uz = -pushY * sinX
          fx += ux * cosY + uz * sinY
          fy += uy
          fz += -ux * sinY + uz * cosY - falloff * 0.5
        }
      }

      const invMass = 1 / mass[i]
      vx[i] = clamp((vx[i] + fx * invMass * dt) * dampMul, -5.0, 5.0)
      vy[i] = clamp((vy[i] + fy * invMass * dt) * dampMul, -5.0, 5.0)
      vz[i] = clamp((vz[i] + fz * invMass * dt) * dampMul, -5.0, 5.0)

      x[i] += vx[i] * dt
      y[i] += vy[i] * dt
      z[i] += vz[i] * dt

      if (!isBursting && !anyDisturbed) {
        const disp = Math.abs(x[i] - thx) + Math.abs(y[i] - thy) + Math.abs(z[i] - thz)
        if (disp > 0.035) anyDisturbed = true
      }
    }

    if (!isBursting) {
      setState(anyDisturbed ? PARTICLE_STATES.DISTURBED : PARTICLE_STATES.IDLE)
    }
  }

  function renderFrame() {
    if (!width || !height) return

    ctx.clearRect(0, 0, width, height)
    order.sort((a, b) => projDepth[b] - projDepth[a])

    const basePx = Math.min(13, Math.max(8, (width / 500) * config.particleSize))

    for (let k = 0; k < activeCount; k++) {
      const i = order[k]
      const sx = projX[i]
      const sy = projY[i]
      if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue

      const persp = projScale[i]
      const depthNorm = clamp(0.78 - projDepth[i] * 0.42, 0.48, 1.18)
      const size = basePx * baseSize[i] * persp * (0.82 + depthNorm * 0.25)
      const alpha = clamp(baseAlpha[i] * depthNorm, 0.34, 0.98)

      ctx.globalAlpha = alpha
      ctx.drawImage(
        atlas,
        glyphIdx[i] * tile,
        colorIdx[i] * tile,
        tile,
        tile,
        sx - size * 0.5,
        sy - size * 0.5,
        size,
        size,
      )
    }
    ctx.globalAlpha = 1
  }

  function tick(now) {
    rafId = 0
    if (!alive || !visible || document.hidden) return

    const rawDt = lastTime ? (now - lastTime) / 1000 : 0.0167
    lastTime = now
    const dt = clamp(rawDt, 0.004, 0.045)

    if (config.quality === 'auto' && rawDt > 0) {
      frameTimeAccum += rawDt * 1000
      frameTimeSamples++
      if (frameTimeSamples >= 30) {
        const avgMs = frameTimeAccum / frameTimeSamples
        if (avgMs > 28 && activeCount > 450) {
          activeCount = Math.max(400, Math.round(activeCount * 0.78))
          qualityScale *= 0.78
        }
        frameTimeAccum = 0
        frameTimeSamples = 0
      }
    }

    const timeSec = now / 1000
    stepPhysics(dt, timeSec)
    renderFrame()
    pointerSpeed *= 0.85

    if (!reducedMotionQuery.matches) {
      schedule()
    }
  }

  function schedule() {
    if (alive && visible && !document.hidden && !rafId) {
      rafId = requestAnimationFrame(tick)
    }
  }

  function handlePointerMove(e) {
    if (!visible || reducedMotionQuery.matches) return
    if (e.pointerType === 'touch') return
    const rect = canvas.getBoundingClientRect()
    const lx = e.clientX - rect.left
    const ly = e.clientY - rect.top
    if (lx < 0 || ly < 0 || lx > width || ly > height) {
      pointerActive = false
      pointerX = -9999
      pointerY = -9999
      return
    }
    pointerSpeed = pointerActive ? Math.min(60, Math.hypot(lx - pointerX, ly - pointerY)) : 0
    pointerX = lx
    pointerY = ly
    pointerActive = true
  }

  function handlePointerLeave() {
    pointerActive = false
    pointerX = -9999
    pointerY = -9999
    pointerSpeed = 0
  }

  function handlePointerDown(e) {
    if (!config.interactive) return
    if (e.button !== undefined && e.button !== 0 && e.pointerType !== 'touch') return
    triggerDisintegration(e.clientX, e.clientY)
  }

  function handleKeyDown(e) {
    if (!config.interactive) return
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      triggerDisintegration()
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
      lastTime = 0
    } else if (visible) {
      lastTime = 0
      schedule()
    }
  }

  function handleMotionChange() {
    if (reducedMotionQuery.matches) {
      isBursting = false
      pointerActive = false
      for (let i = 0; i < activeCount; i++) {
        x[i] = hx[i]
        y[i] = hy[i]
        z[i] = hz[i]
        vx[i] = vy[i] = vz[i] = 0
      }
      setState(PARTICLE_STATES.IDLE)
      stepPhysics(0.016, 0)
      renderFrame()
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    } else {
      lastTime = 0
      schedule()
    }
  }

  const abort = new AbortController()
  const opts = { signal: abort.signal, passive: true }

  window.addEventListener('pointermove', handlePointerMove, opts)
  window.addEventListener('blur', handlePointerLeave, opts)
  document.documentElement.addEventListener('pointerleave', handlePointerLeave, opts)
  document.addEventListener('visibilitychange', handleVisibilityChange, opts)
  reducedMotionQuery.addEventListener('change', handleMotionChange, opts)
  finePointerQuery.addEventListener('change', handlePointerLeave, opts)

  if (config.interactive) {
    canvas.addEventListener('pointerdown', handlePointerDown, opts)
    canvas.addEventListener('keydown', handleKeyDown, { signal: abort.signal })
  }

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)

  const intersectionObserver = new IntersectionObserver(
    ([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible) {
        lastTime = 0
        if (reducedMotionQuery.matches) {
          stepPhysics(0.016, 0)
          renderFrame()
        } else {
          schedule()
        }
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId)
          rafId = 0
        }
        handlePointerLeave()
      }
    },
    { threshold: 0.02 },
  )
  intersectionObserver.observe(canvas)

  document.fonts.ready.then(() => {
    if (alive) {
      buildAtlas()
      if (reducedMotionQuery.matches) renderFrame()
      else schedule()
    }
  })

  resize()
  stepPhysics(0.016, 0)
  renderFrame()

  return {
    triggerDisintegration,
    getState: () => state,
    getParticleCount: () => activeCount,
    destroy: () => {
      alive = false
      abort.abort()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    },
  }
}
