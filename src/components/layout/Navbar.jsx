import { useRef } from 'react'
import { Link, NavLink } from 'react-router'
import CommandPalette from '../interactions/CommandPalette'
import { navigation } from '../../data/navigation'

const index = [...navigation, { name: 'Recruiter Mode', path: '/recruiter' }]
const sectionNavigation = [
  { name: 'Home', path: '/#home' },
  { name: 'Work', path: '/#work' },
  { name: 'About', path: '/#about' },
  { name: 'Research', path: '/research' },
  { name: 'Contact', path: '/#contact' },
]

export default function Navbar() {
  const menu = useRef(null)

  return (
    <header className="archive-header">
      <Link to="/" className="archive-brand" aria-label="Rajavarman G.R. home">
        R / G
      </Link>
      <nav aria-label="Primary">
        {sectionNavigation.map((item) => (
          <Link key={item.path} to={item.path}>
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
