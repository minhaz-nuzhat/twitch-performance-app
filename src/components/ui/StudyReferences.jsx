import { referencesFor } from '../../data/scientificReferences'

export default function StudyReferences({ ids }) {
  return <ul className="rp-reference-list">{referencesFor(ids).map(reference => <li key={reference.id}>
    <details>
      <summary><strong>{reference.authors} ({reference.year})</strong><span>{reference.title}</span></summary>
      <div className="rp-stack !gap-2">
        <p className="rp-muted text-xs">{reference.journal} · {reference.type}</p>
        <p><strong>Relevant evidence:</strong> {reference.supports}</p>
        <p><strong>Does not establish:</strong> {reference.limits}</p>
        <a className="rp-link rp-reference-link" href={`https://doi.org/${reference.doi}`} target="_blank" rel="noopener noreferrer">Read paper / publisher record (new tab)<span className="rp-muted text-xs">DOI: {reference.doi}</span></a>
      </div>
    </details>
  </li>)}</ul>
}
