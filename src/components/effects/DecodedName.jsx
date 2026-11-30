import { useEffect, useRef } from 'react'
export default function DecodedName() {
  const letters = useRef(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const name = 'RAJAVARMAN',
      alphabet = 'RSAEONVIM'
    let step = 0
    const timer = setInterval(() => {
      step++
      letters.current.textContent =
        name.slice(0, step) +
        Array.from(
          name.slice(step),
          (_, i) => alphabet[(i + step * 2) % alphabet.length],
        ).join('')
      if (step >= name.length) clearInterval(timer)
    }, 30)
    return () => clearInterval(timer)
  }, [])
  return (
    <h1
      id="portfolio-name"
      className="portfolio-name"
      aria-label="Rajavarman G.R."
    >
      <strong ref={letters} aria-hidden="true">
        RAJAVARMAN
      </strong>
      <span aria-hidden="true"> G.R.</span>
    </h1>
  )
}
