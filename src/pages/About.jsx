import { BookOpen, Workflow } from 'lucide-react'
import CertificationSection from '../components/CertificationSection'
import SkillSection from '../components/SkillSection'
import Reveal from '../components/effects/Reveal'
import { profile } from '../data/profile'

const technicalInterests = [
  {
    area: 'Security Engineering',
    detail: 'Designing defensive network architectures, segmentation boundaries, and repeatable validation checks.',
  },
  {
    area: 'Network & OT/ICS Security',
    detail: 'Studying traffic flows, protocol behaviour, and isolation requirements between enterprise IT and operational technology environments.',
  },
  {
    area: 'Threat Detection & Incident Response',
    detail: 'Analysing packet captures and host telemetry to separate anomalous signals from baseline behaviour and document actionable evidence.',
  },
  {
    area: 'Cybersecurity Research',
    detail: 'Investigating wireless trust boundaries and controlled traffic-classification experiments in reproducible lab setups.',
  },
]

export default function About() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
      <Reveal className="about-hero border-b border-line pb-12">
        <p className="portfolio-overline">About</p>
        <h1 className="mt-4 max-w-4xl font-display text-4xl leading-[1.06] sm:text-6xl">
          Understanding how systems behave before trying to defend them.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-muted">
          I'm {profile.name}, a final-year {profile.degree} undergraduate specialising in{' '}
          {profile.specialisation} at {profile.institution}.
        </p>
      </Reveal>

      <section className="about-intro-grid mt-14">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-4xl">
            Learning through labs, packet traces, and failure modes.
          </h2>
          <p className="mt-6 text-base leading-8 text-muted">
            My work focuses on security engineering, network security, OT and ICS security,
            threat detection, and incident response. Rather than treating security concepts as
            abstract checklists, I build small tools and isolated lab topologies to observe how
            packets, routing policies, and controls behave under stress.
          </p>
          <p className="mt-5 text-base leading-8 text-muted">
            Through a Python packet-analysis workbench and a simulated IT/OT-segmented SD-WAN
            environment, I have worked on protocol decoding, default-deny zone enforcement,
            controlled attack simulation, and evidence-first triage.
          </p>
        </Reveal>

        <aside className="about-profile-card">
          <p className="portfolio-overline">Academic record</p>
          <h3 className="mt-3 font-display text-2xl">
            {profile.degree} · {profile.specialisation}
          </h3>
          <p className="mt-2 text-sm leading-6 text-muted">{profile.institution}</p>
          <div className="about-profile-divider" />
          <div className="about-profile-meta">
            <span>CGPA</span>
            <strong>7.29 / 10</strong>
          </div>
          <div className="about-profile-meta">
            <span>Expected graduation</span>
            <strong>{profile.graduation}</strong>
          </div>
          <div className="about-profile-meta">
            <span>Academic period</span>
            <strong>{profile.period}</strong>
          </div>
          <div className="about-profile-meta">
            <span>Location</span>
            <strong>{profile.location}</strong>
          </div>
        </aside>
      </section>

      <section className="mt-20 border-t border-line pt-14">
        <p className="portfolio-overline">Focus areas</p>
        <h2 className="mt-3 font-display text-3xl sm:text-4xl">Technical interests</h2>
        <div className="mt-8 border-t-2 border-ink">
          {technicalInterests.map((item) => (
            <div
              key={item.area}
              className="grid gap-3 border-b border-line py-5 md:grid-cols-[1fr_2fr] md:gap-8"
            >
              <h3 className="font-display text-xl font-semibold">{item.area}</h3>
              <p className="text-sm leading-7 text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <div className="about-leadership-panel">
          <div className="about-leadership-icon">
            <Workflow size={20} />
          </div>
          <div>
            <p className="portfolio-overline">Student leadership</p>
            <h2 className="mt-2 font-display text-3xl">{profile.club}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-muted">
              As President of CCSC, I help coordinate student-led cybersecurity sessions,
              technical events, and peer learning initiatives between students and practitioners.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-20">
        <Reveal className="mb-8">
          <h2 className="font-display text-3xl sm:text-4xl">Tools &amp; technical stack</h2>
        </Reveal>
        <SkillSection />
      </section>

      <section className="mt-20">
        <Reveal className="mb-8">
          <h2 className="font-display text-3xl sm:text-4xl">Certifications &amp; ongoing study</h2>
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <BookOpen size={16} className="text-accent" /> Verified credentials alongside
            in-progress coursework.
          </p>
        </Reveal>
        <CertificationSection />
      </section>
    </div>
  )
}
