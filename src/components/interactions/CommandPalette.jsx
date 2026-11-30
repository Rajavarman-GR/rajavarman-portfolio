import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { navigation } from '../../data/navigation'
import { projects } from '../../data/projects'
const commands = [
  ...navigation,
  ...projects.map((p) => ({ name: p.title, path: '/projects/' + p.slug })),
  ...projects.map((p) => ({
    name: 'Research: ' + p.category,
    path: '/research',
  })),
  { name: 'Recruiter mode', path: '/recruiter' },
  { name: 'Download résumé', path: '/resume.pdf' },
  { name: 'GitHub', path: 'https://github.com/Rajavarman-GR' },
  { name: 'LinkedIn', path: 'https://www.linkedin.com/in/rajavarman-g-r/' },
]
export default function CommandPalette() {
  const ref = useRef(null),
    navigate = useNavigate(),
    [query, setQuery] = useState('')
  const matches = commands.filter((item) =>
    item.name.toLowerCase().includes(query.toLowerCase()),
  )
  function open() {
    setQuery('')
    if (!ref.current.open) ref.current.showModal()
  }
  useEffect(() => {
    function key(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  function keys(e) {
    const links = [...ref.current.querySelectorAll('.command-result')]
    if (!links.length) return
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const index = links.indexOf(document.activeElement)
      links[
        (index + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length
      ].focus()
    }
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
      e.preventDefault()
      links[0].click()
    }
  }
  return (
    <>
      <button
        className="command-trigger"
        onClick={open}
        aria-label="Search portfolio commands"
      >
        ⌕
      </button>
      <dialog
        className="palette"
        ref={ref}
        aria-label="Portfolio commands"
        onKeyDown={keys}
      >
        <button onClick={() => ref.current.close()}>Close</button>
        <label>
          Search portfolio
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {matches.map(({ name, path }) => (
          <a
            className="command-result"
            href={path}
            key={name}
            download={path.endsWith('.pdf') || undefined}
            onClick={(e) => {
              ref.current.close()
              if (path.startsWith('/') && !path.endsWith('.pdf')) {
                e.preventDefault()
                navigate(path)
              }
            }}
          >
            {name}
          </a>
        ))}
        {!matches.length && <p>No matching commands.</p>}
      </dialog>
    </>
  )
}
