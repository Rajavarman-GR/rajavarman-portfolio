import { lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import SiteLayout from './components/layout/SiteLayout'
import CustomCursor from './components/effects/CustomCursor'
import PageTransition from './components/effects/PageTransition'
import ScrollProgress from './components/effects/ScrollProgress'
import QuizPopup from './components/interactions/QuizPopup'
import WorldBackdrop from './components/effects/WorldBackdrop'
import Home from './pages/Home'
// Start the destination chunk while the outgoing columns are still closing.
function page(load) {
  let loaded
  let pending
  const warm = () => {
    pending ??= load().then(module => { loaded = module.default; return module })
    return pending
  }
  const LazyPage = lazy(warm)
  function Screen() {
    const Component = loaded ?? LazyPage
    return <Component />
  }
  Screen.warm = warm
  return Screen
}
const About = page(() => import('./pages/About'))
const Projects = page(() => import('./pages/Projects'))
const ProjectDetail = page(() => import('./pages/ProjectDetail'))
const Experience = page(() => import('./pages/Experience'))
const Contact = page(() => import('./pages/Contact'))
const NotFound = page(() => import('./pages/NotFound'))
const Insights = page(() => import('./pages/Insights'))
const Notebook = page(() => import('./pages/Notebook'))
const screens = { about: About, projects: Projects, experience: Experience, contact: Contact, insights: Insights, community: Notebook, research: Notebook, recruiter: Notebook }
export default function App() {
  const location = useLocation()
  useEffect(() => {
    const [section, slug] = location.pathname.split('/').filter(Boolean)
    if (!section) return
    const screen = section === 'projects' && slug ? ProjectDetail : screens[section] ?? NotFound
    screen.warm().catch(() => {})
  }, [location.pathname])

  return (
    <>
      {location.pathname !== "/recruiter" && <>{location.pathname !== "/" && <WorldBackdrop />}
      {location.pathname !== "/" && <ScrollProgress />}
      <CustomCursor />
      <QuizPopup /></>}
      <SiteLayout>
        <PageTransition>
          {displayLocation=><Routes location={displayLocation}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/insights/:slug?" element={<Insights/>}/>
            {["/research","/community","/recruiter"].map(path => <Route key={path} path={path} element={<Notebook />} />)}
            <Route path="*" element={<NotFound />} />
          </Routes>}
        </PageTransition>
      </SiteLayout>
    </>
  )
}
