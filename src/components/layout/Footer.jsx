import { ArrowUpRight, BriefcaseBusiness, Code2, Mail } from 'lucide-react'
import { Link } from 'react-router'

const currentYear = new Date().getFullYear()

export default function Footer() {
  return <footer className="site-footer">
    <div className="footer-main mx-auto max-w-7xl px-6">
      <div className="footer-callout"><div><p className="eyebrow footer-callout-label">HAVE A SECURITY CHALLENGE IN MIND?</p><h2 className="mt-4 max-w-3xl font-display text-4xl leading-tight text-white sm:text-5xl">Let's connect ideas with practical security.</h2></div><Link to="/contact" className="footer-contact-link">Start a conversation <ArrowUpRight size={17} /></Link></div>
      <div className="footer-columns">
        <div><Link to="/" className="footer-brand">Rajavarman G.R.<span>.</span></Link><p className="mt-3 max-w-xs text-sm leading-6 text-white/70">Security engineering, network defence and cyber operations.</p><p className="mt-5 text-xs tracking-widest text-white/70">CHENNAI, TAMIL NADU, INDIA</p><a className="mt-3 inline-flex items-center gap-2 text-sm text-white/70 hover:text-white" href="mailto:rajavarmangr@gmail.com"><Mail size={14} /> rajavarmangr@gmail.com</a></div>
        <div><p className="footer-label">NAVIGATE</p><div className="mt-4 grid gap-3 text-sm text-white/65"><Link to="/about">About</Link><Link to="/projects">Projects</Link><Link to="/experience">Experience</Link><Link to="/contact">Contact</Link></div></div>
        <div><p className="footer-label">CONNECT</p><div className="mt-4 grid gap-3 text-sm text-white/65"><a className="footer-social" href="https://github.com/Rajavarman-GR" target="_blank" rel="noreferrer"><Code2 size={15} /> GitHub <ArrowUpRight size={12} /></a><a className="footer-social" href="https://www.linkedin.com/in/rajavarman-g-r/" target="_blank" rel="noreferrer"><BriefcaseBusiness size={15} /> LinkedIn <ArrowUpRight size={12} /></a></div></div>
      </div>
    </div>
    <div className="footer-bottom"><div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-6 py-5 text-xs text-white/70"><span>© {currentYear} Rajavarman G.R. All rights reserved.</span><span>BUILT WITH CURIOSITY / SECURED BY DESIGN</span></div></div>
  </footer>
}
