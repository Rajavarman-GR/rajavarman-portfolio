import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const navigation = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Projects', path: '/projects' },
  { name: 'Experience', path: '/experience' },
  { name: 'Contact', path: '/contact' },
]

const linkStyle = ({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (event) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" onClick={() => setMenuOpen(false)} className="brand-lockup">
          <span className="brand-monogram">R<span>.</span></span>
          <span className="brand-copy"><strong>RAJAVARMAN G.R.</strong><small>CYBERSECURITY / ENGINEERING</small></span>
        </Link>

        <nav aria-label="Main navigation" className="desktop-nav">
          {navigation.map((item) => <NavLink key={item.path} to={item.path} end={item.path === '/'} className={linkStyle}>{item.name}</NavLink>)}
        </nav>

        <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf" className="nav-resume">
          Resume <ArrowUpRight size={15} />
        </a>

        <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="mobile-navigation" className="mobile-menu-button">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="mobile-nav">
          {navigation.map((item) => <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={() => setMenuOpen(false)} className={linkStyle}>{item.name}</NavLink>)}
          <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf" className="nav-resume nav-resume-mobile">Download resume <ArrowUpRight size={15} /></a>
        </nav>
      )}
      <div className="header-accent-line" />
    </header>
  )
}
