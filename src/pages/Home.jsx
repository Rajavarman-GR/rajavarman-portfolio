import SkillMap from "../components/interactions/SkillMap"
import ProfileSnapshot from "../components/ProfileSnapshot"
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowDown, ArrowUpRight, Download, Code2, BriefcaseBusiness, MoveUpRight } from 'lucide-react'
import Reveal from '../components/effects/Reveal'
import { capabilities } from '../data/capabilities'
import { projects } from '../data/projects'
import './portfolio-home.css'

const NetworkSphere = lazy(() => import("../components/effects/NetworkSphere"))

function ScrollEncounter() {
  const ref = useRef(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || window.matchMedia("(max-width:640px)").matches) return undefined
    let scheduled = false
    const update = () => {
      scheduled = false
      const rect = node.getBoundingClientRect()
      const distance = Math.max(1, rect.height - window.innerHeight)
      setProgress(Math.min(1, Math.max(0, -rect.top / distance)))
    }
    const onScroll = () => {
      if (!scheduled) {
        scheduled = true
        window.requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const phase = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2
  const messages = [
    { marker: '01 / IDENTIFY', title: 'Curiosity is my starting point.', copy: 'I explore what is happening beneath the interface: packets, protocols, architecture and the patterns connecting them.' },
    { marker: '02 / INVESTIGATE', title: 'Evidence drives the next move.', copy: 'I enjoy turning complex technical behavior into observations that can actually inform security decisions.' },
    { marker: '03 / ENGINEER', title: 'Security should be built in.', copy: 'From controlled IT/OT environments to network analysis tooling, I learn by designing, testing and improving.' },
  ]

  return (
    <section className="cosmos-encounter" ref={ref} aria-label="My security approach">
      <div className="static-chapters">{messages.map(item => <article key={item.marker}><small>{item.marker}</small><h2>{item.title}</h2><p>{item.copy}</p></article>)}</div><div className="cosmos-encounter-sticky" style={{ '--journey-progress': progress }}>
        <div className="cosmos-rift" aria-hidden="true"><div className="cosmos-rift-core" /><div className="cosmos-rift-ring" /><div className="cosmos-rift-ring cosmos-rift-ring-two" /></div>
        <div className="cosmos-encounter-content" key={phase}>
          <span className="cosmos-index">{messages[phase].marker}</span>
          <h2 className="cosmos-glitch" data-text={messages[phase].title}>{messages[phase].title}</h2>
          <p>{messages[phase].copy}</p>
        </div>
        <div className="cosmos-side-note">SCROLL TO EXPLORE THE SIGNAL <span>{Math.round(progress * 100).toString().padStart(2, '0')}%</span></div>
        <div className="cosmos-journey-track"><span style={{ transform: `scaleX(${progress})` }} /></div>
      </div>
    </section>
  )
}

export default function Home() {
  const signature = [projects.find((p) => p.slug === 'sdwan-it-ot-security-lab'), projects.find((p) => p.slug === 'network-packet-sniffer')].filter(Boolean)

  return (
    <div className="portfolio-home">
      <section className="portfolio-intro" aria-labelledby="portfolio-name">
        <div className="portfolio-orbit portfolio-orbit-one" aria-hidden="true" /><div className="portfolio-orbit portfolio-orbit-two" aria-hidden="true" />
        <div className="portfolio-intro-content">
          <div className="portfolio-intro-eyebrow"><span className="portfolio-live-dot" /> CYBERSECURITY ENGINEERING &amp; NETWORK DEFENCE / CHENNAI, INDIA</div>
          <p className="portfolio-intro-label">Hello, I'm</p>
          <h1 id="portfolio-name" className="portfolio-name">RAJAVARMAN<span> G.R.</span></h1>
          <p className="portfolio-role">I investigate networks.<br /><em>I engineer for resilience.</em></p>
          <p className="portfolio-summary">Cybersecurity student and community leader exploring defensive security, network engineering and IT/OT systems. I build practical tools, ask better questions and learn from what the evidence reveals.</p>
          <div className="portfolio-intro-actions">
            <Link className="button-primary" to="/projects">Explore my work</Link><Link className="button-secondary" to="/about">About me <ArrowUpRight size={16} /></Link>
            <a className="button-secondary" href="/resume.pdf" download="Rajavarman_GR_Resume.pdf"><Download size={16} /> My résumé</a>
          </div>
          <div className="portfolio-intro-socials"><a href="https://github.com/Rajavarman-GR" target="_blank" rel="noreferrer"><Code2 size={16} /> GitHub</a><a href="https://www.linkedin.com/in/rajavarman-g-r/" target="_blank" rel="noreferrer"><BriefcaseBusiness size={16} /> LinkedIn</a><span>EXPECTED GRADUATION / 2027</span></div>
        </div>
        <div className="portfolio-planet" aria-hidden="true"><Suspense fallback={null}><NetworkSphere /></Suspense><span className="portfolio-planet-light" /></div>
        <a className="portfolio-scroll-cue" href="#my-story"><span>SCROLL TO ENTER</span><ArrowDown size={16} /></a>
        <span className="portfolio-coordinate" aria-hidden="true">13° N / 80° E&nbsp;&nbsp;·&nbsp;&nbsp;SIGNAL ACTIVE</span>
      </section>

      <div id="my-story"><a className="skip-story" href="#snapshot">Skip animation</a><ScrollEncounter /></div>

      <ProfileSnapshot />
      <section className="portfolio-about-strip portfolio-section-wrap" aria-labelledby="portfolio-perspective">
        <Reveal className="portfolio-section-heading"><p className="portfolio-overline">BEYOND THE CODE / 001</p><h2 id="portfolio-perspective">A person first.<br /><span>A security mindset always.</span></h2></Reveal>
        <Reveal delay={100} className="portfolio-about-copy"><p>I'm currently pursuing a B.Tech in Computer Science and Engineering with a specialization in Cybersecurity at B.S. Abdur Rahman Crescent Institute of Science and Technology, graduating in 2027.</p><p>As President of the Crescent Cybertronics Security Club, I help bring people together around cybersecurity learning, technical events and hands-on exploration.</p><Link to="/about" className="portfolio-inline-link">More about my journey <ArrowUpRight size={18} /></Link></Reveal>
      </section>

      <section className="portfolio-expertise portfolio-section-wrap" aria-labelledby="portfolio-focus">
        <Reveal><p className="portfolio-overline">WHAT DRIVES ME / 002</p><h2 id="portfolio-focus" className="portfolio-section-title">Where I focus my energy<span>.</span></h2></Reveal>
        <div className="portfolio-expertise-grid">{capabilities.map((entry, index) => <Reveal delay={index * 90} className="portfolio-expertise-item" key={entry.domain}><span>PRACTICAL EXPERIENCE</span><h3>{entry.domain}</h3><p>{entry.evidence}</p><p>{entry.tools.join(" / ")}</p><Link to={"/projects/"+entry.project}>Project evidence</Link><ArrowUpRight size={18} aria-hidden="true" /></Reveal>)}</div>
      </section>

      <div className="portfolio-section-wrap"><article className="folio-panel"><small>Learning interests</small><h3>Security operations, incident response and wireless security</h3><p>Areas for further study include alert triage, incident documentation and the trust boundaries of public Wi-Fi. The linked lab work provides a starting point for exploring network evidence.</p><Link to="/research">Explore lab evidence</Link></article><SkillMap /></div>
      <section className="portfolio-featured portfolio-section-wrap" aria-labelledby="portfolio-signature">
        <Reveal className="portfolio-featured-heading"><div><p className="portfolio-overline">PROOF OF PRACTICE / 003</p><h2 id="portfolio-signature" className="portfolio-section-title">Signature work<span>.</span></h2><p>Two projects that reflect how I think, investigate and build — not the whole story, but an important part of it.</p></div><Link to="/projects" className="portfolio-inline-link">Explore all work <ArrowUpRight size={16} /></Link></Reveal>
        <div className="portfolio-featured-list">{signature.map((project, index) => <Reveal className="portfolio-signature-card" key={project.slug} delay={index * 100}><div className="portfolio-signature-meta"><span>SIGNATURE PROJECT / 0{index + 1}</span><span>{project.category}</span></div><div className="portfolio-signature-inner"><Link to={`/projects/${project.slug}#demo`} aria-label={`Explore the ${project.title} demo`} className="portfolio-signature-visual"><img src={project.images?.[0]?.src} alt={project.images?.[0]?.alt || project.title} loading="lazy" /></Link><div className="portfolio-signature-copy"><span className="portfolio-signature-number">0{index + 1}</span><h3>{project.title}</h3><p className="portfolio-signature-subtitle">{project.subtitle}</p><p>{project.work}</p><p>{project.technologies.join(" / ")}</p><p className="portfolio-signature-impact"><strong>Why it matters</strong>{project.result}</p><div className="portfolio-signature-links"><Link to={`/projects/${project.slug}`}>Read the case study <ArrowUpRight size={17} /></Link><a href={project.githubUrl} target="_blank" rel="noreferrer">View source <Code2 size={16} /></a></div></div></div></Reveal>)}</div>
      </section>

      <section className="portfolio-next-step portfolio-section-wrap"><Reveal><span className="portfolio-overline">THE NEXT CHAPTER / 004</span><h2>Let's build<br /><em>something secure.</em></h2><p>I'm looking to grow through challenging security work, collaborative learning and meaningful technical conversations.</p><div><a href="https://github.com/Rajavarman-GR">GitHub</a><a href="https://www.linkedin.com/in/rajavarman-g-r/">LinkedIn</a><a href="/resume.pdf" download>Download resume</a><Link to="/contact" className="button-primary">Let's connect <MoveUpRight size={16} /></Link></div></Reveal></section>
    </div>
  )
}
