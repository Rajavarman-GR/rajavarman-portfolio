import { ArrowUpRight, BriefcaseBusiness, CheckCircle2, Code2 } from 'lucide-react'
import { Link } from 'react-router'
import Reveal from './effects/Reveal'

export default function ProjectCard({ project }) {
  return (
    <Reveal as="article" className="group project-card-premium">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="eyebrow">{project.number} / {project.category}</span>
        <span className="project-status">{project.status}</span>
      </div>
      <h2 className="mt-9 font-display text-3xl sm:text-4xl">{project.title}</h2>
      <p className="mt-3 text-sm italic text-accent">{project.subtitle}</p>
      <p className="mt-6 text-sm leading-7 text-muted">{project.description}</p>

      <div className="project-career-panel mt-8">
        <div className="flex items-center gap-2 text-accent"><BriefcaseBusiness size={16} /><p className="eyebrow">CAREER RELEVANCE</p></div>
        <p className="mt-3 text-sm leading-7">{project.careerRelevance}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.careerSignals?.map((signal) => <span className="career-signal" key={signal}>{signal}</span>)}
        </div>
      </div>

      <div className="mt-9 border-t border-line pt-7">
        <p className="eyebrow">KEY CONTRIBUTIONS</p>
        <ul className="mt-5 space-y-3">
          {project.features.map((feature) => (
            <li key={feature} className="flex gap-3 text-sm leading-6 text-muted">
              <CheckCircle2 size={16} className="mt-1 shrink-0 text-accent" />{feature}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-9 border-t border-line pt-6">
        <p className="eyebrow">TECHNOLOGY STACK</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.technologies.map((tech) => <span key={tech} className="project-tech-tag">{tech}</span>)}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-line pt-5">
        <Link to={`/projects/${project.slug}`} className="text-link">View case study <ArrowUpRight size={16} /></Link>
        <a href={project.githubUrl} target="_blank" rel="noreferrer" className="text-link text-muted"><Code2 size={16} /> Source code</a>
      </div>
    </Reveal>
  )
}
