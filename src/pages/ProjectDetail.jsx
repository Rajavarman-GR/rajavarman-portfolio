import PacketJourney from '../components/interactions/PacketJourney'
import { Link, useParams } from 'react-router'
import { projects } from '../data/projects'
import ProjectDemo from '../components/interactions/ProjectDemo'

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = projects.find((item) => item.slug === slug)
  if (!project) return <div className="editorial"><h1>Project not found</h1><Link to="/projects">Back to projects</Link></div>
  const details = project.caseStudy
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return <article className={`network-case ${slug === 'network-packet-sniffer' ? 'case-capture' : 'case-resilience'}`}>
    <header className="case-opening">
      <Link className="case-back" to="/#work">← Current projects</Link>
      <p className="case-category">{project.category}</p>
      <h1>{project.title}</h1>
      <div className="case-introduction">
        <p className="case-subtitle">{project.subtitle}</p>
        <div><p>{project.description}</p><a href={project.githubUrl} target="_blank" rel="noreferrer">Explore source code ↗</a></div>
      </div>
    </header>
    <div className="case-media" id={slug === 'network-packet-sniffer' ? 'architecture' : 'topology'}>
      {slug === 'network-packet-sniffer' ? <PacketJourney /> : project.images.map(image => <figure key={image.src}>
        <a href={image.src} target="_blank" rel="noreferrer" aria-label={`Open full-size diagram: ${project.title}`}>
          <img src={image.src} alt={image.alt} width={image.width} height={image.height} fetchPriority="high" />
        </a>
        <figcaption>{image.caption} <a href={image.src} target="_blank" rel="noreferrer">View full size ↗</a></figcaption>
      </figure>)}
    </div>
    <nav className="case-reading-nav" aria-label="Case study sections"><a href="#overview">Overview</a><a href="#architecture">Architecture</a><a href="#demo">Explore</a><a href="#validation">Validation</a></nav>
    <section id="overview" className="case-chapter">
      <h2>{slug === 'network-packet-sniffer' ? 'Making traffic readable.' : 'Keeping the branch connected.'}</h2>
      <div className="case-prose"><p>{details.overview}</p><dl className="case-outcomes">
        <dt>The problem</dt><dd>{project.problem}</dd>
        <dt>My contribution</dt><dd>{project.work}</dd>
        <dt>The result</dt><dd>{project.result}</dd>
      </dl></div>
    </section>
    {slug !== 'network-packet-sniffer' && <section id="architecture" className="case-chapter">
      <h2>Inside the system.</h2>
      <div className="case-prose"><p>{slug === 'network-packet-sniffer' ? 'Separating capture from protocol decoding lets each workspace inspect the same retained packet window. The optional classifier uses its own feature schema.' : 'Separate namespaces make each zone inspectable on one machine. The two WAN paths let the controller change routes independently of the default-deny policy between IT and OT.'}</p>
        <ul className="case-architecture">{details.architecture.map(item => <li key={item}>{item}</li>)}</ul>
      </div>
    </section>
    }
    <div className="case-experiment"><ProjectDemo slug={slug} /></div>
    <section className="case-chapter">
      <h2>Implementation.</h2><div className="case-prose"><ul className="case-architecture">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul></div>
    </section>
    <section id="validation" className="case-chapter">
      <h2>Evidence & boundaries.</h2><div className="case-prose"><ul className="case-architecture">{details.validation.map(item => <li key={item}>{item}</li>)}</ul><h3>Technical limitations</h3><p>{details.scopeNote}</p></div>
    </section>
    <section className="case-chapter case-technologies"><h2>Built with.</h2><p>{project.technologies.join(' / ')}</p></section>
    <Link className="case-next" to={`/projects/${next.slug}`}><span>Next case study</span><strong>{next.title}</strong><span aria-hidden="true">↗</span></Link>
  </article>
}
