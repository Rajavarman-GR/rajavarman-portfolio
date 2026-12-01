import SignalField from '../components/effects/SignalField'
import { profile } from '../data/profile'
import {
  Activity,
  BookOpen,
  Crosshair,
  Network,
  ShieldCheck,
  Workflow,
} from 'lucide-react'
import SkillSection from '../components/SkillSection'
import CertificationSection from '../components/CertificationSection'
import Reveal from '../components/effects/Reveal'

const focusAreas = [
  { icon: Network, title: 'Network Security', text: 'Understanding traffic flows, protocols, segmentation and network-level risks.' },
  { icon: ShieldCheck, title: 'Security Engineering', text: 'Building practical controls, tools and defensive architectures.' },
  { icon: Activity, title: 'Threat Detection', text: 'Recognising suspicious behaviour and turning observations into useful evidence.' },
  { icon: Crosshair, title: 'OT Security', text: 'Exploring the security and availability needs of connected industrial environments.' },
]

const approach = [
  { number: '01', title: 'Observe', text: 'Collect relevant signals and understand the environment before making assumptions.' },
  { number: '02', title: 'Investigate', text: 'Analyse packets, events and system behaviour to identify what may have happened.' },
  { number: '03', title: 'Engineer', text: 'Translate findings into practical improvements, controls and repeatable tests.' },
  {number:'04',title:'Validate',text:'Check observed behaviour against the intended security policy.'},
  {number:'05',title:'Improve',text:'Use what the evidence reveals to refine the next iteration.'},
]

export default function About() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
      <Reveal className="about-hero"><SignalField variant={0} />
        <h1 className="mt-5 max-w-5xl font-display text-5xl leading-[1.08] sm:text-6xl lg:text-7xl">
          Curious about how systems work. Driven to make them more secure.
        </h1>
        <p className="mt-8 max-w-2xl text-base leading-8 text-muted">
          I'm {profile.name}, a final-year Computer Science and Engineering undergraduate specialising in {profile.specialisation} at {profile.institution}.
        </p>
      </Reveal>

      <section className="about-intro-grid mt-16">
        <Reveal>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl">Learning by building, testing and investigating.</h2>
          <p className="mt-6 text-base leading-8 text-muted">
            My interests centre on security engineering, network security, OT security operations, threat detection and incident response. I enjoy taking concepts beyond theory by building tools, creating controlled lab environments and examining how systems behave under different conditions.
          </p>
          <p className="mt-5 text-base leading-8 text-muted">
            Through projects such as a packet-analysis workbench and an IT/OT-segmented SD-WAN lab, I have explored packet inspection, protocol decoding, defensive network controls, attack simulation and detection workflows.
          </p>
          <p className="mt-5 text-base leading-8 text-muted">
            My long-term aim is to grow into a security professional who can understand complex environments, investigate threats methodically and help engineer resilient systems.
          </p>
        </Reveal>

        <Reveal delay={120} className="about-profile-card">
          <div className="about-profile-mark">RG<span>.</span></div>
          <h3 className="mt-3 font-display text-3xl">{profile.degree} · {profile.specialisation}</h3>
          <p className="mt-3 text-sm leading-7 text-muted">{profile.institution}</p>
          <div className="about-profile-divider" />
          <div className="about-profile-meta"><span>Expected graduation</span><strong>{profile.graduation}</strong></div>
          <div className="about-profile-meta"><span>Academic duration</span><strong>{profile.period}</strong></div>
          <div className="about-profile-meta"><span>Location</span><strong>{profile.location}</strong></div>
        </Reveal>
      </section>

      <section className="mt-24 border-y border-line py-14">
        <Reveal>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl">Technical interests.</h2>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {focusAreas.map((area, index) => {
            const Icon = area.icon
            return (
              <Reveal key={area.title} delay={index * 65} className="about-focus-card">
                <Icon size={22} className="text-accent" />
                <h3 className="mt-5 font-display text-2xl">{area.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{area.text}</p>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="mt-20">
        <Reveal>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl">A practical security mindset.</h2>
        </Reveal>
        <div className="mt-9 grid gap-0 border-y border-line md:grid-cols-3 md:divide-x md:divide-line">
          {approach.map((item, index) => (
            <Reveal key={item.number} delay={index * 80} className="about-approach-card">
              <span className="font-display text-4xl text-accent">{item.number}</span>
              <h3 className="mt-5 font-display text-2xl">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal className="mt-20 about-leadership-panel">
        <div className="about-leadership-icon"><Workflow size={23} /></div>
        <div>
          <h2 className="mt-3 font-display text-3xl">Crescent Cybertronics Security Club</h2>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-muted">
            As President of CCSC, I contribute to student-led cybersecurity initiatives, technical events, knowledge-sharing activities and community engagement. The role has strengthened my interest in building collaborative spaces for practical security learning.
          </p>
        </div>
      </Reveal>

      <section className="mt-20">
        <Reveal className="mb-8">
          <h2 className="mt-4 font-display text-4xl sm:text-5xl">Skills I work with.</h2>
        </Reveal>
        <SkillSection />
      </section>

      <section className="mt-20">
        <Reveal className="mb-8">
          <h2 className="mt-4 font-display text-4xl sm:text-5xl">Certifications & learning.</h2>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted"><BookOpen size={16} className="text-accent" /> Building a foundation through certifications and hands-on practice.</p>
        </Reveal>
        <CertificationSection />
      </section>
    </div>
  )
}
