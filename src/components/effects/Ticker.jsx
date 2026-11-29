import { skillGroups } from '../../data/skills'

const items = skillGroups.slice(0, 3).flatMap((group) => group.skills)

/** Continuously moving strip of skills. The second copy makes the loop seamless. */
export default function Ticker() {
  return (
    <div className="ticker">
      <div className="ticker-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1}>
            {items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        ))}
      </div>
    </div>
  )
}
