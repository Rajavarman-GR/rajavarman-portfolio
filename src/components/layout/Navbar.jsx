import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import CommandPalette from '../interactions/CommandPalette'
import { navigation } from '../../data/navigation'

const index = [...navigation, { name: 'Recruiter Mode', path: '/recruiter' }]
const sectionNavigation = [
  { name: 'Home', path: '/#home', section: 'home' },
  { name: 'Work', path: '/#work', section: 'work' },
  { name: 'Research', path: '/#research', section: 'research' },
  { name: 'About', path: '/#about', section: 'about' },
  { name: 'Contact', path: '/#contact', section: 'contact' },
]

export default function Navbar() {
  const menu = useRef(null)
  const location = useLocation()
  const [activeLocation, setActiveLocation] = useState(null)

  useEffect(() => {
    if (location.pathname !== '/') return
    const sections = sectionNavigation
      .map(({ section }) => document.getElementById(section))
      .filter(Boolean)
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter(({ isIntersecting }) => isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (current)
          setActiveLocation({ key: location.key, section: current.target.id })
      },
      { rootMargin: '-25% 0px -65% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [location.key, location.pathname])

  return (
    <header className="archive-header">
      <Link to="/" className="archive-brand" aria-label="Rajavarman G.R. home">
        R / G
      </Link>
      <nav aria-label="Primary">
        {sectionNavigation.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            aria-current={
              activeLocation?.key === location.key &&
              activeLocation.section === item.section
                ? 'location'
                : undefined
            }
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <a href="/resume.pdf" download="Rajavarman_GR_Resume.pdf">
        Résumé ↗
      </a>
      <CommandPalette />
      <button type="button" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
        Menu ≡
      </button>
      <dialog
        ref={menu}
        aria-label="Page index"
        className="archive-menu"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.currentTarget.close()
          }
        }}
      >
        <button type="button" autoFocus onClick={() => menu.current?.close()}>
          Close ×
        </button>
        <nav aria-label="Page index">
          {index.map((item, i) => (
            <NavLink key={item.path} to={item.path} onClick={() => menu.current?.close()}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              {item.name}
            </NavLink>
          ))}
        </nav>
      </dialog>
    </header>
  )
}
