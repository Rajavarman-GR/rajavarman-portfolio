import { skillGroups } from '../data/skills'

export default function SkillSection() {
  return <section className="mt-20 border-t border-line pt-12">
    <p className="text-xs uppercase tracking-[0.2em] text-accent">Technical Capabilities</p>
    <h2 className="mt-4 font-display text-4xl">Skills & Technologies.</h2>
    <div className="mt-10 grid gap-5 md:grid-cols-2">{skillGroups.map((group) => <article key={group.number} className="border border-line p-7"><p className="text-xs text-accent">{group.number}</p><h3 className="mt-5 font-display text-2xl">{group.title}</h3><p className="mt-3 text-sm leading-6 text-muted">{group.description}</p><div className="mt-7 flex flex-wrap gap-2">{group.skills.map((skill) => <span key={skill} className="border border-line px-3 py-2 text-xs">{skill}</span>)}</div></article>)}</div>
  </section>
}
