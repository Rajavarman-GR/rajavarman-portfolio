import { Route, Routes, useLocation } from 'react-router'
import SiteLayout from './components/layout/SiteLayout'
import CustomCursor from './components/effects/CustomCursor'
import PageTransition from './components/effects/PageTransition'
import RouteEffects from './components/effects/RouteEffects'
import ScrollProgress from './components/effects/ScrollProgress'
import QuizPopup from './components/interactions/QuizPopup'
import WorldBackdrop from './components/effects/WorldBackdrop'
import Home from './pages/Home'
import About from './pages/About'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import Experience from './pages/Experience'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

export default function App() {
  const location = useLocation()

  return (
    <>
      <RouteEffects />
      <WorldBackdrop />
      <ScrollProgress />
      <CustomCursor />
      <QuizPopup />
      <SiteLayout>
        <PageTransition>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </PageTransition>
      </SiteLayout>
    </>
  )
}
