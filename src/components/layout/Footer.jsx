import { ArrowUpRight } from 'lucide-react'
import { Link as RouterLink } from 'react-router'

const currentYear = new Date().getFullYear()

export default function Footer() {
  return <footer className="border-t border-line">
    <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
      <div><RouterLink to="/" className="font-display text-xl font-semibold">Rajavarman G.R.<span className="text-accent">.</span></RouterLink><p className="mt-3 text-sm text-muted">Chennai, Tamil Nadu, India</p><p className="mt-2 text-sm"><a href="mailto:rajavarmangr@gmail.com" className="text-muted hover:text-accent">rajavarmangr@gmail.com</a></p></div>
      <div><p className="text-xs uppercase tracking-widest text-accent">Explore</p><div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted"><RouterLink to="/projects" className="hover:text-accent">Projects</RouterLink><RouterLink to="/experience" className="hover:text-accent">Experience</RouterLink><RouterLink to="/contact" className="hover:text-accent">Contact</RouterLink></div></div>
      <div><p className="text-xs uppercase tracking-widest text-accent">Elsewhere</p><div className="mt-4 flex flex-wrap gap-x-5 gap-y-3 text-sm"><a href="https://github.com/Rajavarman-GR" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-accent">GitHub <ArrowUpRight size={13} /></a><a href="https://www.linkedin.com/in/rajavarman-g-r/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-muted hover:text-accent">LinkedIn <ArrowUpRight size={13} /></a></div></div>
    </div>
    <div className="border-t border-line"><p className="mx-auto max-w-6xl px-6 py-5 text-xs text-muted">© {currentYear} Rajavarman G.R. All rights reserved.</p></div>
  </footer>
}
