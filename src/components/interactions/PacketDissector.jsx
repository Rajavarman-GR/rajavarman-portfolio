import { useState } from 'react'
import { packetSample } from '../../data/packetSample.mjs'

export default function PacketDissector({ compact = false, journeyLayer, onLayerSelect }) {
  const [sample, setSample] = useState('DNS')
  const [selection, setSelection] = useState(null)
  const selected = selection?.stage === journeyLayer ? selection?.index ?? 0 : journeyLayer ?? 0
  const selectLayer = index => {
    onLayerSelect?.()
    setSelection({ stage: journeyLayer, index })
  }
  const layers = packetSample(sample)
  const active = layers[selected]
  return (
    <div className="packet-dissector">
      <p className="packet-kicker">Illustrative sample</p>
      {!compact && <label>Protocol <select value={sample} onChange={event => { setSample(event.target.value); setSelection({ stage: journeyLayer, index: 0 }) }}>
        {['DNS','HTTP','TLS','ICMP'].map(protocol => <option key={protocol}>{protocol}</option>)}
      </select></label>}
      <div className="packet-layers">
        {layers.map((layer, index) => compact ? <span key={layer.label}>{layer.label}</span> :
          <button key={layer.label} type="button" aria-pressed={selected === index} onPointerEnter={() => selectLayer(index)} onFocus={() => selectLayer(index)} onClick={() => selectLayer(index)}>{layer.label}</button>)}
      </div>
      {!compact && <>
        <p aria-live="polite">{active.fields} · Offset {active.offset} · {active.bytes.length} bytes</p>
        <div className="packet-hex" aria-label="Packet bytes in hexadecimal">
          {layers.flatMap((layer, index) => layer.bytes.map((byte, i) => <span key={layer.offset + i} data-active={selected === index}>{byte.toString(16).padStart(2,'0')}</span>))}
        </div>
      </>}
    </div>
  )
}
