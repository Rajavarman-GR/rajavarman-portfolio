import { lazy, Suspense } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import SiteLayout from './components/layout/SiteLayout'
import CustomCursor from './components/effects/CustomCursor'
import PageTransition from './components/effects/PageTransition'
import RouteEffects from './components/effects/RouteEffects'
import ScrollProgress from './components/effects/ScrollProgress'
import QuizPopup from './components/interactions/QuizPopup'
import WorldBackdrop from './components/effects/WorldBackdrop'
const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Projects = lazy(() => import('./pages/Projects'))
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'))
const Experience = lazy(() => import('./pages/Experience'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

const Insights = lazy(() => import('./pages/Insights'))
const Notebook = lazy(() => import('./pages/Notebook'))
export default function App() {
  const location = useLocation()

  return (
    <>
      <RouteEffects />
      {location.pathname !== "/recruiter" && <><WorldBackdrop />
      <ScrollProgress />
      <CustomCursor />
      <QuizPopup /></>}
      <SiteLayout>
        <PageTransition>
          <Suspense fallback={<p className="editorial" role="status">Loading page</p>}><Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/insights/:slug?" element={<Insights/>}/>
            {["/research","/community","/recruiter"].map(path => <Route key={path} path={path} element={<Notebook />} />)}
            <Route path="*" element={<NotFound />} />
          </Routes></Suspense>
        </PageTransition>
      </SiteLayout>
    </>
  )
}
