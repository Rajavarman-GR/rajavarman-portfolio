import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// Distances are intentionally small on type; illustrations carry the depth.
const routeLayers = {
  '/about': ['.about-profile-mark', '.about-approach-card h3'],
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
    const context = gsap.context(() => {
      const artwork = scope.querySelectorAll('.signal-field')
      artwork.forEach(svg => {
        const bands = svg.querySelectorAll('[data-band]')
        const timeline = gsap.timeline({scrollTrigger:{
          trigger:svg, start:'top bottom',end:'bottom top',scrub:true,
        }})
        bands.forEach((band,i) => {
          const depth = i % 2 ? 1 : -1
          timeline.fromTo(band,{x:depth*13,y:-8},{x:-depth*15,y:10,ease:'none'},0)
        })
      })
      if (path === '/contact' || path === '/about') {
        const signal = scope.querySelector('.signal-field > g')
        if (signal) gsap.to(signal, {
          opacity: .78, duration: 3.5, repeat: -1, yoyo: true, ease: 'sine.inOut',
          scrollTrigger: {trigger:signal.ownerSVGElement, toggleActions:'play pause resume pause'},
        })
      }
      const selectors = path === '/' ? ['.portfolio-overline','.portfolio-signature-number','.chapter-journey small'] : routeLayers[path] || ['.case-nav','.route-error-code']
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
    return ()=>{active=false;sizes.disconnect();cancelAnimationFrame(frame);context.revert()}
  })
  return ()=>media.revert()
}
