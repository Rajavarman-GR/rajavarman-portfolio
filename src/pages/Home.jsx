import MixedHeadline from '../components/MixedHeadline'
import PacketDissector from '../components/interactions/PacketDissector'
import { Fragment, useRef } from 'react'
import { ArrowUpRight, Code2 } from 'lucide-react'
import { Link } from 'react-router'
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
      <a href="#work" className="skip-work">Skip to work</a>
      <div className="journey-progress" aria-hidden="true" />
      <section id="home" className="network-opening" aria-labelledby="portfolio-name"><div className="opening-identity"><h1 id="portfolio-name">Rajavarman G.R.</h1><p>Cybersecurity Engineering</p><p><a href={profile.github}>GitHub</a> · <a href={profile.linkedin}>LinkedIn</a></p></div><p className="opening-location">Chennai, India<br />Network Security / OT Security<br />Security Engineering</p><div className="opening-actions"><a className="opening-prompt" href="#skills">Scroll to explore ↓</a></div></section>
      <section id="descent" className="journey-chapter descent-chapter" aria-labelledby="descent-title"><div className="journey-sticky"><p className="portfolio-overline">Network defence</p><h2 id="descent-title">From packet capture to investigation.</h2></div></section>
      <section id="skills" className="world-skills" aria-labelledby="skills-title"><div className="concept-container"><p className="portfolio-overline">Practice</p><MixedHeadline id="skills-title">I study how networks behave.</MixedHeadline><div className="world-skills-grid"><p>Packet capture<br /><span>Traffic and protocol investigation</span></p><p>Network segmentation<br /><span>IT/OT boundaries and policy</span></p><p>Security engineering<br /><span>Isolated labs and defensive tools</span></p></div></div></section>
      <section id="about" className="concept-about" aria-labelledby="about-title"><div className="concept-container concept-about-grid"><div><p className="portfolio-overline">About</p><MixedHeadline id="about-title">Cybersecurity student in Chennai.</MixedHeadline></div><div className="concept-about-copy"><p>I’m {profile.name}, a final-year {profile.degree} student specialising in {profile.specialisation} at {profile.institution}.</p><p>I build small tools and isolated labs to study packet flows, segmentation policies, and network controls. My work centres on network defence, security engineering, and IT/OT security.</p><Link className="concept-text-link" to="/about">More about my work <ArrowUpRight size={15} /></Link></div></div></section>
      <section id="it" className="world-chapter it-chapter journey-chapter" aria-labelledby="it-title"><div className="journey-sticky"><div className="chapter-visual packet-visual" aria-hidden="true"><span className="packet-lane" /><span className="packet-lane" /><span className="packet-lane" /><span className="packet-node">01</span><span className="packet-node">10</span><span className="packet-node">01</span></div><p className="portfolio-overline">01 / IT · Packet analysis</p><MixedHeadline id="it-title">Every packet carries a story.</MixedHeadline><p>Follow the signal from capture to investigation.</p></div></section>
      <section
        id="work"
        className="concept-work"
        aria-labelledby="current-projects-title"
      >
        <div className="concept-container">
          <header className="concept-section-heading">
            <div>
              <MixedHeadline id="current-projects-title">Current projects</MixedHeadline>
            </div>
            <p className="concept-section-note">Simulation, packet analysis, and network defence.</p>
          </header>

          <div className="concept-project-list">
            {featuredProjects.map((project, index) => (
              <Fragment key={project.slug}>
              {index === 1 && <section id="ot" className="world-chapter ot-chapter journey-chapter" aria-labelledby="ot-title"><div className="journey-sticky"><div className="chapter-visual industrial-visual" aria-hidden="true"><span className="industrial-node" /><span className="industrial-node" /><span className="industrial-node" /><span className="industrial-path" /><span className="industrial-path" /></div><p className="portfolio-overline">02 / OT · Segmented systems</p><MixedHeadline id="ot-title">A boundary is a design decision.</MixedHeadline><p>From packet visibility to resilient IT/OT paths.</p></div></section>}
              <article
                className={`concept-project${index % 2 ? ' is-reversed' : ''}`}
                data-project-scene={index === 0 ? 'packet' : 'industrial'}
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
                    {project.slug === 'network-packet-sniffer' ? <PacketDissector /> : <ProjectDiagram project={project} />}
                  </figure>

                </div>
              </article>
              </Fragment>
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
            <MixedHeadline id="research-title">Research areas</MixedHeadline>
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

      <section
        id="experience"
        className="concept-experience"
        aria-labelledby="experience-title"
      >
        <div className="concept-container">
          <header className="concept-section-heading">
            <div>
              <p className="portfolio-overline">Experience</p>
              <MixedHeadline id="experience-title">Experience and education.</MixedHeadline>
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
            <MixedHeadline id="contact-title">Get in touch.</MixedHeadline>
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
