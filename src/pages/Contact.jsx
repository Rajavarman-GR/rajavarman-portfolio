import { ArrowUpRight, BriefcaseBusiness, Code2, Mail, MapPin } from 'lucide-react'

const contactLinks = [
  { title: 'Email', value: 'rajavarmangr@gmail.com', href: 'mailto:rajavarmangr@gmail.com', icon: Mail },
  { title: 'LinkedIn', value: 'Professional Profile', href: 'https://www.linkedin.com/in/rajavarman-g-r/', icon: BriefcaseBusiness },
  { title: 'GitHub', value: 'Project Repositories', href: 'https://github.com/Rajavarman-GR', icon: Code2 },
]

export default function Contact() {
  return <div className="mx-auto max-w-6xl px-6 py-20">
    <section className="max-w-4xl"><p className="text-sm uppercase tracking-[0.2em] text-accent">Get in Touch</p><h1 className="mt-6 font-display text-5xl leading-tight md:text-7xl">Let's build<br /><span className="italic text-accent">something secure.</span></h1><p className="mt-8 max-w-2xl text-base leading-8 text-muted">I am interested in cybersecurity, security engineering, network and OT security, and cyber operations. Feel free to connect for professional discussions, opportunities or technical collaborations.</p></section>
    <section className="mt-20 grid gap-12 md:grid-cols-[1.2fr_0.8fr]">
      <div><p className="text-sm uppercase tracking-widest text-accent">Contact Information</p><div className="mt-6">{contactLinks.map((item) => { const Icon = item.icon; return <a key={item.title} href={item.href} target={item.title === 'Email' ? undefined : '_blank'} rel={item.title === 'Email' ? undefined : 'noreferrer'} className="group flex items-center justify-between border-b border-line py-7"><div className="flex items-center gap-5"><Icon size={21} className="text-accent" /><div><h2 className="font-medium">{item.title}</h2><p className="mt-1 text-sm text-muted">{item.value}</p></div></div><ArrowUpRight size={19} className="text-muted transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" /></a>})}</div></div>
      <aside className="flex flex-col justify-between border border-line p-8 md:p-10"><div><p className="text-sm uppercase tracking-widest text-accent">Location</p><div className="mt-6 flex items-center gap-3"><MapPin size={20} className="text-accent" /><span>Chennai, Tamil Nadu, India</span></div></div><div className="mt-16"><p className="font-display text-3xl">Have a project or opportunity?</p><p className="mt-4 leading-7 text-muted">I would be glad to hear about it. Reach out through email.</p><a href="mailto:rajavarmangr@gmail.com" className="mt-7 inline-flex items-center gap-3 bg-royal px-6 py-4 text-sm text-white transition hover:bg-midnight">Send an Email <ArrowUpRight size={17} /></a></div></aside>
    </section>
  </div>
}
