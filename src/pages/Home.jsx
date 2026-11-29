import { Link } from 'react-router'
import { projects } from '../data/projects'
import {
  ArrowUpRight,
  MoveRight,
  ShieldCheck,
  Network,
  Activity,
} from 'lucide-react'

function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6">

      {/* HERO */}

      <section className="grid min-h-[78vh] items-center gap-12 py-20 lg:grid-cols-[1.35fr_0.65fr]">

        <div>
          <p className="mb-8 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            Security Engineering / Cyber Operations
          </p>

          <h1 className="font-display text-5xl leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
            Engineering
            <br />
            <span className="italic text-accent">
              security.
            </span>
            <br />
            Defending systems.
          </h1>

          <p className="mt-8 max-w-xl text-base leading-8 text-muted">
            I'm Rajavarman G.R., a Cybersecurity-focused Computer
            Science student interested in security engineering,
            network defence, OT security operations and threat detection.
            I build practical tools and lab environments to understand
            and address real-world security challenges.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">

            <Link
              to="/projects"
              className="inline-flex items-center gap-3 bg-ink px-6 py-4 text-sm text-white hover:bg-accent"
            >
              Explore Projects <ArrowUpRight size={17} />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-3 border border-line px-6 py-4 text-sm hover:border-ink"
            >
              Get in Touch <MoveRight size={17} />
            </Link>

            <a
              href="/resume.pdf"
              download="Rajavarman_GR_Resume.pdf"
              className="inline-flex items-center gap-2 border border-line px-5 py-3 text-sm hover:border-accent"
            >
              Download Resume
            </a>

          </div>

          <div className="mt-12 flex flex-wrap gap-8 border-t border-line pt-7">

            <div>
              <p className="font-display text-3xl">2027</p>
              <p className="mt-1 text-xs text-muted">Expected Graduation</p>
            </div>

            <div>
              <p className="font-display text-3xl">7.29</p>
              <p className="mt-1 text-xs text-muted">CGPA / 10</p>
            </div>

            <div>
              <p className="font-display text-3xl">01</p>
              <p className="mt-1 text-xs text-muted">Featured Internship</p>
            </div>

          </div>
        </div>

        {/* PROFESSIONAL FOCUS */}

        <aside className="border border-line bg-white/40 p-7">

          <p className="text-xs uppercase tracking-[0.2em] text-muted">
            Professional Focus
          </p>

          <div className="mt-9 space-y-8">

            {[
              {
                icon: ShieldCheck,
                title: 'Security Engineering',
                description: 'Secure systems, network controls and defensive architecture.',
              },
              {
                icon: Network,
                title: 'Network & OT Security',
                description: 'Network segmentation, packet analysis and infrastructure security.',
              },
              {
                icon: Activity,
                title: 'Cyber Operations',
                description: 'Threat detection, vulnerability assessment and incident response.',
              },
            ].map((item) => {
              const Icon = item.icon

              return (
                <div key={item.title} className="flex gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-line text-accent">
                    <Icon size={20} />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              )
            })}

          </div>

          <div className="mt-9 border-t border-line pt-6">
            <p className="text-xs uppercase tracking-widest text-muted">
              Based in
            </p>
            <p className="mt-2 text-sm font-medium">
              Chennai, Tamil Nadu, India
            </p>
          </div>

        </aside>
      </section>

      {/* PROFILE STATEMENT */}

      <section className="border-y border-line py-10">
        <p className="text-xs uppercase tracking-[0.2em] text-accent">
          My Approach
        </p>

        <p className="mt-5 max-w-4xl font-display text-2xl leading-relaxed sm:text-3xl">
          "Understanding how systems operate, identifying where they
          can fail, and engineering practical solutions to make them
          more secure."
        </p>
      </section>

      {/* SELECTED PROJECTS */}

      <section className="py-20">

        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-accent">
              Technical Portfolio
            </p>
            <h2 className="mt-4 font-display text-4xl sm:text-5xl">
              Selected Work.
            </h2>
          </div>

          <Link
            to="/projects"
            className="flex items-center gap-2 text-sm hover:text-accent"
          >
            All Projects <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <article key={project.slug} className="border border-line p-7 transition hover:border-accent">
              <p className="text-xs uppercase tracking-widest text-accent">{project.number} / {project.category}</p>
              <h3 className="mt-10 font-display text-3xl">{project.title}</h3>
              <p className="mt-4 text-sm leading-7 text-muted">{project.description}</p>
              <div className="mt-8 flex flex-wrap gap-5 text-sm font-medium">
                <Link to={`/projects/${project.slug}`} className="inline-flex items-center gap-2 hover:text-accent">View case study <ArrowUpRight size={16} /></Link>
                <a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-muted hover:text-accent">Source code <ArrowUpRight size={16} /></a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CAREER CTA */}

      <section className="mb-20 bg-ink px-8 py-14 text-white sm:px-14">

        <p className="text-xs uppercase tracking-[0.2em] text-gray-400">
          Professional Connections
        </p>

        <h2 className="mt-5 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">
          Exploring opportunities in cybersecurity and security engineering.
        </h2>

        <Link
          to="/contact"
          className="mt-8 inline-flex items-center gap-3 border-b border-white pb-2 text-sm hover:text-orange-300"
        >
          Let's Connect <ArrowUpRight size={17} />
        </Link>

      </section>

    </div>
  )
}

export default Home
