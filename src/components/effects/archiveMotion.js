import { useReveal } from './useReveal'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Distances are intentionally small on type; illustrations carry the depth.
const routeLayers = {
  '/about': ['.about-intro-grid h2'],
  '/projects': ['.archive-project h2'],
  '/experience': ['.timeline-marker', '.chapter-journey h2'],
  '/research': ['.folio-panel small'],
  '/community': ['.activity-kicker'],
  '/insights': ['.activity-card h3'],
  '/contact': ['aside h2', 'section a svg'],
}

export function animateRoute(scope, path) {
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const stopReveal = useReveal(scope)
    const context = gsap.context(() => {
      const selectors = path === '/' ? ['.portfolio-overline','.portfolio-journey-item small'] : routeLayers[path] || ['.case-nav','.route-error-code']
      scope.querySelectorAll(selectors.join(',')).forEach((label,i) => {
        gsap.fromTo(label,{x:i%2?8:-8},{x:0,ease:'none',scrollTrigger:{trigger:label,start:'top bottom',end:'top 56%',scrub:true}})
      })
    },scope)
    let frame = 0
    const refresh = () => {cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>ScrollTrigger.refresh())}
    const sizes = new ResizeObserver(refresh)
    sizes.observe(scope)
    let active = true
    document.fonts.ready.then(()=>{if(active)refresh()})
    return ()=>{active=false;sizes.disconnect();cancelAnimationFrame(frame);context.revert();stopReveal()}
  })
  return ()=>media.revert()
}
