import { useEffect, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Code2, Download } from 'lucide-react'
import { Link } from 'react-router'
import SignalField from '../components/effects/SignalField'
import ProjectDemo from '../components/interactions/ProjectDemo'
import { leadershipExperience, professionalExperience } from '../data/experience'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import '../components/effects/cinematic.css'
import './portfolio-home.css'

const featuredProjects = projects.filter(({ slug }) =>
  ['network-packet-sniffer', 'sdwan-it-ot-security-lab'].includes(slug),
)

export default function Home() {
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const internship = professionalExperience[0]
  const leadership = leadershipExperience[0]

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  return (
    <div className="portfolio-home concept-home">
      <section id="home" className="concept-hero" aria-labelledby="portfolio-name">
        <div className="concept-hero-grid">
          <div className="concept-hero-copy">
            <p className="concept-hero-kicker">Independent portfolio / Chennai, India</p>
            <h1 id="portfolio-name" className="concept-name">
              <span>Rajavarman</span>
              <span>G.R.</span>
            </h1>
            <p className="portfolio-role">Cybersecurity engineering student.</p>
            <p className="concept-hero-summary">
              Exploring the systems beneath the surface through network defence and IT/OT
              security.
            </p>
            <p className="concept-specialisms">
              Security engineering / Network security / OT security
            </p>
            <div className="portfolio-intro-actions concept-hero-actions">
              <Link className="concept-primary-link" to="/#work">
                Explore selected work <ArrowDownRight size={17} />
              </Link>
              <a className="concept-resume-link" href="/resume.pdf" download="Rajavarman_GR_Resume.pdf">
                <Download size={15} /> Résumé
              </a>
            </div>
          </div>

          <figure className="concept-network-figure">
            <div className="concept-figure-label">
              <span>FIG. 01</span>
              <span>NETWORK / FORM</span>
            </div>
            <SignalField
              variant={0}
              interactive
              className="concept-network-canvas"
            />
            <figcaption className="concept-figure-caption">
              {reducedMotion ? (
                <span>Static view / reduced motion</span>
              ) : (
                <>
                  <span>Move to disturb</span>
                  <span>Click to disperse</span>
                </>
              )}
            </figcaption>
          </figure>
        </div>

        <div className="concept-hero-footer">
          <span>Defensive security / Networks / IT–OT</span>
          <a href="#work">Scroll to explore ↓</a>
        </div>
      </section>

      <section
        id="work"
        className="concept-work"
        aria-labelledby="selected-work-title"
      >
        <div className="concept-container">
          <header className="concept-section-heading">
            <div>
              <p className="portfolio-overline">01 / Project index</p>
              <h2 id="selected-work-title">Selected work<span>.</span></h2>
            </div>
            <p className="concept-section-note">Two systems<br />built to understand</p>
          </header>

          <div className="concept-project-list">
            {featuredProjects.map((project, index) => (
              <article
                className={`concept-project${index % 2 ? ' is-reversed' : ''}`}
                key={project.slug}
              >
                <div className="concept-project-copy">
                  <p className="concept-project-kicker">
                    {String(index + 1).padStart(2, '0')} / {project.category}
                  </p>
                  <h3>{project.title}</h3>
                  <p className="concept-project-summary">{project.description}</p>
                  <p className="concept-project-detail">{project.work}</p>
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
                    <div className="concept-project-frame-label">
                      <span>{project.title}</span>
                      <span>Architecture</span>
                    </div>
                    <a
                      className="portfolio-signature-visual"
                      href={project.images[0].src}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Open full-size architecture diagram for ${project.title}`}
                    >
                      <img
                        src={project.images[0].src}
                        alt={project.images[0].alt}
                        width={project.images[0].width}
                        height={project.images[0].height}
                        loading="lazy"
                        decoding="async"
                      />
                    </a>
                    <figcaption>
                      <span>{project.images[0].caption}</span>
                      <a href={project.images[0].src} target="_blank" rel="noreferrer">
                        Open diagram <ArrowUpRight size={13} />
                      </a>
                    </figcaption>
                  </figure>

                  <details className="concept-project-demo">
                    <summary>Explore interactive simulation</summary>
                    <ProjectDemo slug={project.slug} id={`demo-${project.slug}`} />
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

      <section
        id="about"
        className="concept-about"
        aria-labelledby="about-title"
      >
        <div className="concept-container concept-about-grid">
          <div>
            <p className="portfolio-overline">02 / About</p>
            <h2 id="about-title">Curiosity is a defensive instinct.</h2>
          </div>
          <div className="concept-about-copy">
            <p>
              I’m {profile.name}, a final-year {profile.degree} student specialising in{' '}
              {profile.specialisation} at {profile.institution}.
            </p>
            <p>
              I build small tools and isolated labs to understand how packet flows,
              segmentation policies, and controls behave under stress. My work centres on
              network defence, security engineering, and IT/OT security.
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
              <p className="portfolio-overline">03 / Experience</p>
              <h2 id="experience-title">Learning by building.</h2>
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
            <p className="portfolio-overline">04 / Contact</p>
            <h2 id="contact-title">Let's connect.</h2>
          </div>
          <div className="concept-contact-copy">
            <p>
              Open to professional conversations and opportunities across cybersecurity,
              security engineering, and network or OT security.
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
