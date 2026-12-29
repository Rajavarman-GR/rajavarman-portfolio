import { gsap } from 'gsap'

export function useReveal(scope) {
  const context = gsap.context(() => {})
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue
      observer.unobserve(target)
      const nodes = target.querySelectorAll('.portfolio-overline, h2, .concept-about-copy, .concept-project, .world-skills-grid, [data-motion-entry]')
      context.add(() => gsap.fromTo(nodes.length ? nodes : target,
        { opacity: .55, y: 16 }, { opacity: 1, y: 0, duration: .5, stagger: .08, ease: 'power3.out', clearProps: 'opacity,transform' }))
    }
  }, { threshold: .2 })
  scope.querySelectorAll('section, .archive-project').forEach(section => observer.observe(section))

  let intro
  const controls = new AbortController()
  const hero = scope.querySelector('.network-opening')
  if (hero && !sessionStorage.getItem('portfolio-intro-seen')) {
    sessionStorage.setItem('portfolio-intro-seen', '1')
    context.add(() => {
      intro = gsap.timeline({ delay: .18 })
      const name = hero.querySelector('h1')
      intro.fromTo(name, { scale: .92, opacity: .6 }, { scale: 1, opacity: 1, duration: .48, ease: 'back.out(1.6)', clearProps: 'opacity,transform' })
      intro.fromTo(hero.querySelectorAll('.opening-identity p, .opening-location, .opening-actions'),
        { y: 8, opacity: .4 }, { y: 0, opacity: 1, duration: .3, stagger: .12, clearProps: 'opacity,transform' })
    })
    const skip = () => { intro?.progress(1); controls.abort() }
    for (const event of ['click', 'keydown', 'scroll']) window.addEventListener(event, skip, { passive: true, signal: controls.signal })
    intro?.eventCallback('onComplete', () => controls.abort())
  }
  return () => {
    controls.abort()
    observer.disconnect()
    context.revert()
  }
}
