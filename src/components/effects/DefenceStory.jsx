import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowDown, ArrowUpRight, RotateCcw } from 'lucide-react'
import { labScenes } from '../../data/labScenes'
import SentinelGrid from './SentinelGrid'

const total = labScenes.length
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Pinned section: scrolling moves through the lab scenes; each scene replays its own events. */
export default function DefenceStory() {
  const sectionRef = useRef(null)
  const sceneRef = useRef({ index: 0, start: 0 })
  const [active, setActive] = useState(0)
  const [clock, setClock] = useState(0)
  const scene = labScenes[active]

  const restart = () => { sceneRef.current.start = performance.now(); setClock(0) }

  useEffect(() => {
    const update = () => {
      const node = sectionRef.current
      if (!node) return
      const bounds = node.getBoundingClientRect()
      const travel = bounds.height - window.innerHeight
      const progress = travel > 0 ? Math.min(1, Math.max(0, -bounds.top / travel)) : 0
      node.style.setProperty('--story-progress', progress)
      const index = Math.min(total - 1, Math.floor(progress * total))
      // Hold the clock until the section actually reaches the top of the screen.
      if (index !== sceneRef.current.index || bounds.top > 0) {
        sceneRef.current.index = index
        sceneRef.current.start = performance.now()
        setActive(index)
        setClock(0)
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const timer = setInterval(() => {
      const { index, start } = sceneRef.current
      setClock(((performance.now() - start) / 1000) % labScenes[index].duration)
    }, 200)
    return () => {
      clearInterval(timer)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const goTo = (index) => {
    const node = sectionRef.current
    const travel = node.offsetHeight - window.innerHeight
    window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY + travel * ((index + 0.5) / total) })
  }
  const skip = () => {
    window.scrollTo({ top: sectionRef.current.getBoundingClientRect().bottom + window.scrollY })
  }
  const events = reducedMotion() ? scene.log : scene.log.filter((entry) => entry.at <= clock)

  return (
    <section ref={sectionRef} className="story" style={{ height: `${total * 70 + 100}vh` }} aria-label="IT/OT security lab walkthrough">
      <div className="story-pin">
        <SentinelGrid sceneRef={sceneRef} className="story-canvas" />
        <div className="story-head">
          <p className="story-kicker"><span className="status-pulse" /> Interactive walkthrough of my SD-WAN lab</p>
          <div className="story-head-actions">
            <span className="story-count">0{active + 1} / 0{total}</span>
            <button type="button" onClick={restart}><RotateCcw size={12} /> Replay</button>
            <button type="button" onClick={skip}>Skip <ArrowDown size={12} /></button>
          </div>
        </div>
        <div className="story-log">
          <p>Lab events (condensed)</p>
          <ol>
            {events.map((entry) => <li key={`${active}-${entry.text}`} className={`is-${entry.level.toLowerCase()}`}><b>{entry.level}</b> {entry.text}</li>)}
          </ol>
        </div>
        <div className="story-panel">
          <div key={active} className="story-copy">
            <p className="story-tag">{scene.tag}</p>
            <h2 className="font-display">{scene.title}</h2>
            <p>{scene.text}</p>
            <ul>{scene.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
          </div>
          <div className="story-controls">
            <div className="story-steps">
              {labScenes.map((item, index) => (
                <button key={item.tag} type="button" onClick={() => goTo(index)} aria-label={item.tag} aria-current={active === index ? 'step' : undefined}><span>{item.tag}</span></button>
              ))}
            </div>
            <Link to="/projects/sdwan-it-ot-security-lab" className="text-link">Open case study <ArrowUpRight size={15} /></Link>
          </div>
          <div className="story-bar" />
        </div>
      </div>
    </section>
  )
}
