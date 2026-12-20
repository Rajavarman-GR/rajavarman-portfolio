import { useState } from 'react'
import { labScenes } from '../../data/labScenes'

const scenarios = [
  ['Normal operation', 'WAN1', labScenes[0].text],
  [
    'Link degradation',
    'WAN1',
    'Synthetic sample: loss is 15%. The current primary path remains selected below the failover threshold.',
  ],
  ['WAN failover', 'WAN2', labScenes[2].log[1].text],
  ['Segmentation enforcement', 'DROP', labScenes[1].text],
  ['Anomaly detection', 'ALERT', labScenes[5].text],
  ['Network recovery', 'WAN1', labScenes[2].log[2].text],
]
function Topology() {
  const [index, setIndex] = useState(0)
  const [, state, description] = scenarios[index]
  const backup = state === 'WAN2'
  return (
    <>
      <label>
        Scenario{' '}
        <select
          name="scenario"
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
        >
          {scenarios.map(([name], i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <svg
        viewBox="0 0 600 215"
        className="topology"
        role="img"
        aria-label={
          'Segmented IT and OT zones connect through branch and headquarters routers. State: ' +
          state
        }
      >
        <g fill="none" strokeWidth="3">
          <path stroke="var(--signal)" d="M70 45 L160 108 L70 167" />
          <path
            stroke={backup ? 'var(--color-muted)' : 'var(--stellar)'}
            d="M164 108 L270 56 H368 L460 108"
          />
          <path
            stroke={backup ? 'var(--stellar)' : 'var(--color-muted)'}
            d="M164 108 L270 160 H368 L460 108"
          />
        </g>
        <path
          className="flow"
          d={
            backup
              ? 'M164 108 L270 160 H368 L460 108'
              : 'M164 108 L270 56 H368 L460 108'
          }
          fill="none"
          stroke="white"
          strokeDasharray="4 100"
          strokeWidth="3"
        />
        {[
          [70, 45, 'IT zone'],
          [70, 167, 'OT zone'],
          [164, 108, 'Branch router'],
          [460, 108, 'HQ router'],
          [316, 56, 'WAN1'],
          [316, 160, 'WAN2'],
        ].map(([x, y, label]) => (
          <g key={label}>
            <rect
              x={x - 58}
              y={y - 15}
              width="116"
              height="31"
              rx="6"
              fill="var(--surface)"
            />
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              fill="white"
              fontSize="15"
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
      <p role="status">
        <strong>{state}</strong> · {description}
      </p>
    </>
  )
}
const packets = [
  ['TCP', 60, '192.0.2.10', '198.51.100.4', 'Connection acknowledgement'],
  ['UDP', 90, '192.0.2.12', '198.51.100.7', 'Application datagram'],
  ['DNS', 78, '192.0.2.10', '192.0.2.53', 'A query for example.test'],
  ['ARP', 42, '192.0.2.10', '192.0.2.1', 'Who has the gateway address?'],
  ['ICMP', 84, '198.51.100.4', '192.0.2.10', 'Echo reply'],
  ['TLS', 312, '192.0.2.10', '198.51.100.4', 'ClientHello record'],
].map(([protocol, length, source, destination, info], i) => ({
  protocol,
  length,
  source,
  destination,
  info,
  time: '12:00:0' + i + '.000',
}))
function Capture() {
  const [query, setQuery] = useState(''),
    [filter, setFilter] = useState('All'),
    [id, setId] = useState('')
  const rows = packets.filter(
    (p) =>
      (filter === 'All' || p.protocol === filter) &&
      Object.values(p).join(' ').toLowerCase().includes(query.toLowerCase()),
  )
  const packet = rows.find((p) => p.time === id) || rows[0]
  return (
    <>
      <div className="controls">
        <label>
          Search capture
          <input
            type="search"
            name="packet-search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Protocol
          <select
            name="protocol-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {['All', ...packets.map((p) => p.protocol)].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="folio-grid">
        <div>
          {rows.map((p) => (
            <button
              className="packet-row"
              aria-pressed={packet === p}
              key={p.time}
              onClick={() => setId(p.time)}
            >
              {p.time} · {p.protocol} · {p.length} B
            </button>
          ))}
        </div>
        {packet ? (
          <article aria-live="polite">
            <h3>Packet details</h3>
            <p>
              {packet.source} → {packet.destination}
            </p>
            <p>
              {packet.protocol} · {packet.info}
            </p>
            <p>
              {packet.time} · {packet.length} bytes
            </p>
          </article>
        ) : (
          <p role="status">No packets match.</p>
        )}
      </div>
      <details>
        <summary>Traffic distribution by bytes</summary>
        {rows.map((p) => (
          <div key={p.time}>
            {p.protocol}{' '}
            <meter
              value={p.length}
              max={rows.reduce((sum, row) => sum + row.length, 0)}
            />{' '}
            {p.length} B
          </div>
        ))}
      </details>
    </>
  )
}
export default function ProjectDemo({ slug, id = "demo", headingLevel = 2 }) {
  const Heading = `h${headingLevel}`
  return (
    <section className="folio-panel lab-demo" id={id}>
      <small>Educational simulation · Synthetic local data</small>
      <Heading className="demo-title font-display text-3xl my-4">
        {slug === 'network-packet-sniffer'
          ? 'Packet inspection workbench'
          : 'Explore the branch topology'}
      </Heading>
      {slug === 'network-packet-sniffer' ? <Capture /> : <Topology />}
    </section>
  )
}
