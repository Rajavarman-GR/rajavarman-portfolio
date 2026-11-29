import { Award } from 'lucide-react'
import { certifications } from '../data/certifications'

export default function CertificationSection() {
  return <div className="divide-y divide-line border-y border-line">{certifications.map((cert) => <div key={cert.name} className="flex items-start justify-between gap-5 py-6"><div className="flex gap-4"><Award className="mt-1 text-accent" size={21} /><div><h3 className="text-sm font-semibold">{cert.name}</h3><p className="mt-1 text-sm text-muted">{cert.issuer}</p>{cert.detail && <p className="mt-1 text-xs text-muted">{cert.detail}</p>}</div></div><span className={`shrink-0 border px-3 py-1 text-xs ${cert.status === 'Completed' ? 'border-line text-muted' : 'border-accent text-accent'}`}>{cert.status}</span></div>)}</div>
}
