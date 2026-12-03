export default function Loading() {
  return (
    <div style={{ paddingBlock: 24 }} aria-busy="true" aria-label="Chargement de la page d’accueil">
      <div className="sk" style={{ height: 360, borderRadius: 20 }} />
      <div className="cats" style={{ marginTop: 8 }}>
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="sk" style={{ height: 104, borderRadius: 14 }} />)}
      </div>
      <div className="section">
        <div className="sk sk-line w40" style={{ height: 22, width: '28%', marginBottom: 18 }} />
        <div className="grid-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="sk-card">
              <div className="sk" />
              <div className="sk h" />
              <div className="sk h w70" />
              <div className="sk h w40" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
