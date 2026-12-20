import { useEffect } from 'react'
import { articles } from '../../data/articles'
import { projects } from '../../data/projects'

const titles = { '/': '', '/research':'Research & Lab', '/community':'Community', '/insights':'Insights', '/recruiter':'Professional profile', '/about': 'About', '/projects': 'Projects', '/experience': 'Experience', '/contact': 'Contact' }

/** Update public metadata when the displayed route commits. */
export default function RouteEffects({pathname}) {
  useEffect(() => {
    let active = true
    let dispose
    const scope = document.querySelector('.route-surface')
    if (scope && pathname !== '/' && pathname !== '/recruiter' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      import('./archiveMotion').then(({animateRoute}) => {
        if (active) dispose = animateRoute(scope, pathname)
      }).catch(() => { /* Static content remains available if motion cannot load. */ })
    }
    const path = pathname.replace(/(.)\/$/, '$1')
    const project = projects.find((item) => path === `/projects/${item.slug}`)
    const article = articles.find(item => path === `/insights/${item.slug}`)
    const page = article?.title ?? project?.title ?? titles[path] ?? 'Page not found'
    document.title = `${page ? `${page} | ` : ''}Rajavarman G.R.${page ? '' : ' | Cybersecurity Portfolio'}`
    const url = 'https://rajavarman-portfolio.vercel.app' + (path || '/')
    const descriptions = {'/about':'Education, technical capabilities and certifications.', '/experience':'Professional experience and student leadership.', '/research':'Explore documented cybersecurity lab methods and findings.', '/community':'Leadership with Crescent Cybertronics Security Club.', '/insights':'Curated professional activities, industrial cybersecurity learning, academic research and community events.', '/recruiter':'Printable professional summary, education and selected work.', '/projects':'Selected network defence and IT/OT engineering case studies.', '/contact':'Professional contact information in Chennai, India.'}
    const description=article?.summary ?? project?.description ?? descriptions[path] ?? 'Rajavarman G.R., cybersecurity engineering student focused on network defence.'
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    for(const [selector,value] of [['name="description"',description],['property="og:description"',description],['property="og:url"',url],['property="og:title"',document.title],['name="twitter:title"',document.title],['name="twitter:description"',description]]){
      document.querySelector('meta['+selector+']')?.setAttribute('content', value)
    }
    return () => {active=false;dispose?.()}
  }, [pathname])

  return null
}
