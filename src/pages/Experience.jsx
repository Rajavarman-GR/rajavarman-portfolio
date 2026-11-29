import { ArrowUpRight, BriefcaseBusiness, GraduationCap } from 'lucide-react'
import { leadershipExperience, professionalExperience } from '../data/experience'
import Reveal from '../components/effects/Reveal'

function ExperienceCard({ item, index }) {
  return (
    <article className="experience-row grid gap-5 border-b border-line py-8 md:grid-cols-[100px_1fr]">
      <div className="text-sm tracking-widest text-accent">{item.number || String(index + 1).padStart(2, '0')}</div>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-2xl md:text-3xl">{item.role}</h3>
          <span className="border border-line px-3 py-1 text-xs text-muted">{item.type}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted"><span>{item.organization}</span>{item.period !== item.type && <span>{item.period}</span>}</div>
        <p className="mt-5 max-w-2xl leading-8 text-muted">{item.description}</p>
        {item.highlights?.length > 0 && (
          <ul className="mt-5 space-y-2">
            {item.highlights.map((highlight) => <li key={highlight} className="flex items-start gap-3 text-sm text-muted"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{highlight}</li>)}
          </ul>
        )}
      </div>
    </article>
  )
}

export default function Experience() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <Reveal className="max-w-3xl">
        <p className="eyebrow">PROFESSIONAL JOURNEY</p>
        <h1 className="mt-6 font-display text-5xl leading-tight md:text-7xl">Experience &<br /><span className="italic text-accent">leadership.</span></h1>
        <p className="mt-8 max-w-2xl leading-8 text-muted">Professional exposure, student leadership and continued involvement in the cybersecurity community.</p>
      </Reveal>

      <section className="mt-20">
        <Reveal className="mb-5 flex items-center gap-3"><BriefcaseBusiness size={20} className="text-accent" /><h2 className="font-display text-3xl">Professional experience</h2></Reveal>
        {professionalExperience.map((item, index) => <Reveal key={item.number || item.organization} delay={index * 80}><ExperienceCard item={item} index={index} /></Reveal>)}
      </section>

      <section className="mt-20">
        <Reveal className="mb-5 flex items-center gap-3"><GraduationCap size={22} className="text-accent" /><h2 className="font-display text-3xl">Leadership & community</h2></Reveal>
        {leadershipExperience.map((item, index) => <Reveal key={item.number || item.organization} delay={index * 80}><ExperienceCard item={item} index={index} /></Reveal>)}
      </section>

      <Reveal className="mt-20 border-y border-line py-12">
        <p className="eyebrow">RESUME</p>
        <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div><h2 className="font-display text-3xl">Want to know more?</h2><p className="mt-3 text-muted">Explore my resume for a summary of my education, skills and experience.</p></div>
          <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf" className="button-primary w-fit">Download resume <ArrowUpRight size={17} /></a>
        </div>
      </Reveal>
    </div>
  )
}
