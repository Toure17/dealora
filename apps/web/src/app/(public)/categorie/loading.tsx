export default function Loading() {
  return (
    <div className="split" style={{ paddingBlock: 24 }} aria-busy="true" aria-label="Chargement du catalogue">
      <aside className="box side">
        <div className="sk sk-line" style={{ width: '50%' }} />
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="sk sk-line" style={{ height: 12, width: i % 3 === 0 ? '70%' : '88%' }} />)}
      </aside>
      <div>
        <div className="sk sk-line" style={{ height: 24, width: '40%' }} />
        <div className="sk sk-line" style={{ height: 12, width: '24%', marginBottom: 22 }} />
        <div className="grid-3">
          {Array.from({ length: 6 }).map((_, i) => (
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
