import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router'
import { projects } from '../../data/projects'

const titles = { '/': '', '/about': 'About', '/projects': 'Projects', '/experience': 'Experience', '/contact': 'Contact' }

/** Starts each new page at the top and keeps the browser tab title in step. */
export default function RouteEffects() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  useEffect(() => {
    const path = pathname.replace(/(.)\/$/, '$1')
    const project = projects.find((item) => path === `/projects/${item.slug}`)
    const page = project?.title ?? titles[path] ?? 'Page not found'
    document.title = `${page ? `${page} | ` : ''}Rajavarman G.R.${page ? '' : ' | Cybersecurity Portfolio'}`
  }, [pathname])

  return null
}
