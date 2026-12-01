import SignalField from './effects/SignalField'
import { ArrowUpRight, Code2 } from 'lucide-react'
import { Link } from 'react-router'
import Reveal from './effects/Reveal'

export default function ProjectCard({ project }) {
  return (
    <Reveal as="article" className="archive-project"><SignalField variant={project.slug.includes("sdwan")?1:2} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="eyebrow">{project.category}</span>
        <span className="project-status">{project.status}</span>
      </div>
      <h2 className="mt-9 font-display text-3xl sm:text-4xl">{project.title}</h2>
      <p className="mt-3 text-sm italic text-accent">{project.subtitle}</p>
      <p className="mt-6 text-sm leading-7 text-muted">{project.description}</p>

      <div className="mt-9 border-t border-line pt-6">
        <div className="flex flex-wrap gap-2" aria-label="Technology stack">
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
