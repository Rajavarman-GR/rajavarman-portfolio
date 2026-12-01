import { Link } from 'react-router'

export default function NotFound() {
  return <div className="flex min-h-[65vh] flex-col items-center justify-center px-6 text-center"><p className="route-error-code font-display text-8xl text-accent">404</p><h1 className="mt-5 font-display text-3xl">Page not found.</h1><p className="mt-4 text-sm text-muted">The page you are looking for does not exist.</p><Link to="/" className="mt-8 bg-royal px-6 py-3 text-sm text-white hover:bg-midnight">Return Home</Link></div>
}
