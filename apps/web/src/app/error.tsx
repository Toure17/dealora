'use client';

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="narrow" style={{ paddingBlock: 64, textAlign: 'center' }}>
      <h1 className="title">Un problème est survenu</h1>
      <p style={{ color: 'var(--muted)', margin: '8px 0 20px' }}>Le service ne répond pas pour le moment. Réessayez dans un instant.</p>
      <button className="btn primary" onClick={reset}>Réessayer</button>
    </div>
  );
}
