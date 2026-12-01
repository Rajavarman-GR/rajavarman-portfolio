import { useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import SignalField from '../effects/SignalField'
import CommandPalette from '../interactions/CommandPalette'
import { navigation } from '../../data/navigation'

const index = [...navigation, { name: 'Recruiter Mode', path: '/recruiter' }]

export default function Navbar() {
  const [preview, setPreview] = useState(0)
  const menu = useRef(null)
  return <header className="archive-header">
    <Link to="/" className="archive-brand" aria-label="Rajavarman G.R. home">RG.</Link>
    <nav aria-label="Primary">{navigation.filter(item => ['/projects','/about','/contact'].includes(item.path)).map(item =>
      <NavLink key={item.path} to={item.path}>{item.name}</NavLink>)}</nav>
    <a href="/resume.pdf" download>Résumé ↗</a>
    <CommandPalette />
    <button aria-haspopup="dialog" onClick={() => menu.current.showModal()}>Menu ≡</button>
    <dialog ref={menu} aria-label="Page index" className="archive-menu">
      <button autoFocus onClick={() => menu.current.close()}>Close ×</button>
      <SignalField variant={preview} /><nav aria-label="Page index">{index.map((item,i) => <NavLink key={item.path} to={item.path} onFocus={()=>setPreview(i)} onPointerEnter={()=>setPreview(i)} onClick={() => menu.current.close()}><small>0{i+1}</small>{item.name}</NavLink>)}</nav>
    </dialog>
  </header>
}
