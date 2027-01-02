import { scapyLines } from './journeyShapes'

const scenes = {
  practice: ['Practice', 'I study how networks behave.'],
  it: ['Packet analysis', 'Every packet carries a story.'],
  scapy: ['Scapy', 'Read one packet from a saved capture.'],
  gallery: ['', 'This way to the work.'],
  sniffer: ['Network Packet Sniffer', 'One DNS query unfolds into four layers.'],
  ot: ['SD-WAN IT/OT lab', 'Traffic can reach the lab over either WAN.'],
  interests: ['Research areas', 'A boundary is a design decision.'],
  milestones: ['Experience and education', 'My practice spans study, industry and student leadership.'],
  connect: ['Contact', 'Get in touch.'],
}
const labels = {
  practice: ['Capture', 'Segmentation', 'Engineering'],
  sniffer: ['Ethernet', 'IPv4', 'UDP', 'DNS'],
  ot: ['WAN1', 'WAN2'],
  milestones: ['Education', 'Internship', 'Leadership'],
}

export default function JourneyScene({ id }) {
  const [name, sentence] = scenes[id]
  return <section id={id} className="opening-panel" aria-labelledby={id + '-sentence'}>
    {labels[id] && <div className={'shape-labels marks-' + id}>{labels[id].map(label => <span key={label}>{label}</span>)}</div>}
    {id === 'scapy' && <pre className="code-transcript">{scapyLines.join('\n')}</pre>}
    <div className="opening-caption">{name && <p>{name}</p>}<h2 id={id + '-sentence'}>{sentence}</h2></div>
  </section>
}
