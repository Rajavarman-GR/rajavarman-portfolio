import { useRef } from 'react'
import { ArrowUpRight, Code2 } from 'lucide-react'
import { Link } from 'react-router'
import ProjectDemo from '../components/interactions/ProjectDemo'
import { leadershipExperience, professionalExperience } from '../data/experience'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import '../components/effects/cinematic.css'
import './portfolio-home.css'

const featuredProjects = projects.filter(({ slug }) =>
  ['network-packet-sniffer', 'sdwan-it-ot-security-lab'].includes(slug),
)

const researchAreas = [
  'Network Security',
  'OT/ICS Security',
  'SOC / Blue Team',
  'Threat Detection',
  'Incident Response',
  'Threat Intelligence',
  'AI / LLM Security',
  'Wi-Fi Security',
  'Cryptography',
  'Reverse Engineering',
  'Digital Forensics',
  'CTF Research',
]

function disturbParticles(event) {
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
  window.dispatchEvent(new CustomEvent('portfolio:particle-disturbance', {
    detail: { x: left + width / 2, y: top + height / 2 },
  }))
}

function ProjectDiagram({ project }) {
  const dialog = useRef(null)
  const image = project.images[0]
  const open = () => dialog.current?.showModal()

  return (
    <>
      <button
        className="portfolio-signature-visual"
        type="button"
        onClick={open}
        aria-label={`Open full-size architecture diagram for ${project.title}`}
      >
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
        />
      </button>
      <dialog className="diagram-lightbox" ref={dialog} aria-label={`${project.title} diagram`}>
        <button
          className="diagram-lightbox-close"
          type="button"
          onClick={() => dialog.current?.close()}
          aria-label="Close diagram"
        >
          Close
        </button>
        <img src={image.src} alt={image.alt} width={image.width} height={image.height} />
      </dialog>
      <figcaption>
        <span>{image.caption}</span>
        <button type="button" onClick={open}>
          Open diagram <ArrowUpRight size={13} />
        </button>
      </figcaption>
    </>
  )
}

export default function Home() {
  const internship = professionalExperience[0]
  const leadership = leadershipExperience[0]

  return (
    <div className="portfolio-home concept-home network-v2">
      <section id="home" className="network-opening" aria-labelledby="portfolio-name"><div className="opening-identity"><h1 id="portfolio-name">Rajavarman G.R.</h1><p>Cybersecurity Engineering</p><p><a href={profile.github}>GitHub</a> · <a href={profile.linkedin}>LinkedIn</a></p></div><p className="opening-location">Chennai, India<br />Network Security / OT Security<br />Security Engineering</p><div className="opening-actions"><a className="opening-prompt" href="#work">Current projects ↓</a><a className="opening-explore" href="#research">Scroll to explore ↓</a></div></section><section className="world-chapter topology-chapter"><h2>IT and OT segmentation</h2><p>Separate trust zones. Controlled paths to headquarters.</p></section><section className="world-chapter landscape-chapter"><h2>Packet analysis<br />Network defence</h2></section>
      <section
        id="work"
        className="concept-work"
        aria-labelledby="current-projects-title"
      >
        <div className="concept-container">
          <header className="concept-section-heading">
            <div>
              <h2 id="current-projects-title">Current projects</h2>
            </div>
            <p className="concept-section-note">Simulation, packet analysis, and network defence.</p>
          </header>

          <div className="concept-project-list">
            {featuredProjects.map((project, index) => (
              <article
                className={`concept-project${index % 2 ? ' is-reversed' : ''}`}
                key={project.slug}
              >
                <div className="concept-project-copy">
                  <p className="concept-project-kicker">
                    {project.category}
                  </p>
                  <h3>{project.title}</h3>
                  <p className="concept-project-summary">{project.description}</p>
                  <p className="concept-project-stack">
                    {project.technologies.slice(0, 5).join(' / ')}
                  </p>
                  <div className="concept-project-links">
                    <Link to={`/projects/${project.slug}`}>
                      Read case study <ArrowUpRight size={15} />
                    </Link>
                    <a href={project.githubUrl} target="_blank" rel="noreferrer">
                      Source code <Code2 size={15} />
                    </a>
                  </div>
                </div>

                <div className="concept-project-visual">
                  <figure className="concept-project-figure">
                    <ProjectDiagram project={project} />
                  </figure>

                  <details className="concept-project-demo" open={index === 1}>
                    <summary>Open simulation (synthetic data)</summary>
                    <ProjectDemo slug={project.slug} id={`demo-${project.slug}`} headingLevel={4} />
                  </details>
                </div>
              </article>
            ))}
          </div>
          <Link className="concept-text-link" to="/projects">
            View all projects <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>

      <section id="research" className="concept-research" aria-labelledby="research-title">
        <div className="concept-container">
          <header className="concept-section-heading">
            <h2 id="research-title">Research areas</h2>
          </header>
          <ul className="research-area-index">
            {researchAreas.map((area) => (
              <li key={area}>
                <Link
                  to="/research"
                  onPointerEnter={disturbParticles}
                  onFocus={disturbParticles}
                >
                  {area}
                </Link>
              </li>
            ))}
          </ul>
          <p className="research-area-note">
            Areas of interest and study — not all are completed projects.
          </p>
        </div>
      </section>

      <section id="focus" className="concept-focus" aria-labelledby="focus-title">
        <div className="concept-container">
          <h2 id="focus-title">Focus areas</h2>
          <ul className="focus-area-list">
            <li>
              <h3>Network &amp; OT segmentation</h3>
              <p>SD-WAN lab</p>
            </li>
            <li>
              <h3>Packet analysis &amp; protocol investigation</h3>
              <p>Packet Sniffer</p>
            </li>
            <li>
              <h3>Detection &amp; monitoring</h3>
              <p>Attack detectors in the lab</p>
            </li>
          </ul>
        </div>
      </section>

      <section
        id="about"
        className="concept-about"
        aria-labelledby="about-title"
      >
        <div className="concept-container concept-about-grid">
          <div>
            <p className="portfolio-overline">About</p>
            <h2 id="about-title">Cybersecurity student in Chennai.</h2>
          </div>
          <div className="concept-about-copy">
            <p>
              I’m {profile.name}, a final-year {profile.degree} student specialising in{' '}
              {profile.specialisation} at {profile.institution}.
            </p>
            <p>
              I build small tools and isolated labs to study packet flows, segmentation
              policies, and network controls. My work centres on network defence,
              security engineering, and IT/OT security.
            </p>
            <Link className="concept-text-link" to="/about">
              More about my work <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="experience"
        className="concept-experience"
        aria-labelledby="experience-title"
      >
        <div className="concept-container">
          <header className="concept-section-heading">
            <div>
              <p className="portfolio-overline">Experience</p>
              <h2 id="experience-title">Experience and education.</h2>
            </div>
            <Link className="concept-text-link" to="/experience">
              Full timeline <ArrowUpRight size={15} />
            </Link>
          </header>

          <div className="concept-experience-list">
            <article>
              <p className="concept-project-kicker">Education / {profile.period}</p>
              <h3>{profile.degree}</h3>
              <p>{profile.specialisation} · {profile.institution}</p>
            </article>
            <article>
              <p className="concept-project-kicker">{internship.type}</p>
              <h3>{internship.role}</h3>
              <p>{internship.organization}</p>
            </article>
            <article>
              <p className="concept-project-kicker">Student leadership</p>
              <h3>{leadership.role}</h3>
              <p>{leadership.organization}</p>
            </article>
          </div>
        </div>
      </section>

      <section
        id="contact"
        className="concept-contact"
        aria-labelledby="contact-title"
      >
        <div className="concept-container concept-contact-grid">
          <div>
            <p className="portfolio-overline">Contact</p>
            <h2 id="contact-title">Get in touch.</h2>
          </div>
          <div className="concept-contact-copy">
            <p>
              For professional inquiries about cybersecurity, security engineering,
              network security, or OT security, email me.
            </p>
            <a className="concept-email-link" href={`mailto:${profile.email}`}>
              {profile.email} <ArrowUpRight size={16} />
            </a>
            <div className="concept-contact-links">
              <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
              <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <Link to="/contact">Contact details</Link>
              <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf">Résumé</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
