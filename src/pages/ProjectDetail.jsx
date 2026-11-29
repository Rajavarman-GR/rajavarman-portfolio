import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight, Code2 } from 'lucide-react'
import { projects } from '../data/projects'
import Reveal from '../components/effects/Reveal'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug)

  if (!project) {
    return <main className="min-h-[65vh] px-6 py-24"><h1 className="font-display text-4xl">Project not found</h1><Link to="/projects" className="mt-6 inline-flex items-center gap-2"><ArrowLeft size={16} /> Back to projects</Link></main>
  }

  const details = project.caseStudy

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <Link to="/projects" className="mb-12 inline-flex items-center gap-2 text-sm text-muted hover:text-accent"><ArrowLeft size={16} /> All projects</Link>
      <Reveal className="max-w-4xl">
        <p className="eyebrow">{project.number} / {project.category}</p>
        <h1 className="mt-5 font-display text-4xl leading-tight md:text-6xl">{project.title}</h1>
        <p className="mt-4 text-lg text-muted">{project.subtitle}</p>
        <p className="mt-8 max-w-3xl leading-8 text-muted">{project.description}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={project.githubUrl} target="_blank" rel="noreferrer" className="button-primary"><Code2 size={16} /> View source code <ArrowUpRight size={15} /></a>
          <Link to="/contact" className="button-secondary">Discuss this project <ArrowUpRight size={15} /></Link>
        </div>
      </Reveal>

      <Reveal className="project-summary-panel mt-16">
        <p className="eyebrow">PROJECT SUMMARY</p>
        <h2 className="mt-4 font-display text-3xl">Problem, work and result.</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <p className="leading-7 text-muted"><strong className="text-ink">Problem:</strong> {project.problem}</p>
          <p className="leading-7 text-muted"><strong className="text-ink">Work:</strong> {project.work}</p>
          <p className="leading-7 text-muted"><strong className="text-ink">Result:</strong> {project.result}</p>
        </div>
      </Reveal>

      <Reveal className="mt-16 border-t border-line py-12">
        <p className="eyebrow">01 / OVERVIEW</p>
        <h2 className="mt-4 font-display text-3xl">Project overview</h2>
        <p className="mt-5 max-w-4xl leading-8 text-muted">{details.overview}</p>
      </Reveal>

      {project.images?.length > 0 && (
        <Reveal className="border-t border-line py-12" aria-label="Project visuals">
          <p className="eyebrow">VISUAL SYSTEM MAP</p>
          {project.images.map((image) => (
            <figure key={image.src} className="mt-8">
              <img src={image.src} alt={image.alt} loading="lazy" className="w-full border border-line bg-white" />
              <figcaption className="mt-3 text-sm text-muted">{image.caption}</figcaption>
            </figure>
          ))}
        </Reveal>
      )}

      <Reveal className="border-t border-line py-12">
        <p className="eyebrow">02 / ARCHITECTURE</p>
        <h2 className="mt-4 font-display text-3xl">System architecture</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">{details.architecture.map((item, index) => <li key={item} className="border border-line p-5 leading-7 text-muted"><span className="mb-3 block text-sm text-accent">{String(index + 1).padStart(2, '0')}</span>{item}</li>)}</ul>
      </Reveal>

      <Reveal className="border-t border-line py-12">
        <p className="eyebrow">03 / IMPLEMENTATION</p>
        <h2 className="mt-4 font-display text-3xl">Key implementation areas</h2>
        <ul className="mt-8 space-y-4">{project.features.map((feature, index) => <li key={feature} className="flex gap-4 border-b border-line pb-4"><span className="text-sm text-accent">{String(index + 1).padStart(2, '0')}</span><span className="leading-7 text-muted">{feature}</span></li>)}</ul>
      </Reveal>

      <Reveal className="border-t border-line py-12">
        <p className="eyebrow">04 / VALIDATION</p>
        <h2 className="mt-4 font-display text-3xl">Testing and technical boundaries</h2>
        <ul className="mt-8 space-y-4">{details.validation.map((item) => <li key={item} className="leading-7 text-muted">{item}</li>)}</ul>
        <p className="mt-8 border-l-2 border-accent pl-5 leading-7 text-muted">{details.scopeNote}</p>
      </Reveal>

      <Reveal className="mt-12 border-y border-line py-12">
        <p className="eyebrow">TECHNOLOGIES</p>
        <div className="mt-6 flex flex-wrap gap-3">{project.technologies.map((technology) => <span key={technology} className="project-tech-tag">{technology}</span>)}</div>
      </Reveal>
    </main>
  )
}
