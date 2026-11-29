import { CheckCircle2 } from 'lucide-react'
import { ArrowUpRight, Code2 } from 'lucide-react'
import { Link } from 'react-router'

export default function ProjectCard({ project }) {
  return <article className="group border border-line bg-white/30 p-7 transition hover:border-accent sm:p-9">
    <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs font-semibold uppercase tracking-widest text-accent">{project.number} / {project.category}</span><span className="border border-line px-3 py-1 text-xs text-muted">{project.status}</span></div>
    <h2 className="mt-10 font-display text-3xl sm:text-4xl">{project.title}</h2>
    <p className="mt-3 text-sm italic text-accent">{project.subtitle}</p>
    <p className="mt-6 text-sm leading-7 text-muted">{project.description}</p>
    <div className="mt-9 border-t border-line pt-7"><p className="text-xs font-semibold uppercase tracking-widest">Key Contributions</p><ul className="mt-5 space-y-3">{project.features.map((feature) => <li key={feature} className="flex gap-3 text-sm leading-6 text-muted"><CheckCircle2 size={16} className="mt-1 shrink-0 text-accent" />{feature}</li>)}</ul></div>
    <div className="mt-9 border-t border-line pt-6"><p className="text-xs uppercase tracking-widest text-muted">Technology Stack</p><div className="mt-4 flex flex-wrap gap-2">{project.technologies.map((tech) => <span key={tech} className="border border-line px-3 py-2 text-xs">{tech}</span>)}</div></div>
    <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-line pt-5"><Link to={`/projects/${project.slug}`} className="inline-flex items-center gap-2 text-sm font-medium hover:text-accent">View case study <ArrowUpRight size={16} /></Link><a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent"><Code2 size={16} /> Source code</a></div>
  </article>
}
