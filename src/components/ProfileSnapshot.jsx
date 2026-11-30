import { Link } from 'react-router'
import {
  professionalExperience,
  leadershipExperience,
} from '../data/experience'
export default function ProfileSnapshot() {
  const internship = professionalExperience[0],
    club = leadershipExperience[0]
  return (
    <section className="portfolio-section-wrap editorial" id="snapshot">
      <p className="eyebrow">Professional snapshot</p>
      <h2>From coursework to community.</h2>
      <div className="folio-grid">
        <article className="folio-panel">
          <small>Education · Chennai</small>
          <h3>B.Tech in Computer Science and Engineering</h3>
          <p>
            Cybersecurity specialization at B.S. Abdur Rahman Crescent Institute
            of Science and Technology. Expected graduation in 2027.
          </p>
          <Link to="/about">Academic background</Link>
        </article>
        <article className="folio-panel">
          <small>Professional journey</small>
          <h3>{internship.role}</h3>
          <p>
            {internship.organization}. {internship.description}
          </p>
          <Link to="/experience">Explore my journey</Link>
        </article>
        <article className="folio-panel">
          <small>Leadership</small>
          <h3>{club.organization}</h3>
          <p>
            {club.role}. {club.description}
          </p>
          <Link to="/community">Community work</Link>
        </article>
        <article className="folio-panel">
          <small>Research & lab</small>
          <h3>Following the evidence</h3>
          <p>
            Inspect the design and scope of my work in packet analysis and IT/OT
            segmentation.
          </p>
          <Link to="/research">Open lab notebook</Link>
        </article>
      </div>
    </section>
  )
}
