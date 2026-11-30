import { certifications } from '../data/certifications'
export default function CertificationSection() {
  return (
    <div className="folio-grid">
      {certifications.map((cert) => (
        <article key={cert.name} className="folio-panel">
          <small>
            {cert.issuer}
            {cert.issued && ' · ' + cert.issued}
          </small>
          <h3 className="my-2 text-xl">{cert.name}</h3>
          <p>{cert.category}</p>
          <p>{[cert.detail, cert.status].filter(Boolean).join(' · ')}</p>
          {cert.url && (
            <a href={cert.url} target="_blank" rel="noreferrer">
              Verify credential ↗
            </a>
          )}
        </article>
      ))}
    </div>
  )
}
