import { useState } from 'react'
import ProjectCard from '../components/ProjectCard'
import { projects } from '../data/projects'

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState('All')
  const categories = ['All', ...new Set(projects.map((project) => project.category))]
  const filteredProjects = activeCategory === 'All' ? projects : projects.filter((project) => project.category === activeCategory)

  return <main className="mx-auto max-w-6xl px-6 py-20">
    <section className="max-w-3xl"><p className="text-sm uppercase tracking-[0.2em] text-accent">Selected Work</p><h1 className="mt-6 font-display text-5xl md:text-7xl">Projects &<br /><span className="italic text-accent">Engineering.</span></h1><p className="mt-7 leading-8 text-muted">A collection of cybersecurity and network engineering projects focused on practical implementation, investigation and security testing.</p></section>
    <section className="mt-16"><div className="flex flex-wrap gap-3">{categories.map((category) => <button key={category} type="button" aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)} className={`border px-5 py-3 text-sm transition ${activeCategory === category ? 'border-ink bg-ink text-white' : 'border-line text-muted hover:border-ink hover:text-ink'}`}>{category}</button>)}</div><div className="mt-10 grid gap-8">{filteredProjects.map((project) => <ProjectCard key={project.slug} project={project} />)}</div></section>
  </main>
}
