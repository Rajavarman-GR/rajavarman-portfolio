import { useLocation } from 'react-router'

/** Re-mounts the route surface on navigation so the CSS entry animation replays. */
export default function PageTransition({ children }) {
  const location = useLocation()

  return (
    <div key={location.pathname} className="page-transition">
      {children}
    </div>
  )
}
