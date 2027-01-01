import { useEffect, useRef } from 'react'
import { profile } from '../../data/profile'
import { createPointWorld } from './pointWorld'
import { openingShapes, introLines } from './openingShapes'
import './openingJourney.css'

export default function OpeningJourney() {
  const track = useRef(null)
  const surface = useRef(null)
  useEffect(() => {
    let disposed = false, release
    Promise.allSettled([
      document.fonts.load('700 100px "IBM Plex Sans Condensed"'),
      document.fonts.load('500 75px "IBM Plex Sans"'),
    ]).then(() => {
      if (disposed) return
      const compact = innerWidth <= 760 || (navigator.hardwareConcurrency || 8) <= 4
      release = createPointWorld(surface.current, track.current, openingShapes(compact))
    })
    return () => { disposed = true; release?.() }
  }, [])
  return <div className="opening-journey" ref={track}>
    <div className="opening-stage" aria-hidden="true"><div className="opening-surface" ref={surface} /></div>
    <section id="home" className="opening-panel" aria-labelledby="portfolio-name">
      <div className="opening-byline"><h1 id="portfolio-name">Rajavarman G.R.</h1><p>Cybersecurity Engineering</p>
        <p><a href={profile.github}>GitHub</a> · <a href={profile.linkedin}>LinkedIn</a></p>
      </div>
      <a className="opening-scroll" href="#intro">Scroll to explore ↓</a>
    </section>
    <section id="intro" className="opening-panel" aria-labelledby="intro-heading">
      <h2 className="opening-words" id="intro-heading">{introLines.map(line => <span key={line}>{line}{' '}</span>)}</h2>
    </section>
    <section id="descent" className="opening-panel" aria-labelledby="descent-title">
      <div className="opening-caption"><p>Network defence</p><h2 id="descent-title">From packet capture to investigation.</h2></div>
    </section>
    <div className="opening-notes"><p>Chennai, India</p><p>Network Security / OT Security<br />Security Engineering</p><a href="#skills">Explore my practice ↓</a></div>
  </div>
}
