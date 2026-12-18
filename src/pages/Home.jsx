import { Link } from 'react-router'
import { ArrowUpRight, BriefcaseBusiness, Code2, Download } from 'lucide-react'
import DecodedName from '../components/effects/DecodedName'
import Reveal from '../components/effects/Reveal'
import SignalField from '../components/effects/SignalField'
import ProjectDemo from '../components/interactions/ProjectDemo'
import { capabilities } from '../data/capabilities'
import { leadershipExperience, professionalExperience } from '../data/experience'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import '../components/effects/cinematic.css'
import './portfolio-home.css'

export default function Home() {
  const signature = [
    projects.find((p) => p.slug === 'sdwan-it-ot-security-lab'),
    projects.find((p) => p.slug === 'network-packet-sniffer'),
  ].filter(Boolean)

  return (
    <div className="portfolio-home">
      <section id="identity" className="portfolio-intro" aria-labelledby="portfolio-name">
        <div className="portfolio-intro-content">
          <p className="portfolio-intro-kicker">
            <span className="portfolio-intro-dot" aria-hidden="true" />
            CYBERSECURITY ENGINEERING &amp; NETWORK DEFENCE / CHENNAI, INDIA
          </p>
          <p className="portfolio-intro-label">CYBER / ARCHIVE</p>
          <DecodedName />
          <p className="portfolio-specialisms">
            Cybersecurity / security engineering / network &amp; OT security
          </p>
          <p className="portfolio-role">
            I investigate networks.
            <br />
            <em>I engineer for resilience.</em>
          </p>
          <p className="portfolio-summary">
            Final-year cybersecurity undergraduate in Chennai. My work connects network defence,
            IT/OT security and hands-on research with student leadership at {profile.club}.
          </p>
          <div className="portfolio-intro-actions">
            <Link className="button-primary" to="/projects">
              Selected work
            </Link>
            <Link className="button-secondary" to="/about">
              About <ArrowUpRight size={16} />
            </Link>
            <a
              className="button-secondary"
              href="/resume.pdf"
              download="Rajavarman_GR_Resume.pdf"
            >
              <Download size={16} /> Résumé
            </a>
            <Link className="cinema-skip" to="/recruiter">
              Recruiter view
            </Link>
          </div>
          <div className="portfolio-intro-socials">
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Code2 size={15} /> GitHub
            </a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <BriefcaseBusiness size={15} /> LinkedIn
            </a>
            <span>Expected graduation · {profile.graduation}</span>
          </div>
        </div>

        <div className="hero-particle-stage">
          <SignalField variant={0} interactive />
        </div>
      </section>

      <section
        id="capabilities"
        className="portfolio-expertise portfolio-section-wrap"
        aria-labelledby="portfolio-focus"
      >
        <Reveal>
          <p className="portfolio-overline">Engineering focus</p>
          <h2 id="portfolio-focus" className="portfolio-section-title">
            Areas of practice<span>.</span>
          </h2>
        </Reveal>
        <div className="portfolio-expertise-ledger">
          {capabilities.map((entry) => (
            <div className="portfolio-expertise-row" key={entry.domain}>
              <div>
                <h3>{entry.domain}</h3>
                <p className="portfolio-expertise-tools">{entry.tools.join(' · ')}</p>
              </div>
              <p>{entry.evidence}</p>
              <Link to={`/projects/${entry.project}`} className="portfolio-inline-link">
                Case study <ArrowUpRight size={15} />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section
        id="infrastructure"
        className="portfolio-featured portfolio-section-wrap"
        aria-labelledby="portfolio-signature"
      >
        <Reveal className="portfolio-featured-heading">
          <div>
            <p className="portfolio-overline">Selected work</p>
            <h2 id="portfolio-signature" className="portfolio-section-title">
              Engineering case studies<span>.</span>
            </h2>
            <p>
              Simulated IT/OT segmentation and packet-level inspection tools built to test
              defensive assumptions against observable traffic.
            </p>
          </div>
          <Link to="/projects" className="portfolio-inline-link">
            All projects <ArrowUpRight size={16} />
          </Link>
        </Reveal>

        <div className="portfolio-featured-list">
          {signature.map((project) => (
            <article className="portfolio-signature-card" key={project.slug}>
              <div className="portfolio-signature-meta">
                <span>{project.category}</span>
                <span>{project.status}</span>
              </div>
              <div className="portfolio-signature-inner">
                <a
                  href={project.images[0].src}
                  target="_blank"
                  rel="noreferrer"
                  className="portfolio-signature-visual"
                  aria-label={`Open full-size architecture diagram for ${project.title}`}
                >
                  <img
                    src={project.images[0].src}
                    alt={project.images[0].alt}
                    width={project.images[0].width}
                    height={project.images[0].height}
                    loading="lazy"
                  />
                </a>
                <div className="portfolio-signature-copy">
                  <h3>{project.title}</h3>
                  <p className="portfolio-signature-subtitle">{project.subtitle}</p>
                  <p>{project.work}</p>
                  <p className="portfolio-expertise-tools">
                    {project.technologies.join(' · ')}
                  </p>
                  <p className="portfolio-signature-impact">
                    <strong>Observed outcome</strong>
                    {project.result}
                  </p>
                  <div className="portfolio-signature-links">
                    <Link to={`/projects/${project.slug}`}>
                      Read case study <ArrowUpRight size={16} />
                    </Link>
                    <a href={project.githubUrl} target="_blank" rel="noreferrer">
                      Source code <Code2 size={15} />
                    </a>
                  </div>
                </div>
              </div>
              <details className="simulation-drawer">
                <summary>Interactive simulation · Synthetic telemetry</summary>
                <ProjectDemo slug={project.slug} id={`demo-${project.slug}`} />
              </details>
            </article>
          ))}
        </div>
      </section>

      <section
        id="evolution"
        className="portfolio-journey-section portfolio-section-wrap"
        aria-labelledby="portfolio-journey-title"
      >
        <div className="portfolio-featured-heading">
          <div>
            <p className="portfolio-overline">Background</p>
            <h2 id="portfolio-journey-title" className="portfolio-section-title">
              Education &amp; experience<span>.</span>
            </h2>
          </div>
          <Link to="/experience" className="portfolio-inline-link">
            Full timeline <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="portfolio-journey-grid">
          <article className="portfolio-journey-item">
            <small>Education · {profile.period}</small>
            <h3>{profile.degree}</h3>
            <p>
              {profile.specialisation} · {profile.institution}
            </p>
          </article>
          {[...professionalExperience, ...leadershipExperience].map((item) => (
            <article className="portfolio-journey-item" key={item.organization}>
              <small>{item.type}</small>
              <h3>{item.role}</h3>
              <p>{item.organization}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
