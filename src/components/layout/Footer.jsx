import { profile } from '../../data/profile'
import { ArrowUpRight, BriefcaseBusiness, Code2, Mail } from 'lucide-react'
import { Link } from 'react-router'

const currentYear = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main mx-auto max-w-7xl px-6">
        <div className="footer-columns">
          <div>
            <Link to="/" className="footer-brand">
              Rajavarman G.R<span>.</span>
            </Link>
            <p className="mt-2 max-w-xs text-sm leading-6 text-muted">
              Security engineering, network defence and IT/OT resilience.
            </p>
            <p className="mt-3 text-xs text-muted">{profile.location}</p>
            <a
              className="mt-2 inline-flex items-center gap-2 text-sm text-ink hover:text-accent"
              href={`mailto:${profile.email}`}
            >
              <Mail size={14} /> {profile.email}
            </a>
          </div>
          <div>
            <p className="footer-label">Navigation</p>
            <div className="mt-3 grid gap-2 text-sm text-muted">
              <Link to="/projects">Projects</Link>
              <Link to="/about">About</Link>
              <Link to="/experience">Experience</Link>
              <Link to="/research">Lab Notebook</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/recruiter">Recruiter View</Link>
            </div>
          </div>
          <div>
            <p className="footer-label">Profiles</p>
            <div className="mt-3 grid gap-2 text-sm text-muted">
              <a className="footer-social" href={profile.github} target="_blank" rel="noreferrer">
                <Code2 size={15} /> GitHub <ArrowUpRight size={12} />
              </a>
              <a className="footer-social" href={profile.linkedin} target="_blank" rel="noreferrer">
                <BriefcaseBusiness size={15} /> LinkedIn <ArrowUpRight size={12} />
              </a>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-6 py-4 text-xs text-muted">
          <span>© {currentYear} Rajavarman G.R.</span>
          <div className="flex gap-5">
            <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf">
              Download résumé
            </a>
            <a href="#main">Back to top</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
