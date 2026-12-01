import { Component, Suspense, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { navigation } from '../../data/navigation'
import { projects } from '../../data/projects'
import RouteEffects from './RouteEffects'

class RouteBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed
      ? <section className="editorial"><h1>Page could not load</h1><a href={this.props.url}>Reload this page</a></section>
      : this.props.children
  }
}

function Arrival({ location, ready }) {
  useLayoutEffect(() => ready(location), [location, ready])
  return null
}

function DestinationLabel({ title, phase }) {
  const label = useRef(null)
  useLayoutEffect(() => {
    const node = label.current
    node.textContent = title
    if (
      phase !== 'cover' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    let pass = 0
    const chars = '01·/'
    const timer = setInterval(() => {
      const prefix = Math.ceil(title.length * (++pass / 5))
      node.textContent =
        title.slice(0, prefix) +
        title
          .slice(prefix)
          .replace(/\S/g, (_, i) => chars[(i + pass) % chars.length])
      if (pass >= 5) clearInterval(timer)
    }, 35)
    return () => clearInterval(timer)
  }, [title, phase])
  return <b ref={label}>{title}</b>
}

// Keep rendering the last committed route until every column covers the viewport.
// Suspense commits Arrival with the destination, including on a cold chunk load.
export default function PageTransition({ children }) {
  const next = useLocation(),
    action = useNavigationType()
  const [shown, setShown] = useState(next),
    [phase, setPhase] = useState('idle')
  const timers = useRef([]),
    current = useRef(next),
    positions = useRef(new Map())
  const lastArrival = useRef(null),
    latest = useRef(next),
    stage = useRef('idle')
  const changeStage = (value) => {
    stage.current = value
    setPhase(value)
  }
  function cancel() {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => {
      history.scrollRestoration = previous
      cancel()
    }
  }, [])
  useLayoutEffect(() => {
    latest.current = next
    cancel()
    const old = current.current
    if (old.key === next.key) {
      changeStage('idle')
      return
    }
    positions.current.set(old.key, scrollY)
    if (positions.current.size > 80)
      positions.current.delete(positions.current.keys().next().value)
    const direct =
      old.pathname === next.pathname ||
      [old.pathname, next.pathname].includes('/recruiter') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    const commit = () => {
      current.current = next
      setShown(next)
    }
    if (direct) {
      changeStage('idle')
      commit()
      return
    }
    changeStage('cover')
    // Reveal the accessible loading state if a destination import stalls.
    timers.current.push(setTimeout(() => { if (stage.current === 'cover') changeStage('idle') }, 1400))
    timers.current.push(setTimeout(commit, innerWidth < 700 ? 215 : 330))
  }, [next])
  const ready = useCallback(
    (location) => {
      if (
        location.key !== latest.current.key ||
        lastArrival.current === location.key
      )
        return
      const initial = lastArrival.current === null
      lastArrival.current = location.key
      const target = document.getElementById(decodeHash(location.hash))
      if (target) target.scrollIntoView({ behavior: 'instant' })
      else
        window.scrollTo({
          top: action === 'POP' ? positions.current.get(location.key) || 0 : 0,
          behavior: 'instant',
        })
      if (!initial)
        document.getElementById('main')?.focus({ preventScroll: true })
      if (stage.current === 'cover') {
        changeStage('reveal')
        timers.current.push(
          setTimeout(() => changeStage('idle'), innerWidth < 700 ? 260 : 420),
        )
      }
    },
    [action],
  )
  const destination =
    navigation.find((n) => n.path === next.pathname)?.name ||
    projects.find((p) => next.pathname.endsWith('/' + p.slug))?.title ||
    'Portfolio'
  return (
    <div className="route-system" data-stage={phase}>
      <div className="route-surface" key={shown.pathname}>
        <Suspense
          fallback={
            <p role="status" className="editorial">
              Loading page
            </p>
          }
        >
          <RouteBoundary key={shown.key} url={shown.pathname + shown.search + shown.hash}>{children(shown)}</RouteBoundary>
          <RouteEffects pathname={shown.pathname} />
          <Arrival location={shown} ready={ready} />
        </Suspense>
      </div>
      <div className="route-curtain" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ '--i': i }} />
        ))}
        <DestinationLabel title={destination} phase={phase} />
      </div>
    </div>
  )
}
function decodeHash(hash) {
  try {
    return decodeURIComponent(hash.slice(1))
  } catch {
    return ''
  }
}
