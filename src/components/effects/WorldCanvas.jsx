import { useEffect, useRef } from 'react'
import { openingShapes } from './openingShapes'
import { createPointWorld } from './pointWorld'
import './openingJourney.css'

export default function WorldCanvas() {
  const host = useRef(null)
  useEffect(() => {
    let disposed = false, release
    Promise.allSettled([
      document.fonts.load('700 100px "IBM Plex Sans Condensed"'),
      document.fonts.load('500 75px "IBM Plex Sans"'),
      document.fonts.load('700 49px "IBM Plex Mono"'),
    ]).then(() => {
      if (!disposed) {
        const compact = innerWidth <= 760 || (navigator.hardwareConcurrency || 8) <= 4
        release = createPointWorld(host.current, document.querySelector('main'), openingShapes(compact))
      }
    })
    return () => { disposed = true; release?.() }
  }, [])
  return <div className="world-canvas" aria-hidden="true"><div className="opening-surface" ref={host} /></div>
}
