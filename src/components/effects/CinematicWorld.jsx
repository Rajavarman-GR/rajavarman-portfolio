import { useEffect, useRef, useState } from 'react'
import { initialTier, sceneQuality } from '../../data/sceneQuality'
import { chapters } from '../../data/cinematicChapters'

export default function CinematicWorld() {
  const host = useRef(null),
    nav = useRef(null)
  const [active, setActive] = useState(0)
  const [preference, setPreference] = useState(() => {
    try {
      const value = localStorage.getItem('world-quality')
      return Object.hasOwn(sceneQuality, value) ? value : 'auto'
    } catch {
      return 'auto'
    }
  })
  const [automatic, setAutomatic] = useState(initialTier)
  const tier = preference === 'auto' ? automatic : preference
  function selectQuality(event) {
    const value = event.target.value
    setPreference(value)
    if (value === 'auto') setAutomatic(initialTier())
    try {
      localStorage.setItem('world-quality', value)
    } catch {
      /* Storage is optional. */
    }
  }
  useEffect(() => {
    const root = host.current.closest('.portfolio-home'),
      surface = host.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false,
      destroy,
      generation = 0,
      bounds = [],
      raf = 0
    const anchors = chapters.map((c) => root.querySelector('#' + c.id))
    const measure = () => {
      if (!root.isConnected) return
      bounds = anchors.map((node) => node.getBoundingClientRect().top + scrollY)
      update()
    }
    function update() {
      const y = scrollY + innerHeight * 0.18
      let index = 0
      while (index < bounds.length - 1 && y >= bounds[index + 1]) index++
      if (surface.dataset.chapter !== chapters[index].id) setActive(index)
      const end =
        bounds[index + 1] ??
        root.getBoundingClientRect().bottom + scrollY - innerHeight * 0.45
      const within = Math.min(
        1,
        Math.max(0, (y - bounds[index]) / Math.max(1, end - bounds[index])),
      )
      nav.current?.style.setProperty(
        '--progress',
        (index + within) / chapters.length,
      )
      surface.dataset.chapter = chapters[index].id
    }
    function scroll() {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0
          update()
        })
    }
    async function load() {
      const token = ++generation
      destroy?.()
      destroy = null
      surface.dataset.ready = 'false'
      if (motion.matches) return
      try {
        const { mountWorld } = await import('./worldScene')
        if (disposed || token !== generation) return
        destroy = mountWorld(surface, root, tier, () => {
          if (preference === 'auto')
            setAutomatic(tier === 'high' ? 'balanced' : 'performance')
        })
      } catch {
        surface.dataset.ready = 'false'
      }
    }
    measure()
    // Compiling GPU programs must not hold up the incoming route wipe.
    const route = root.closest('.route-system')
    const arrival = new MutationObserver(() => {
      if (route.dataset.stage === 'idle') {
        arrival.disconnect()
        load()
      }
    })
    if (route && route.dataset.stage !== 'idle') {
      arrival.observe(route, {
        attributes: true,
        attributeFilter: ['data-stage'],
      })
    } else {
      load()
    }
    const resize = new ResizeObserver(measure)
    resize.observe(root)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', measure)
    motion.addEventListener('change', load)
    return () => {
      disposed = true
      destroy?.()
      arrival.disconnect()
      resize.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', measure)
      motion.removeEventListener('change', load)
    }
  }, [tier, preference])
  return (
    <>
      <div ref={host} className="cinema-world" aria-hidden="true">
        <div className="world-still" />
      </div>
      <label className="world-quality">
        Visual quality{' '}
        <select value={preference} onChange={selectQuality}>
          <option value="auto">Auto ({tier})</option>
          <option value="high">High</option>
          <option value="balanced">Balanced</option>
          <option value="performance">Performance</option>
        </select>
      </label>
      <nav className="chapter-rail" ref={nav} aria-label="Homepage chapters">
        {chapters.map((c, i) => (
          <a
            key={c.id}
            href={'#' + c.id}
            aria-current={i === active ? 'location' : undefined}
            aria-label={c.label}
          >
            <span>{String(i + 1).padStart(2, '0')}</span>
            <b>{c.label}</b>
          </a>
        ))}
      </nav>
    </>
  )
}
