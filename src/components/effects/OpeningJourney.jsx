import { profile } from '../../data/profile'
import { introLines } from './openingShapes'

export default function OpeningJourney() {
  return <>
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
  </>
}
