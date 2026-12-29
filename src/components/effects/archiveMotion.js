import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function animateRoute(scope) {
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const controls = new AbortController()
    const context = gsap.context(() => {
      const elements = scope.querySelectorAll('section h2, section .portfolio-overline, [data-motion-entry]')
      for (const element of elements) {
        if (element.closest('.network-opening') || element.querySelector('h1, h2, section, [data-motion-entry]') || element.getBoundingClientRect().top < innerHeight * .95) continue
        if (element.matches('.network-v2 h2')) {
          const words = element.querySelectorAll('[data-heading-word]')
          const chapter = gsap.timeline({
            scrollTrigger: { trigger: element, start: 'top bottom', end: 'bottom top', scrub: true },
          })
            .fromTo(element, { scale: .68, y: 30, opacity: .32 }, { scale: 1, y: 0, opacity: 1, ease: 'power2.out', duration: .24 })
            .to(element, { scale: 1, opacity: 1, duration: .6 })
            .to(element, { scale: 1.08, y: -18, opacity: .48, ease: 'power1.in', duration: .16 })
          if (words.length) {
            chapter.fromTo(words, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .13, stagger: .012 }, 0)
            chapter.to(words, { opacity: 0, y: -12, duration: .08, stagger: .009 }, .84)
          }
          continue
        }
        gsap.from(element, {
          opacity: 0, y: 30, scale: .9, duration: .55, ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 94%', once: true, onRefresh: self => {
            if (self.progress === 1) self.animation.progress(1)
          } },
        })
      }

      if (scope.closest('[data-stage="fade-out"]')) {
        const header = document.querySelector('.archive-header')
        if (header) gsap.from(header, { opacity: .7, y: -6, duration: .4, ease: 'power2.out', clearProps: 'opacity,transform' })
      }
      const hero = scope.querySelector('.network-opening')
      if (hero && !scrollY && !location.hash && !sessionStorage.getItem('portfolio-v3-intro')) {
        const timeline = gsap.timeline({ onComplete: () => {
          sessionStorage.setItem('portfolio-v3-intro', '1')
          controls.abort()
        } })
        timeline.from(hero.querySelector('h1'), { opacity: 0, scale: .9, duration: .52, ease: 'back.out(1.5)' }, .65)
        timeline.from(hero.querySelectorAll('.opening-identity p, .opening-location'), { opacity: 0, y: 12, duration: .32, stagger: .1 }, .92)
        timeline.from(document.querySelectorAll('.archive-header nav[aria-label="Primary"] a'), { opacity: 0, y: 7, duration: .26, stagger: .055 }, 1.28)
        timeline.from(hero.querySelector('.opening-actions'), { opacity: 0, y: 10, duration: .35 }, 1.8)
        const skip = () => timeline.progress(1)
        for (const event of ['click','keydown','scroll']) window.addEventListener(event, skip, { passive: true, signal: controls.signal })
      }
    }, scope)
    let active = true
    let frame = 0
    const refresh = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => ScrollTrigger.refresh())
    }
    const sizes = new ResizeObserver(refresh)
    sizes.observe(scope)
    document.fonts.ready.then(() => { if (active) refresh() })
    return () => {
      active = false
      controls.abort()
      sizes.disconnect()
      cancelAnimationFrame(frame)
      context.revert()
    }
  })
  return () => media.revert()
}
