import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="narrow" style={{ paddingBlock: 64, textAlign: 'center' }}>
      <h1 className="title">Page introuvable</h1>
      <p style={{ color: 'var(--muted)', margin: '8px 0 20px' }}>Cette page n’existe pas ou l’annonce a été retirée.</p>
      <Link className="btn primary" href="/">Retour à l’accueil</Link>
    </div>
  );
}
