import { Link } from 'react-router'
import { capabilities } from '../../data/capabilities'

export default function SkillMap() {
  return (
    <details className="folio-panel">
      <summary>Explore the skills constellation</summary>
      <svg
        viewBox="0 0 560 200"
        aria-hidden="true"
        focusable="false"
        className="topology"
      >
        <path
          d="M100 46L280 100 460 46 M100 154L280 100 460 154"
          stroke="#67e8f9"
          fill="none"
        />
        {capabilities.map((c, i) => {
          const x = i % 2 ? 460 : 100,
            y = i < 2 ? 46 : 154
          return (
            <g key={c.domain}>
              <a href={'/projects/' + c.project} tabIndex={-1}>
                <circle cx={x} cy={y} r="6" fill="#a8baff" />
                <text
                  x={x}
                  y={y + 24}
                  textAnchor="middle"
                  fill="white"
                  fontSize="14"
                >
                  {c.domain}
                </text>
              </a>
            </g>
          )
        })}
        <circle cx="280" cy="100" r="12" fill="#67e8f9" />
      </svg>
      <ul>
        {capabilities.map((c) => (
          <li key={c.domain}>
            <Link
              className="portfolio-inline-link"
              to={'/projects/' + c.project}
            >
              {c.domain}
            </Link>{' '}
            · {c.tools.join(', ')}
          </li>
        ))}
      </ul>
    </details>
  )
}
