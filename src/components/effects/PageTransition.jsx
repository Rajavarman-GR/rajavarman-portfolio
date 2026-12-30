import { Component, Suspense, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'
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

export default function PageTransition({ children, preload }) {
  const next = useLocation()
  const action = useNavigationType()
  const [shown, setShown] = useState(next)
  const [phase, setPhase] = useState('idle')
  const timer = useRef(0)
  const current = useRef(next)
  const positions = useRef(new Map())
  const lastArrival = useRef(null)
  const latest = useRef(next)
  useLayoutEffect(() => {
    const previous = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => {
      history.scrollRestoration = previous
      clearTimeout(timer.current)
    }
  }, [])

  useLayoutEffect(() => {
    latest.current = next
    const old = current.current
    if (old.key === next.key) return
    let active = true
    const commit = () => {
      if (!active) return
      positions.current.set(old.key, scrollY)
      if (positions.current.size > 80)
        positions.current.delete(positions.current.keys().next().value)

      clearTimeout(timer.current)
      const warp = old.pathname !== next.pathname &&
        !matchMedia('(prefers-reduced-motion: reduce)').matches
      setPhase(warp ? next.key : 'idle')
      if (warp) {
        window.dispatchEvent(new Event('portfolio:route-warp'))
        timer.current = setTimeout(() => setPhase('idle'), 720)
      }
      current.current = next
      setShown(next)
    }
    const pending = preload(next.pathname)
    if (pending) pending.then(commit, commit)
    else commit()
    return () => { active = false }
  }, [next, preload])

  const ready = useCallback((location) => {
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
  }, [action])

  return (
    <div className="route-system" data-stage={phase === 'idle' ? 'idle' : 'warp'}>
      {phase !== 'idle' && <div key={phase} className="route-warp" aria-hidden="true" />}
      <div className="route-surface" key={shown.pathname}>
        <Suspense fallback={null}>
          <RouteBoundary key={shown.key} url={shown.pathname + shown.search + shown.hash}>
            {children(shown)}
          </RouteBoundary>
          <RouteEffects pathname={shown.pathname} />
          <Arrival location={shown} ready={ready} />
        </Suspense>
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
