import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import ProjectCard from '../components/ProjectCard'
import Reveal from '../components/effects/Reveal'
import { projects } from '../data/projects'

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState('All')
  const categories = ['All', ...new Set(projects.map((project) => project.category))]
  const filteredProjects = activeCategory === 'All' ? projects : projects.filter((project) => project.category === activeCategory)

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <Reveal className="max-w-3xl">
        <p className="eyebrow">SELECTED WORK / TECHNICAL PORTFOLIO</p>
        <h1 className="mt-6 font-display text-5xl md:text-7xl">Projects &<br /><span className="italic text-accent">engineering.</span></h1>
        <p className="mt-7 leading-8 text-muted">A collection of cybersecurity and network-engineering projects focused on practical implementation, investigation and defensive security. Each case study explains the technical work and the capabilities it demonstrates.</p>
      </Reveal>

      <section className="mt-14">
        <Reveal className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex flex-wrap gap-3" role="group" aria-label="Filter projects by category">
            {categories.map((category) => (
              <button key={category} type="button" aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)} className={`border px-5 py-3 text-sm transition ${activeCategory === category ? 'border-accent bg-accent text-white' : 'border-line text-muted hover:border-accent hover:text-accent'}`}>
                {category}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted">{filteredProjects.length} PROJECT{filteredProjects.length === 1 ? '' : 'S'} SHOWN</p>
        </Reveal>
        <div className="mt-9 grid gap-8">
          {filteredProjects.map((project) => <ProjectCard key={project.slug} project={project} />)}
        </div>
      </section>

      <Reveal className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-line pt-8">
        <p className="max-w-xl text-sm leading-7 text-muted">Interested in the implementation details or the engineering decisions behind a project?</p>
        <a className="text-link" href="https://github.com/Rajavarman-GR" target="_blank" rel="noreferrer">Explore GitHub <ArrowUpRight size={16} /></a>
      </Reveal>
    </main>
  )
}
