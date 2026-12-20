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

export default function PageTransition({ children }) {
  const next = useLocation()
  const action = useNavigationType()
  const [shown, setShown] = useState(next)
  const [phase, setPhase] = useState('idle')
  const timers = useRef([])
  const current = useRef(next)
  const positions = useRef(new Map())
  const lastArrival = useRef(null)
  const latest = useRef(next)
  const stage = useRef('idle')

  const changeStage = (value) => {
    stage.current = value
    setPhase(value)
  }
  const cancel = () => {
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
    changeStage('fade-out')
    timers.current.push(setTimeout(commit, 90))
    timers.current.push(setTimeout(() => {
      if (stage.current === 'fade-out') changeStage('idle')
    }, 180))
  }, [next])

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
    if (stage.current === 'fade-out') {
      changeStage('fade-in')
      timers.current.push(setTimeout(() => changeStage('idle'), 90))
    }
  }, [action])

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
