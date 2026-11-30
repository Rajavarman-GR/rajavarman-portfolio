import { useState } from 'react'
import { Link } from 'react-router'
import { activities, categories } from '../data/professionalActivity'
import { profile } from '../data/profile'
import { projects } from '../data/projects'
import './professional-activity.css'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
function ExternalLink({ url, children }) {
  return (
    <a href={url} target="_blank" rel="noreferrer">
      {children} <span aria-hidden="true">↗</span>
    </a>
  )
}

export function ActivityCard({ item }) {
  const project = projects.find((p) => p.slug === item.project)
  return (
    <article
      className={'activity-card' + (item.featured ? ' activity-featured' : '')}
      id={item.id}
    >
      <div className="activity-kicker">
        <span>{item.categories[0]}</span>
        <span>{item.status}</span>
      </div>
      {item.thumbnail && (
        <img loading="lazy" src={item.thumbnail.src} alt={item.thumbnail.alt} />
      )}
      <h3>{item.title}</h3>
      {item.kind === 'Repost' && (
        <p className="activity-credit">Repost · {item.attribution}</p>
      )}
      {item.date && (
        <p className="activity-date">
          <time dateTime={item.date}>
            {item.endDate
              ? dateFormat.formatRange(
                  new Date(item.date),
                  new Date(item.endDate),
                )
              : dateFormat.format(new Date(item.date))}
          </time>
        </p>
      )}
      <p>{item.summary}</p>
      <details>
        <summary>
          Read more<span className="sr-only"> about {item.title}</span>
        </summary>
        <p>{item.description}</p>
        {item.kind !== 'Repost' && (
          <p className="activity-credit">
            {item.kind} · {item.attribution}
          </p>
        )}
        {item.published && (
          <p>
            Published{' '}
            <time dateTime={item.published}>
              {dateFormat.format(new Date(item.published))}
            </time>
          </p>
        )}
        {item.gallery.map((image) => (
          <img key={image.src} loading="lazy" src={image.src} alt={image.alt} />
        ))}
        <div className="activity-links">
          {item.resource && (
            <ExternalLink url={item.resource.url}>
              {item.resource.label}
            </ExternalLink>
          )}
          {project && (
            <Link to={'/projects/' + project.slug}>{project.title}</Link>
          )}
          <ExternalLink url={item.postUrl || profile.linkedin}>
            {item.postUrl ? 'View post on LinkedIn' : 'LinkedIn profile'}
          </ExternalLink>
        </div>
      </details>
    </article>
  )
}

export function FeaturedActivities() {
  return (
    <section className="portfolio-section-wrap activity-preview">
      <h2 className="portfolio-section-title">Beyond the Projects</h2>
      <div className="activity-briefs">
        {activities
          .filter((item) => item.featured)
          .map((item) => (
            <article key={item.id}>
              <small>
                {item.categories[0]} · {item.status}
              </small>
              <h3>
                <Link to={'/insights#' + item.id}>{item.title}</Link>
              </h3>
              <p>{item.summary}</p>
            </article>
          ))}
      </div>
      <Link className="portfolio-inline-link" to="/insights">
        View all activities
      </Link>
    </section>
  )
}

export default function ProfessionalActivity() {
  const [category, setCategory] = useState('All activities')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('Newest first')
  const [featured, setFeatured] = useState(false)
  const results = activities
    .filter(
      (item) =>
        (category === 'All activities' || item.categories.includes(category)) &&
        (!featured || item.featured) &&
        [
          item.title,
          item.summary,
          item.description,
          item.kind,
          item.attribution,
          ...item.categories,
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => {
      const left = a.date || a.published,
        right = b.date || b.published
      if (!left || !right) return Number(Boolean(right)) - Number(Boolean(left))
      return sort === 'Newest first'
        ? right.localeCompare(left)
        : left.localeCompare(right)
    })
  return (
    <>
      <div className="controls activity-controls">
        <label>
          Search activities
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {['All activities', ...categories].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Order
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option>Newest first</option>
            <option>Oldest first</option>
          </select>
        </label>
        <label className="featured-toggle">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
          />
          Featured only
        </label>
      </div>
      <p role="status">
        {results.length
          ? results.length +
            ' ' +
            (results.length === 1 ? 'activity' : 'activities')
          : 'No matching activities. Try another search or category.'}
      </p>
      <div className="activity-grid">
        {results.map((item) => (
          <ActivityCard item={item} key={item.id} />
        ))}
      </div>
    </>
  )
}
