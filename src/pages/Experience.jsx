import { ArrowUpRight, BriefcaseBusiness, GraduationCap } from 'lucide-react'
import { leadershipExperience, professionalExperience } from '../data/experience'

function ExperienceCard({ item }) {
  return <article className="grid gap-5 border-b border-line py-8 md:grid-cols-[100px_1fr]">
    <div className="text-sm tracking-widest text-accent">{item.number}</div>
    <div>
      <div className="flex flex-wrap items-center gap-3"><h3 className="font-display text-2xl md:text-3xl">{item.role}</h3><span className="border border-line px-3 py-1 text-xs text-muted">{item.type}</span></div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted"><span>{item.organization}</span><span>{item.period}</span></div>
      <p className="mt-5 max-w-2xl leading-8 text-muted">{item.description}</p>
      {item.highlights?.length > 0 && <ul className="mt-5 space-y-2">{item.highlights.map((highlight) => <li key={highlight} className="flex items-start gap-3 text-sm text-muted"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{highlight}</li>)}</ul>}
    </div>
  </article>
}

export default function Experience() {
  return <main className="mx-auto max-w-6xl px-6 py-20">
    <section className="max-w-3xl"><p className="text-sm uppercase tracking-[0.2em] text-accent">Professional Journey</p><h1 className="mt-6 font-display text-5xl leading-tight md:text-7xl">Experience & <br /><span className="italic text-accent">Leadership.</span></h1><p className="mt-8 max-w-2xl leading-8 text-muted">My professional journey, cybersecurity experience and involvement in the student cybersecurity community.</p></section>
    <section className="mt-24"><div className="mb-5 flex items-center gap-3"><BriefcaseBusiness size={20} className="text-accent" /><h2 className="font-display text-3xl">Professional Experience</h2></div>{professionalExperience.map((item) => <ExperienceCard key={item.number} item={item} />)}</section>
    <section className="mt-24"><div className="mb-5 flex items-center gap-3"><GraduationCap size={22} className="text-accent" /><h2 className="font-display text-3xl">Leadership & Community</h2></div>{leadershipExperience.map((item) => <ExperienceCard key={item.number} item={item} />)}</section>
    <section className="mt-24 border-y border-line py-12"><p className="text-sm uppercase tracking-widest text-accent">Resume</p><div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-center"><div><h2 className="font-display text-3xl">Want to know more?</h2><p className="mt-3 text-muted">Explore my resume for a summary of my education, skills and experience.</p></div><a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf" className="inline-flex w-fit items-center gap-3 border border-ink px-6 py-4 text-sm transition hover:bg-ink hover:text-white">Download Resume <ArrowUpRight size={17} /></a></div></section>
  </main>
}
