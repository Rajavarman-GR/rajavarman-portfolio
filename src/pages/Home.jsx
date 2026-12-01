import ChapterSignal from '../components/effects/ChapterSignal'
import { leadershipExperience, professionalExperience } from '../data/experience'
import { profile } from '../data/profile'
import { FeaturedActivities } from '../components/ProfessionalActivity'
import SkillMap from "../components/interactions/SkillMap"
import ProfileSnapshot from "../components/ProfileSnapshot"
import DecodedName from '../components/effects/DecodedName'
import SignalField from '../components/effects/SignalField'
import ProjectDemo from '../components/interactions/ProjectDemo'
import '../components/effects/cinematic.css'
import { Link } from 'react-router'
import { ArrowDown, ArrowUpRight, Download, Code2, BriefcaseBusiness, MoveUpRight } from 'lucide-react'
import Reveal from '../components/effects/Reveal'
import { capabilities } from '../data/capabilities'
import { projects } from '../data/projects'
import './portfolio-home.css'

export default function Home() {
  const signature = [projects.find((p) => p.slug === 'sdwan-it-ot-security-lab'), projects.find((p) => p.slug === 'network-packet-sniffer')].filter(Boolean)

  return (
    <div className="portfolio-home">

      <ChapterSignal /><section id="identity" className="portfolio-intro" aria-labelledby="portfolio-name">
        <SignalField />
        <div className="portfolio-intro-content">
          <div className="portfolio-intro-eyebrow"><span className="portfolio-live-dot" /> CYBERSECURITY ENGINEERING &amp; NETWORK DEFENCE / CHENNAI, INDIA</div>
          <p className="portfolio-intro-label">CYBER / ARCHIVE</p>
          <DecodedName />
          <p className="portfolio-role">I investigate networks.<br /><em>I engineer for resilience.</em></p>
          <p className="portfolio-summary">Final-year cybersecurity undergraduate in Chennai. My work connects network defence, IT/OT security and hands-on research with student leadership at Crescent Cybertronics Security Club.</p>
          <div className="portfolio-intro-actions">
            <Link className="button-primary" to="/projects">Explore my work</Link><Link className="button-secondary" to="/about">About me <ArrowUpRight size={16} /></Link>
            <a className="button-secondary" href="/resume.pdf" download="Rajavarman_GR_Resume.pdf"><Download size={16} /> My résumé</a><Link className="cinema-skip" to="/recruiter">Recruiter view</Link>
          </div>
          <div className="portfolio-intro-socials"><a href={profile.github} target="_blank" rel="noreferrer"><Code2 size={16} /> GitHub</a><a href={profile.linkedin} target="_blank" rel="noreferrer"><BriefcaseBusiness size={16} /> LinkedIn</a><span>EXPECTED GRADUATION / 2027</span></div>
        </div>
        <a className="portfolio-scroll-cue" href="#descent"><span>SCROLL TO EXPLORE</span><ArrowDown size={16} /></a>
        <span className="portfolio-coordinate" aria-hidden="true">13° N / 80° E&nbsp;&nbsp;·&nbsp;&nbsp;SIGNAL ACTIVE</span>
      </section>

      <div id="descent">
      <ProfileSnapshot />
      <section className="portfolio-about-strip portfolio-section-wrap" aria-labelledby="portfolio-perspective">
        <Reveal className="portfolio-section-heading"><p className="portfolio-overline">BEYOND THE CODE / 001</p><h2 id="portfolio-perspective">A person first.<br /><span>A security mindset always.</span></h2></Reveal>
        <Reveal delay={100} className="portfolio-about-copy"><p>I'm studying {profile.degree} with a specialisation in {profile.specialisation} at {profile.institution}. I expect to graduate in {profile.graduation}.</p><p>As President of the Crescent Cybertronics Security Club, I help bring people together around cybersecurity learning, technical events and hands-on exploration.</p><Link to="/about" className="portfolio-inline-link">More about my journey <ArrowUpRight size={18} /></Link></Reveal>
      </section>

      </div>
      <section id="capabilities" className="portfolio-expertise portfolio-section-wrap" aria-labelledby="portfolio-focus">
        <Reveal><p className="portfolio-overline">WHAT DRIVES ME / 002</p><h2 id="portfolio-focus" className="portfolio-section-title">Where I focus my energy<span>.</span></h2></Reveal>
        <div className="portfolio-expertise-grid">{capabilities.map((entry, index) => <Reveal delay={index * 90} className="portfolio-expertise-item" key={entry.domain}><span>PRACTICAL EXPERIENCE</span><h3>{entry.domain}</h3><p>{entry.evidence}</p><p>{entry.tools.join(" / ")}</p><Link to={"/projects/"+entry.project}>Project evidence</Link><ArrowUpRight size={18} aria-hidden="true" /></Reveal>)}</div>
      </section>

      <div className="portfolio-section-wrap"><article className="folio-panel"><small>Learning interests</small><h3>Security operations, incident response and wireless security</h3><p>Areas for further study include alert triage, incident documentation and the trust boundaries of public Wi-Fi. The linked lab work provides a starting point for exploring network evidence.</p><Link to="/research">Explore lab evidence</Link></article><SkillMap /></div>
      <section id="infrastructure" className="portfolio-featured portfolio-section-wrap" aria-labelledby="portfolio-signature">
        <Reveal className="portfolio-featured-heading"><div><p className="portfolio-overline">PROOF OF PRACTICE / 003</p><h2 id="portfolio-signature" className="portfolio-section-title">Signature work<span>.</span></h2><p>Two projects that reflect how I think, investigate and build — not the whole story, but an important part of it.</p></div><Link to="/projects" className="portfolio-inline-link">Explore all work <ArrowUpRight size={16} /></Link></Reveal>
        <div className="portfolio-featured-list">{signature.map((project, index) => <Reveal className="portfolio-signature-card" key={project.slug} delay={index * 100}><div className="portfolio-signature-meta"><span>SIGNATURE PROJECT / 0{index + 1}</span><span>{project.category}</span></div><div className="portfolio-signature-inner"><Link to={`/projects/${project.slug}#demo`} aria-label={`Explore the ${project.title} demo`} className="portfolio-signature-visual"><SignalField variant={index + 1} /></Link><div className="portfolio-signature-copy"><span className="portfolio-signature-number">0{index + 1}</span><h3>{project.title}</h3><a className="architecture-link" href={project.images[0].src} target="_blank" rel="noreferrer">Inspect full-size engineering diagram</a><p className="portfolio-signature-subtitle">{project.subtitle}</p><p>{project.work}</p><p>{project.technologies.join(" / ")}</p><p className="portfolio-signature-impact"><strong>Why it matters</strong>{project.result}</p><div className="portfolio-signature-links"><Link to={`/projects/${project.slug}`}>Read the case study <ArrowUpRight size={17} /></Link><a href={project.githubUrl} target="_blank" rel="noreferrer">View source <Code2 size={16} /></a></div></div></div><details className="simulation-drawer"><summary>Open educational simulation · Synthetic data</summary><ProjectDemo slug={project.slug} id={"demo-"+project.slug}/></details></Reveal>)}</div>
      </section>

      <div id="evolution"><section className="portfolio-section-wrap chapter-journey"><h2>Professional journey</h2><article><small>{profile.period}</small><h3>{profile.degree}</h3><p>{profile.institution}</p></article>{[...professionalExperience,...leadershipExperience].map(item=><article key={item.organization}><small>{item.type}</small><h3>{item.role}</h3><p>{item.organization}</p></article>)}<article><small>Ongoing research</small><h3>Wireless security</h3><Link to="/research">Wi-Fi Guardian</Link></article><Link to="/experience">View journey</Link></section><FeaturedActivities /><div className="portfolio-section-wrap research-brief"><p>Wireless research interests include Wi-Fi Guardian and Wi-Fi Sentinel.</p><Link to="/research">Explore wireless security research</Link><Link to="/experience">Professional journey</Link><Link to="/community">Club leadership and events</Link></div></div>
      <section id="horizon" className="portfolio-next-step portfolio-section-wrap"><Reveal><span className="portfolio-overline">CONTACT</span><h2>Let's build<br /><em>something secure.</em></h2><p>I'm looking to grow through challenging security work, collaborative learning and meaningful technical conversations.</p><div><a href={"mailto:"+profile.email}>Email</a><a href="#identity">Back to top</a><a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><a href="/resume.pdf" download>Download resume</a><Link to="/contact" className="button-primary">Let's connect <MoveUpRight size={16} /></Link></div></Reveal></section>
    </div>
  )
}
