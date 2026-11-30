import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router'
import { projects } from '../../data/projects'

function decodeURIComponentSafe(value){try{return decodeURIComponent(value)}catch{return value}}

const titles = { '/': '', '/research':'Research & Lab', '/community':'Community', '/insights':'Insights', '/recruiter':'Professional profile', '/about': 'About', '/projects': 'Projects', '/experience': 'Experience', '/contact': 'Contact' }

/** Starts each new page at the top and keeps the browser tab title in step. */
export default function RouteEffects() {
  const { pathname, hash } = useLocation()

  useLayoutEffect(() => {
    if(hash){
      const target=decodeURIComponentSafe(hash.slice(1))
      const scroll=()=>{const node=document.getElementById(target);if(node){node.scrollIntoView();return true}return false}
      if(scroll())return
      const observer=new MutationObserver(()=>{if(scroll())observer.disconnect()})
      observer.observe(document.body,{subtree:true,childList:true})
      return ()=>observer.disconnect()
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname,hash])

  useEffect(() => {
    const path = pathname.replace(/(.)\/$/, '$1')
    const project = projects.find((item) => path === `/projects/${item.slug}`)
    const page = project?.title ?? titles[path] ?? 'Page not found'
    document.title = `${page ? `${page} | ` : ''}Rajavarman G.R.${page ? '' : ' | Cybersecurity Portfolio'}`
    const url = 'https://rajavarman-portfolio.vercel.app' + (path || '/')
    const descriptions = {'/about':'Education, technical capabilities and certifications.', '/experience':'Professional experience and student leadership.', '/research':'Explore documented cybersecurity lab methods and findings.', '/community':'Leadership with Crescent Cybertronics Security Club.', '/insights':'Curated professional activities, industrial cybersecurity learning, academic research and community events.', '/recruiter':'Printable professional summary, education and selected work.', '/projects':'Selected network defence and IT/OT engineering case studies.', '/contact':'Professional contact information in Chennai, India.'}
    const description=project?.description ?? descriptions[path] ?? 'Rajavarman G.R., cybersecurity engineering student focused on network defence.'
    document.querySelector('link[rel="canonical"]').href=url
    for(const [selector,value] of [['name="description"',description],['property="og:description"',description],['property="og:url"',url],['property="og:title"',document.title],['name="twitter:title"',document.title],['name="twitter:description"',description]]){
      document.querySelector('meta['+selector+']').content=value
    }
  }, [pathname])

  return null
}
