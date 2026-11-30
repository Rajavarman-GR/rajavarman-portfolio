import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowUpRight } from 'lucide-react'
import SentinelGrid from './SentinelGrid'

const stages = [
  { tag: 'SEGMENT', title: 'Separate IT from OT.', text: 'Default-deny firewall rules prevent direct IT-to-OT communication.' },
  { tag: 'FAILOVER', title: 'Keep the branch connected.', text: 'When the primary WAN path fails, a controller moves traffic to the backup and fails back on recovery.' },
  { tag: 'ATTACK', title: 'Simulate the threat.', text: 'Link flooding, ARP spoofing and rogue-gateway scenarios are run inside the isolated lab.' },
  { tag: 'DETECT', title: 'Detect and respond.', text: 'Each scenario has a detector. Flood sources can be blocked automatically; ARP and rogue-gateway events raise alerts.' },
]

/** Pinned section: scrolling moves the camera and advances the four lab stages. */
export default function DefenceStory() {
  const sectionRef = useRef(null)
  const progressRef = useRef(0)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const update = () => {
      const node = sectionRef.current
      if (!node) return
      const bounds = node.getBoundingClientRect()
      const travel = bounds.height - window.innerHeight
      const progress = travel > 0 ? Math.min(1, Math.max(0, -bounds.top / travel)) : 0
      progressRef.current = progress
      node.style.setProperty('--story-progress', progress)
      setActive(Math.min(3, Math.floor(progress * 4)))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const goTo = (index) => {
    const node = sectionRef.current
    const travel = node.offsetHeight - window.innerHeight
    window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY + travel * ((index + 0.5) / 4) })
  }

  return (
    <section ref={sectionRef} className="story" aria-label="IT/OT security lab walkthrough">
      <div className="story-pin">
        <div className="story-head">
          <p className="story-kicker"><span className="status-pulse" /> IT/OT SENTINEL CORE / SD-WAN LAB</p>
          <span className="story-count">0{active + 1} / 04</span>
        </div>
        <SentinelGrid stageRef={progressRef} className="story-canvas" />
        <div className="story-panel">
          <div key={active} className="story-copy">
            <p className="story-tag">{stages[active].tag}</p>
            <h2 className="font-display">{stages[active].title}</h2>
            <p>{stages[active].text}</p>
          </div>
          <div className="story-controls">
            <div className="story-steps">
              {stages.map((stage, index) => (
                <button key={stage.tag} type="button" onClick={() => goTo(index)} aria-current={active === index ? 'step' : undefined}>{stage.tag}</button>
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
