import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import PacketDissector from './PacketDissector'

const layers = ['Ethernet', 'IPv4', 'UDP', 'DNS']
const stages = ['Capture', 'Decoder', 'Flow view', 'Investigation']

export default function PacketJourney() {
  const region = useRef(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    if (paused) return
    let trigger
    let flight
    const sync = () => {
      trigger?.kill()
      flight?.revert()
      if (media.matches) return
      const planes = region.current.querySelectorAll('.packet-flight span')
      const packet = region.current.querySelector('.packet-arrival')
      flight = gsap.timeline({
        scrollTrigger: { trigger: region.current, start: 'top 95%', end: 'top 45%', scrub: true },
      })
        .fromTo(packet, { xPercent: -150, opacity: 1 }, { xPercent: 0, duration: .45 })
        .to(packet, { opacity: 0, duration: .15 })
        .fromTo(planes, { y: index => (1.5 - index) * 26, opacity: 0 },
          { y: 0, opacity: 1, duration: .4 }, .45)
      trigger = ScrollTrigger.create({
        trigger: region.current,
        start: 'top 45%',
        end: 'bottom 35%',
        onUpdate: ({ progress }) => setActive(Math.min(3, Math.floor(progress * 4))),
      })
    }
    sync()
    media.addEventListener('change', sync)
    return () => {
      media.removeEventListener('change', sync)
      trigger?.kill()
      flight?.revert()
    }
  }, [paused])

  const step = delta => {
    setPaused(true)
    setActive(value => Math.min(3, Math.max(0, value + delta)))
  }

  return (
    <div ref={region} className="packet-journey">
      <div className="packet-flight" aria-label="DNS packet layers">
        <span className="packet-arrival" aria-hidden="true">Packet</span>
        {layers.map(layer => <span key={layer}>{layer}</span>)}
      </div>
      <ol className="packet-stages" aria-label="Packet investigation workflow">
        {stages.map((stage, index) => <li key={stage} aria-current={active === index ? 'step' : undefined}>{stage}</li>)}
      </ol>
      <div className="packet-journey-controls">
        <button type="button" onClick={() => step(-1)} disabled={active === 0}>Previous step</button>
        <button type="button" onClick={() => setPaused(value => !value)}>{paused ? 'Follow scroll' : 'Pause scroll updates'}</button>
        <button type="button" onClick={() => step(1)} disabled={active === 3}>Next step</button>
      </div>
      <PacketDissector onLayerSelect={() => setPaused(true)} />
    </div>
  )
}
