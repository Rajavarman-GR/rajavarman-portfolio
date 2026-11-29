import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight, Code2 } from 'lucide-react'
import { projects } from '../data/projects'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug)

  if (!project) {
    return <main className="min-h-[65vh] px-6 py-24"><h1 className="font-display text-4xl">Project not found</h1><Link to="/projects" className="mt-6 inline-flex items-center gap-2"><ArrowLeft size={16} /> Back to projects</Link></main>
  }

  const details = project.caseStudy

  return <main className="mx-auto max-w-6xl px-6 py-20">
    <Link to="/projects" className="mb-12 inline-flex items-center gap-2 text-sm text-muted hover:text-accent"><ArrowLeft size={16} /> All projects</Link>
    <div className="max-w-4xl">
      <p className="text-sm uppercase tracking-[0.2em] text-accent">{project.number} / {project.category}</p>
      <h1 className="mt-5 font-display text-4xl leading-tight md:text-6xl">{project.title}</h1>
      <p className="mt-4 text-lg text-muted">{project.subtitle}</p>
      <p className="mt-8 max-w-3xl leading-8 text-muted">{project.description}</p>
      <div className="mt-8 flex flex-wrap gap-4"><a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-sm text-white hover:bg-accent"><Code2 size={16} /> View source code <ArrowUpRight size={15} /></a></div>
    </div>

    <section className="mt-20 border-t border-line py-12"><p className="text-sm uppercase tracking-widest text-accent">01 / Overview</p><h2 className="mt-4 font-display text-3xl">Project overview</h2><p className="mt-5 max-w-4xl leading-8 text-muted">{details.overview}</p></section>
    {project.images?.length > 0 && <section className="border-t border-line py-12" aria-label="Project visuals">{project.images.map((image) => <figure key={image.src} className="mt-10"><img src={image.src} alt={image.alt} loading="lazy" className="w-full border border-line" /><figcaption className="mt-3 text-sm text-muted">{image.caption}</figcaption></figure>)}</section>}
    <section className="border-t border-line py-12"><p className="text-sm uppercase tracking-widest text-accent">02 / Architecture</p><h2 className="mt-4 font-display text-3xl">System architecture</h2><ul className="mt-8 grid gap-4 md:grid-cols-2">{details.architecture.map((item, index) => <li key={item} className="border border-line p-5 leading-7 text-muted"><span className="mb-3 block text-sm text-accent">{String(index + 1).padStart(2, '0')}</span>{item}</li>)}</ul></section>
    <section className="border-t border-line py-12"><p className="text-sm uppercase tracking-widest text-accent">03 / Implementation</p><h2 className="mt-4 font-display text-3xl">Key implementation areas</h2><ul className="mt-8 space-y-4">{project.features.map((feature, index) => <li key={feature} className="flex gap-4 border-b border-line pb-4"><span className="text-sm text-accent">{String(index + 1).padStart(2, '0')}</span><span className="leading-7 text-muted">{feature}</span></li>)}</ul></section>
    <section className="border-t border-line py-12"><p className="text-sm uppercase tracking-widest text-accent">04 / Validation</p><h2 className="mt-4 font-display text-3xl">Testing and technical boundaries</h2><ul className="mt-8 space-y-4">{details.validation.map((item) => <li key={item} className="leading-7 text-muted">{item}</li>)}</ul><p className="mt-8 border-l-2 border-accent pl-5 leading-7 text-muted">{details.scopeNote}</p></section>
    <section className="mt-12 border-y border-line py-12"><p className="text-sm uppercase tracking-widest text-accent">Technologies</p><div className="mt-6 flex flex-wrap gap-3">{project.technologies.map((technology) => <span key={technology} className="border border-line px-4 py-2 text-sm">{technology}</span>)}</div></section>
  </main>
}
