export default function Loading() {
  return (
    <div style={{ paddingBlock: 24 }} aria-busy="true" aria-label="Chargement du produit">
      <div className="sk sk-line" style={{ width: '32%', height: 12 }} />
      <div className="box pd" style={{ marginTop: 16 }}>
        <div className="pd" style={{ padding: 0 }}>
          <div className="thumbs">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="sk" style={{ aspectRatio: '1/1', borderRadius: 9 }} />)}
          </div>
          <div className="sk" style={{ aspectRatio: '1/1.1', borderRadius: 12 }} />
          <div>
            <div className="sk sk-line" style={{ height: 24, width: '85%' }} />
            <div className="sk sk-line" style={{ height: 14, width: '40%' }} />
            <div className="sk sk-line" style={{ height: 30, width: '55%', marginTop: 18 }} />
            <div className="sk sk-line" style={{ height: 44, width: '100%', marginTop: 22 }} />
            <div className="sk sk-line" style={{ height: 44, width: '100%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
