import { Link } from 'react-router'
import { capabilities, detections } from '../data/capabilities'
import { projects } from '../data/projects'
import Reveal from './effects/Reveal'

const titleOf = (slug) => projects.find((project) => project.slug === slug)?.title

export default function CapabilitySection() {
  return (
    <>
      <section className="home-section" aria-labelledby="capability-title">
        <Reveal>
          <h2 id="capability-title" className="section-title">What I can do, and where I’ve done it</h2>
          <p className="section-lead">Every skill here links to a project you can inspect.</p>
        </Reveal>
        <ul className="capability-list">
          {capabilities.map((item) => (
            <li key={item.domain}>
              <h3>{item.domain}</h3>
              <div>
                <p>{item.evidence}</p>
                <p className="capability-tools">{item.tools.join(', ')}</p>
              </div>
              <Link to={`/projects/${item.project}`}>{titleOf(item.project)}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="detection-title">
        <Reveal>
          <h2 id="detection-title" className="section-title">Detection coverage in my SD-WAN lab</h2>
          <p className="section-lead">Tested in an isolated, single-machine simulation.</p>
        </Reveal>
        <div className="detection-scroll">
          <table className="detection-table">
            <thead><tr><th scope="col">Threat</th><th scope="col">MITRE ATT&amp;CK</th><th scope="col">Detection signal</th><th scope="col">Response</th></tr></thead>
            <tbody>
              {detections.map((row) => (
                <tr key={row.threat}>
                  <th scope="row">{row.threat}</th>
                  <td data-label="MITRE ATT&CK"><code>{row.technique}</code></td>
                  <td data-label="Signal">{row.signal}</td>
                  <td data-label="Response"><span className={row.response === 'Alert' ? 'response-tag' : 'response-tag is-block'}>{row.response}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
