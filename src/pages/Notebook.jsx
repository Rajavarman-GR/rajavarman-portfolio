import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import LocalConsole from '../components/interactions/LocalConsole'
import { projects } from '../data/projects'
import {
  leadershipExperience,
  professionalExperience,
} from '../data/experience'
import { certifications } from '../data/certifications'

function Research() {
  const [category, setCategory] = useState('All'),
    [status, setStatus] = useState('All')
  const entries = projects.filter(
    (p) =>
      (category === 'All' || p.category === category) &&
      (status === 'All' || p.status === status),
  )
  return (
    <>
      <p className="eyebrow">Research & Lab</p>
      <h1>Inside the lab.</h1>
      <p>
        Architecture, investigation questions and technical boundaries from my
        documented projects.
      </p>
      <div className="controls">
        <label>
          Domain
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {['All', ...projects.map((p) => p.category)].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {['All', 'Developed', 'Proposed', 'Experimental'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      {entries.map((p) => (
        <article key={p.slug} className="folio-panel">
          <small>
            {p.category} / {p.status}
          </small>
          <h2>{p.title}</h2>
          <p>{p.problem}</p>
          <details>
            <summary>Method and scope</summary>
            <p>
              {p.work} {p.caseStudy.scopeNote}
            </p>
          </details>
          <Link to={'/projects/' + p.slug}>Inspect project evidence</Link>
        </article>
      ))}
      {!entries.length && (
        <p role="status">No documented entries match these filters.</p>
      )}
      <LocalConsole />
    </>
  )
}
function Community() {
  const club = leadershipExperience[0]
  return (
    <>
      <p className="eyebrow">Community & leadership</p>
      <h1>Learning together.</h1>
      <h2>{club.organization}</h2>
      <p>{club.role} · Student leadership</p>
      <p>{club.description}</p>
      <div className="folio-grid">
        {club.highlights.map((h) => (
          <article className="folio-panel" key={h}>
            <h2>{h}</h2>
          </article>
        ))}
      </div>
      <Link to="/contact">Connect about a technical initiative</Link>
    </>
  )
}
export function Recruiter() {
  return (
    <>
      <p className="eyebrow">Professional profile</p>
      <h1>Rajavarman G.R.</h1>
      <p>
        Cybersecurity engineering student in Chennai, focused on network defence
        and resilient IT/OT infrastructure.
      </p>
      <h2>Education</h2>
      <p>
        B.Tech Computer Science and Engineering, Cybersecurity · B.S. Abdur
        Rahman Crescent Institute of Science and Technology · Expected 2027
      </p>
      <h2>Selected engineering work</h2>
      {projects.map((p) => (
        <article key={p.slug}>
          <Link to={'/projects/' + p.slug}>{p.title}</Link>
          <p>{p.work}</p>
          <p>{p.technologies.join(' · ')}</p>
        </article>
      ))}
      <h2>Experience and leadership</h2>
      {[...professionalExperience, ...leadershipExperience].map((i) => (
        <p key={i.role}>
          {i.role} · {i.organization}
        </p>
      ))}
      <h2>Certifications and learning</h2>
      {certifications.map((c) => (
        <p key={c.name}>
          {c.name} · {c.issuer} · {c.status}
        </p>
      ))}
      <div className="controls">
        <a href="mailto:rajavarmangr@gmail.com">rajavarmangr@gmail.com</a>
        <a href="/resume.pdf" download>
          Download résumé
        </a>
        <button onClick={() => window.print()}>Print profile</button>
      </div>
    </>
  )
}
export default function Notebook() {
  const { pathname } = useLocation()
  const views = {
    '/research': <Research />,
    '/community': <Community />,
    '/recruiter': <Recruiter />,
  }
  return (
    <div
      className={
        pathname.startsWith('/recruiter')
          ? 'editorial recruiter-profile'
          : 'editorial'
      }
    >
      {views[pathname.replace(/\/$/, '')]}
    </div>
  )
}
