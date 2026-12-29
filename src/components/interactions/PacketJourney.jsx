import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import PacketDissector from './PacketDissector'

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
      flight = gsap.fromTo(planes, {
        scale: .2, x: 0, y: 0, opacity: .25,
      }, {
        scale: 1, x: index => (index - 1.5) * 14, y: index => (index - 1.5) * 17,
        opacity: 1, ease: 'none', scrollTrigger: {
          trigger: region.current, start: 'top 95%', end: 'top 45%', scrub: true,
        },
      })
      trigger = ScrollTrigger.create({
        trigger: region.current,
        start: 'top 85%',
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
      <div className="packet-flight" aria-hidden="true">
        {stages.map(stage => <span key={stage} />)}
      </div>
      <ol className="packet-stages" aria-label="Packet investigation workflow">
        {stages.map((stage, index) => <li key={stage} aria-current={active === index ? 'step' : undefined}>{stage}</li>)}
      </ol>
      <div className="packet-journey-controls">
        <button type="button" onClick={() => step(-1)} disabled={active === 0}>Previous step</button>
        <button type="button" onClick={() => setPaused(value => !value)}>{paused ? 'Follow scroll' : 'Pause scroll updates'}</button>
        <button type="button" onClick={() => step(1)} disabled={active === 3}>Next step</button>
      </div>
      <PacketDissector journeyLayer={active} onLayerSelect={() => setPaused(true)} />
    </div>
  )
}
