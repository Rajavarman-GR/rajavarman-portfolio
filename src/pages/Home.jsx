import { Link } from 'react-router'
import {
  ArrowDown,
  ArrowUpRight,
  Activity,
  Network,
  ShieldCheck,
  Terminal,
} from 'lucide-react'
import { projects } from '../data/projects'
import CyberParticleField from '../components/effects/CyberParticleField'
import Reveal from '../components/effects/Reveal'
import SOCChallenge from '../components/interactions/SOCChallenge'

const focusAreas = [
  {
    icon: ShieldCheck,
    title: 'Security Engineering',
    description: 'Secure system design, defensive controls and practical security implementation.',
  },
  {
    icon: Network,
    title: 'Network & OT Security',
    description: 'Network segmentation, packet analysis and infrastructure protection.',
  },
  {
    icon: Activity,
    title: 'Cyber Operations',
    description: 'Threat detection, vulnerability assessment and incident investigation.',
  },
]

export default function Home() {
  return (
    <div className="overflow-hidden">
      <div className="mx-auto max-w-7xl px-6">
        <section className="home-hero grid min-w-0 min-h-[78vh] items-center gap-10 py-16 lg:grid-cols-[1.12fr_0.88fr] lg:py-20">
          <div className="relative z-10 min-w-0">
            <Reveal>
              <p className="eyebrow mb-7">SECURITY ENGINEERING / CYBER OPERATIONS</p>
              <h1 className="home-title min-w-0 font-display text-5xl leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
                Engineering
                <br />
                <span className="italic text-accent">security.</span>
                <br />
                Defending systems.
              </h1>
              <p className="mt-8 max-w-xl text-base leading-8 text-muted">
                I'm Rajavarman G.R., a Cybersecurity-focused Computer Science student interested in security engineering, network defence, OT security operations and threat detection. I build practical tools and lab environments to understand and address security challenges.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link to="/projects" className="button-primary">
                  Explore projects <ArrowUpRight size={17} />
                </Link>
                <Link to="/contact" className="button-secondary">
                  Get in touch <ArrowUpRight size={16} />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={130} className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <p className="font-display text-3xl sm:text-4xl">2027</p>
                <p className="mt-1 text-[11px] leading-5 text-muted sm:text-xs">Expected graduation</p>
              </div>
              <div>
                <p className="font-display text-3xl sm:text-4xl">7.29</p>
                <p className="mt-1 text-[11px] leading-5 text-muted sm:text-xs">CGPA / 10</p>
              </div>
              <div>
                <p className="font-display text-3xl sm:text-4xl">01</p>
                <p className="mt-1 text-[11px] leading-5 text-muted sm:text-xs">Featured internship</p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={160} className="cyber-visual-panel">
            <div className="cyber-visual-grid" />
            <div className="cyber-visual-header">
              <span><span className="status-pulse" /> NETWORK INTELLIGENCE</span>
              <span>MODEL / 3D-01</span>
            </div>
            <CyberParticleField />
            <div className="cyber-visual-center-label">
              <span className="cyber-orbit-label">PACKET FLOW</span>
              <span className="cyber-orbit-value">SIGNAL / ANALYSIS</span>
            </div>
            <div className="cyber-visual-footer">
              <span>INTERACTIVE PARTICLE FIELD</span>
              <span>MOVE POINTER TO DISTURB</span>
            </div>
            <span className="cyber-corner cyber-corner-tl" />
            <span className="cyber-corner cyber-corner-br" />
          </Reveal>
        </section>

        <Reveal className="scroll-cue" delay={200}>
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown size={15} />
          <span className="scroll-cue-line" />
        </Reveal>

        <Reveal className="approach-strip">
          <div>
            <p className="eyebrow">MY APPROACH</p>
            <p className="approach-quote font-display">
              Understand the system. Investigate the signal. Engineer a stronger defence.
            </p>
          </div>
          <div className="approach-meta">
            <Terminal size={18} />
            <span>OBSERVE / ANALYSE / IMPROVE</span>
          </div>
        </Reveal>

        <section className="py-20">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">AREAS OF FOCUS</p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl">Where I build depth.</h2>
            </div>
            <Link to="/about" className="text-link">More about me <ArrowUpRight size={16} /></Link>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {focusAreas.map((item, index) => {
              const Icon = item.icon
              return (
                <Reveal key={item.title} delay={index * 90} className="focus-card">
                  <span className="focus-card-number">0{index + 1}</span>
                  <div className="focus-card-icon"><Icon size={21} /></div>
                  <h3 className="mt-7 font-display text-2xl">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{item.description}</p>
                </Reveal>
              )
            })}
          </div>
        </section>

        <section className="border-t border-line py-20">
          <Reveal className="section-heading-row">
            <div>
              <p className="eyebrow">TECHNICAL PORTFOLIO</p>
              <h2 className="mt-3 font-display text-4xl sm:text-5xl">Selected work.</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Projects that demonstrate how I approach network investigation, defensive architecture and practical detection engineering.</p>
            </div>
            <Link to="/projects" className="text-link">All projects <ArrowUpRight size={16} /></Link>
          </Reveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {projects.map((project, index) => (
              <Reveal key={project.slug} delay={index * 100} className="home-project-card">
                <div className="home-project-topline">
                  <span className="eyebrow">{project.number} / {project.category}</span>
                  <span className="project-index-mark">0{index + 1}</span>
                </div>
                <h3 className="mt-9 font-display text-3xl sm:text-4xl">{project.title}</h3>
                <p className="mt-2 text-sm italic text-accent">{project.subtitle}</p>
                <p className="mt-5 text-sm leading-7 text-muted">{project.description}</p>
                <div className="project-summary-panel mt-6">
                  <p className="eyebrow">PROJECT SUMMARY</p>
                  <p className="mt-2 text-sm leading-6"><strong>Problem:</strong> {project.problem}</p>
                  <p className="mt-2 text-sm leading-6"><strong>Result:</strong> {project.result}</p>
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <Link to={`/projects/${project.slug}`} className="text-link">Explore case study <ArrowUpRight size={16} /></Link>
                  <a href={project.githubUrl} target="_blank" rel="noreferrer" className="text-link text-muted">Source code <ArrowUpRight size={15} /></a>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal className="challenge-intro">
          <p className="eyebrow">A SMALL INTERACTIVE EXERCISE</p>
          <h2 className="mt-3 font-display text-4xl sm:text-5xl">Think like an analyst.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Try three short defensive-security scenarios. Identify the signal, review the evidence and see how an analyst might reason about it.</p>
        </Reveal>
        <SOCChallenge />

        <Reveal className="home-contact-cta">
          <div>
            <p className="eyebrow text-white/60">PROFESSIONAL CONNECTIONS</p>
            <h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight text-white sm:text-5xl">Curious about security. Focused on building what comes next.</h2>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/65">Open to connecting with cybersecurity professionals, mentors and teams working on security engineering, network defence and OT security.</p>
          </div>
          <Link to="/contact" className="button-primary button-primary-light mt-8">Let's connect <ArrowUpRight size={17} /></Link>
        </Reveal>
      </div>
    </div>
  )
}
