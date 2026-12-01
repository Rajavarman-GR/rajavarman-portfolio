import SignalField from '../components/effects/SignalField'
import { profile } from '../data/profile'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { ActivityCard } from '../components/ProfessionalActivity'
import { activities, communityEvents } from '../data/professionalActivity'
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
  const wireless = activities.find((item) => item.id === 'wi-fi-guardian')
  const showWireless =
    ['All', 'Wireless security'].includes(category) &&
    ['All', 'Ongoing'].includes(status)
  const entries = projects.filter(
    (p) =>
      (category === 'All' || p.category === category) &&
      (status === 'All' || p.status === status),
  )
  return (
    <>
      <p className="eyebrow">Research & Lab</p>
      <h1>Inside the lab.</h1><aside className="archive-vignette" aria-hidden="true"><SignalField variant={7} /></aside>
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
            {[
              'All',
              'Wireless security',
              ...projects.map((p) => p.category),
            ].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            {['All', 'Developed', 'Ongoing', 'Proposed', 'Experimental'].map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
        </label>
      </div>
      {showWireless && <><ActivityCard item={wireless} /><article className="folio-panel"><small>Wireless security / Research interest</small><h2>Wi-Fi Sentinel</h2><p>Exploration of wireless network security and detection engineering.</p></article></>}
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
      {!entries.length && !showWireless && (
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
      <h1>Learning together.</h1><aside className="archive-vignette" aria-hidden="true"><SignalField variant={8} /></aside>
      <h2>{club.organization}</h2>
      <p>{club.role} · Student leadership</p>
      <p>{club.description}</p>
      <h2>Club event timeline</h2>
      <div className="activity-grid">
        {communityEvents.map((item) => (
          <ActivityCard key={item.id} item={item} />
        ))}
      </div>
      <h2>Professional community participation</h2>
      <ActivityCard item={activities.find((item) => item.id === 'aisecx')} />
      <Link to="/contact">Connect about a technical initiative</Link>
    </>
  )
}
export function Recruiter() {
  return (
    <>
      <p className="eyebrow">Professional profile</p>
      <h1>{profile.name}</h1>
      <p>
        {profile.academicStatus} in {profile.location}, focused on defensive
        security engineering, network defence and resilient IT/OT
        infrastructure.
      </p>
      <h2>Education</h2>
      <p>
        {profile.degree} · {profile.specialisation} · {profile.institution} ·{' '}
        {profile.period}. Expected graduation: {profile.graduation}.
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
        <a href={'mailto:' + profile.email}>{profile.email}</a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">
          LinkedIn profile ↗
        </a>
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
          : 'editorial archive-' + pathname.slice(1)
      }
    >
      {views[pathname.replace(/\/$/, '')]}
    </div>
  )
}
