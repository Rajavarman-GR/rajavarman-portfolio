import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import CommandPalette from '../interactions/CommandPalette'
import { navigation } from '../../data/navigation'

const index = [...navigation, { name: 'Recruiter Mode', path: '/recruiter' }]
const sectionNavigation = [
  { name: 'Home', path: '/#home', section: 'home' },
  { name: 'About', path: '/#about', section: 'about' },
  { name: 'Work', path: '/#work', section: 'work' },
  { name: 'Research', path: '/#research', section: 'research' },
  { name: 'Experience', path: '/#experience', section: 'experience' },
  { name: 'Contact', path: '/#contact', section: 'contact' },
]

export default function Navbar() {
  const menu = useRef(null)
  const location = useLocation()
  const [activeLocation, setActiveLocation] = useState(null)

  useEffect(() => {
    if (location.pathname !== '/') return
    const main = document.getElementById('main')
    if (!main) return
    const update = () => {
      const sections = sectionNavigation.map(({ section }) => main.querySelector('#' + section)).filter(Boolean)
      const current = sections.findLast(section => section.getBoundingClientRect().top <= innerHeight * .35)
      const section = (current ?? sections[0])?.id
      if (section) setActiveLocation(previous => previous?.key === location.key && previous.section === section ? previous : { key: location.key, section })
    }
    const observer = new MutationObserver(update)
    observer.observe(main, { childList: true, subtree: true })
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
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
