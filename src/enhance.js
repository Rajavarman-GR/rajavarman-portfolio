const REVEAL = 'main h1, main h2, main h3, main p, main li, main article, .card'
const LIFT = '.focus-card, .home-project-card, .about-focus-card, .project-card-premium, .about-profile-card'

export function initEnhancements() {
  const bar = document.createElement('div')
  bar.className = 'scroll-progress'
  bar.setAttribute('aria-hidden', 'true')
  document.body.appendChild(bar)

  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    bar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)

  const motionAllowed = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
        entry.target.style.setProperty('--delay', `${Math.min(index * 80, 400)}ms`)
        entry.target.dataset.reveal = 'in'
        io.unobserve(entry.target)
      })
    }, { threshold: 0.1 })
    : null

  const seen = new WeakSet()
  const scan = () => {
    document.querySelectorAll(REVEAL).forEach((element) => {
      // Existing Reveal components already animate these nodes and their descendants.
      if (
        seen.has(element)
        || element.classList.contains('reveal')
        || element.parentElement?.closest('.reveal, [data-reveal]')
      ) return

      seen.add(element)
      element.dataset.reveal = ''
      if (!motionAllowed || !io) element.dataset.reveal = 'in'
      else io.observe(element)
    })
    document.querySelectorAll(LIFT).forEach((element) => { element.dataset.lift = '' })
    onScroll()
  }

  const observer = new MutationObserver(scan)
  observer.observe(document.body, { childList: true, subtree: true })
  scan()

  return () => {
    io?.disconnect()
    observer.disconnect()
    bar.remove()
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    document.querySelectorAll('[data-reveal]').forEach((element) => {
      element.removeAttribute('data-reveal')
      element.style.removeProperty('--delay')
    })
    document.querySelectorAll('[data-lift]').forEach((element) => element.removeAttribute('data-lift'))
  }
}
