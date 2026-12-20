import Navbar from './Navbar'
import Footer from './Footer'
import WorldCanvas from '../effects/WorldCanvas'

export default function SiteLayout({ children }) {
  return <div className="flex min-h-screen flex-col"><WorldCanvas /><a className="skip-content" href="#main">Skip to content</a><Navbar /><main id="main" tabIndex={-1} className="flex-1">{children}</main><Footer /></div>
}
