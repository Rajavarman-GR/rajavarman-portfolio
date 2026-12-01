import SignalField from '../components/effects/SignalField'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import ProfessionalActivity from '../components/ProfessionalActivity'
import { articles } from '../data/articles'

function CodeSample({ code }) {
  return (
    <pre className="code-sample">
      <code>
        {code
          .split(
            /(#[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:const|let|return|if|else|def|import|from)\b)/g,
          )
          .map((part, i) => (
            <span key={i} className={i % 2 ? 'text-accent' : undefined}>
              {part}
            </span>
          ))}
      </code>
    </pre>
  )
}
export default function Insights() {
  const { slug } = useParams()
  const [query, setQuery] = useState(''),
    [category, setCategory] = useState('All')
  const article = articles.find((item) => item.slug === slug)
  if (slug && !article)
    return (
      <section className="editorial archive-journal">
        <h1>Article unavailable</h1>
        <Link to="/insights">Back to insights</Link>
      </section>
    )
  if (article) {
    const minutes = Math.max(
      1,
      Math.ceil(
        article.sections
          .map((s) => s.text)
          .join(' ')
          .split(/\s+/).length / 220,
      ),
    )
    const related = articles.filter(
      (a) => a !== article && a.category === article.category,
    )
    return (
      <article className="editorial">
        <Link to="/insights">Technical journal</Link>
        <h1>{article.title}</h1>
        <p>
          <time dateTime={article.date}>{article.date}</time> · {minutes} min
          read
        </p>
        <p>{article.summary}</p>
        <nav aria-label="Article contents">
          {article.sections.map((s) => (
            <a key={s.id} href={'#' + s.id}>
              {s.heading}{' '}
            </a>
          ))}
        </nav>
        {article.sections.map((s) => (
          <section key={s.id} id={s.id}>
            <h2>{s.heading}</h2>
            <p>{s.text}</p>
            {s.code && <CodeSample code={s.code} />}
          </section>
        ))}
        {related.length > 0 && (
          <aside>
            <h2>Related reading</h2>
            {related.map((a) => (
              <Link key={a.slug} to={'/insights/' + a.slug}>
                {a.title}
              </Link>
            ))}
          </aside>
        )}
      </article>
    )
  }
  const filtered = articles.filter(
    (a) =>
      (category === 'All' || a.category === category) &&
      (a.title + ' ' + a.summary).toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <section className="editorial archive-journal">
      <p className="eyebrow">Insights</p>
      <h1>Professional Activity &amp; Insights</h1><aside className="archive-vignette" aria-hidden="true"><SignalField variant={10} /></aside>
      <ProfessionalActivity />
      <h2>Technical journal</h2>
      {articles.length > 0 ? (
        <>
          <div className="controls">
            <label>
              Search articles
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
                {['All', ...new Set(articles.map((a) => a.category))].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  ),
                )}
              </select>
            </label>
          </div>
          {filtered.map((a) => (
            <article className="folio-panel" key={a.slug}>
              <time>{a.date}</time>
              <h2>
                <Link to={'/insights/' + a.slug}>{a.title}</Link>
              </h2>
              <p>{a.summary}</p>
            </article>
          ))}
          {!filtered.length && <p>No matching articles.</p>}
        </>
      ) : (
        <>
          <p>
            No articles have been published yet. My case studies document the
            engineering decisions and validation work available today.
          </p>
          <Link to="/projects">Browse case studies</Link>
        </>
      )}
    </section>
  )
}
