import { Award } from 'lucide-react'
import { certifications } from '../data/certifications'

export default function CertificationSection() {
  return <section className="mt-20 border-t border-line pt-12">
    <p className="text-xs uppercase tracking-[0.2em] text-accent">Professional Development</p>
    <h2 className="mt-4 font-display text-4xl">Certifications.</h2>
    <div className="mt-9 divide-y divide-line border-y border-line">{certifications.map((cert) => <div key={cert.name} className="flex items-start justify-between gap-5 py-6"><div className="flex gap-4"><Award className="mt-1 text-accent" size={21} /><div><h3 className="text-sm font-semibold">{cert.name}</h3><p className="mt-1 text-sm text-muted">{cert.issuer}</p>{cert.detail && <p className="mt-1 text-xs text-muted">{cert.detail}</p>}</div></div><span className={`shrink-0 border px-3 py-1 text-xs ${cert.status === 'Completed' ? 'border-line text-muted' : 'border-accent text-accent'}`}>{cert.status}</span></div>)}</div>
  </section>
}
