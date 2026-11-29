import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { Menu, X } from 'lucide-react'

const navigation = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Projects', path: '/projects' },
  { name: 'Experience', path: '/experience' },
  { name: 'Contact', path: '/contact' },
]

const linkStyle = ({ isActive }) => `text-sm transition-colors duration-200 ${isActive ? 'font-medium text-accent' : 'text-muted hover:text-ink'}`

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur">
    <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
      <Link to="/" onClick={() => setMenuOpen(false)} className="font-display text-2xl font-semibold tracking-tight">R<span className="text-accent">.</span></Link>

      <nav aria-label="Main navigation" className="hidden items-center gap-9 md:flex">
        {navigation.map((item) => <NavLink key={item.path} to={item.path} end={item.path === '/'} className={linkStyle}>{item.name}</NavLink>)}
      </nav>

      <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf" className="hidden border border-ink px-5 py-3 text-sm transition hover:bg-ink hover:text-white md:block">Resume <span aria-hidden="true">↗</span></a>

      <button type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="mobile-navigation" className="flex h-10 w-10 items-center justify-center md:hidden">
        {menuOpen ? <X size={23} /> : <Menu size={23} />}
      </button>
    </div>

    {menuOpen && <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t border-line bg-paper px-6 py-6 md:hidden">
      <div className="flex flex-col gap-6">
        {navigation.map((item) => <NavLink key={item.path} to={item.path} end={item.path === '/'} onClick={() => setMenuOpen(false)} className={linkStyle}>{item.name}</NavLink>)}
        <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf" className="mt-2 w-fit border border-ink px-5 py-3 text-sm">Download Resume <span aria-hidden="true">↗</span></a>
      </div>
    </nav>}
  </header>
}
