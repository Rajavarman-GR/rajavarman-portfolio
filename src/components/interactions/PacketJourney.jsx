import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import PacketDissector from './PacketDissector'

const stages = ['Capture', 'Decoder', 'Flow view', 'Investigation']

export default function PacketJourney() {
  const region = useRef(null)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    if (paused || media.matches) return
    const trigger = ScrollTrigger.create({
      trigger: region.current,
      start: 'top 85%',
      end: 'bottom 35%',
      onUpdate: ({ progress }) => setActive(Math.min(3, Math.floor(progress * 4))),
    })
    const stop = () => { if (media.matches) trigger.kill() }
    media.addEventListener('change', stop)
    return () => {
      media.removeEventListener('change', stop)
      trigger.kill()
    }
  }, [paused])

  const step = delta => {
    setPaused(true)
    setActive(value => Math.min(3, Math.max(0, value + delta)))
  }

  return (
    <div ref={region} className="packet-journey">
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
