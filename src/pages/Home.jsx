import { Link } from 'react-router'
import { ArrowUpRight, Download } from 'lucide-react'
import { projects } from '../data/projects'
import SentinelGrid from '../components/effects/SentinelGrid'
import DefenceStory from '../components/effects/DefenceStory'
import Reveal from '../components/effects/Reveal'
import CapabilitySection from '../components/CapabilitySection'

const credentials = [
  ['Graduating', '2027, B.Tech CSE (Cybersecurity)'],
  ['Certified', 'Fortinet NSE 3, OCI AI Foundations Associate'],
  ['In progress', 'CompTIA Security+'],
  ['Leading', 'President, Crescent Cybertronics Security Club'],
]

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <div className="mx-auto max-w-7xl px-6">
        <section className="home-hero grid min-w-0 min-h-[78vh] items-center gap-10 py-16 lg:grid-cols-[1.12fr_0.88fr] lg:py-20">
          <div className="hero-copy">
            <h1 className="home-title">I build and defend networks where IT meets OT.</h1>
            <p className="hero-lead">
              I’m Rajavarman G.R., a cybersecurity-focused Computer Science student in Chennai. My work covers network segmentation, traffic analysis and attack detection.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/projects" className="button-primary">View projects</Link>
              <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf" className="button-secondary"><Download size={16} /> Download resume</a>
            </div>
            <dl className="credential-list">
              {credentials.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>

          <Reveal delay={160} className="cyber-visual-panel">
            <div className="cyber-visual-grid" />
            <div className="cyber-visual-header">
              <span><span className="status-pulse" /> IT/OT Sentinel Core</span>
              <span>Lab model</span>
            </div>
            <SentinelGrid className="hero-canvas" />
            <div className="cyber-visual-footer">
              <span>Simulated network</span>
              <span>Move pointer to rotate</span>
            </div>
            <span className="cyber-corner cyber-corner-tl" />
            <span className="cyber-corner cyber-corner-br" />
          </Reveal>
        </section>

      </div>

      <DefenceStory />

      <div className="mx-auto max-w-7xl px-6">

        <CapabilitySection />

        <section className="border-t border-line py-20">
          <Reveal className="section-heading-row">
            <div>
              <h2 className="section-title">Selected projects</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">Projects that demonstrate how I approach network investigation, defensive architecture and practical detection engineering.</p>
            </div>
            <Link to="/projects" className="text-link">All projects <ArrowUpRight size={16} /></Link>
          </Reveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {projects.map((project, index) => (
              <Reveal key={project.slug} delay={index * 100} className="home-project-card">
                <div className="home-project-topline">
                  <span className="eyebrow">{project.category}</span>
                </div>
                <h3 className="mt-9 font-display text-3xl sm:text-4xl">{project.title}</h3>
                <p className="mt-2 text-sm italic text-accent">{project.subtitle}</p>
                <p className="mt-5 text-sm leading-7 text-muted">{project.description}</p>
                <p className="mt-4 text-sm leading-6 text-muted"><strong>Problem:</strong> {project.problem} <strong>Result:</strong> {project.result}</p>
                <div className="mt-7 flex flex-wrap items-center gap-5">
                  <Link to={`/projects/${project.slug}`} className="text-link">Explore case study <ArrowUpRight size={16} /></Link>
                  <a href={project.githubUrl} target="_blank" rel="noreferrer" className="text-link text-muted">Source code <ArrowUpRight size={15} /></a>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

      </div>
    </div>
  )
}
