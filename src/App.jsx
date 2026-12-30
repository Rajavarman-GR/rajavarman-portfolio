import { lazy } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import SiteLayout from './components/layout/SiteLayout'
import CustomCursor from './components/effects/CustomCursor'
import PageTransition from './components/effects/PageTransition'
import ScrollProgress from './components/effects/ScrollProgress'
import QuizPopup from './components/interactions/QuizPopup'

import Home from './pages/Home'
// Share the same import between preloading and the initial lazy render.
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
function preloadRoute(pathname) {
  const parts = pathname.toLowerCase().split('/').filter(Boolean)
  if (!parts.length) return
  const [section, slug] = parts
  const known = Object.hasOwn(screens, section) && parts.length <= 2
  const screen = known && section === 'projects' && slug ? ProjectDetail
    : known && (!slug || section === 'insights') ? screens[section] : NotFound
  return screen.warm()
}

export default function App() {
  const location = useLocation()

  return (
    <>
      {location.pathname !== "/recruiter" && <>
      {location.pathname !== "/" && <ScrollProgress />}
      <CustomCursor />
      {location.pathname === "/research" && <QuizPopup />}</>}
      <SiteLayout>
        <PageTransition preload={preloadRoute}>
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
