'use client';
import { useRouter } from 'next/navigation';
import { fmt } from '@/lib/format';

/** Courbe des ventes quotidiennes (FCFA). Échelle calculée sur les données réelles. */
export function SalesChart({ series, days }: { series: { date: string; amount: number }[]; days: number }) {
  const router = useRouter();
  const W = 640, H = 250, L = 56, R = 14, T = 14, B = 26;
  const maxRaw = Math.max(...series.map((s) => s.amount), 0);
  const step = maxRaw <= 0 ? 1 : 10 ** Math.floor(Math.log10(maxRaw / 3)) * ([1, 2, 2.5, 5, 10].find((m) => (maxRaw / (10 ** Math.floor(Math.log10(maxRaw / 3)) * m)) <= 3) ?? 10);
  const max = maxRaw <= 0 ? 1 : Math.ceil(maxRaw / step) * step;
  const ticks = maxRaw <= 0 ? [0] : Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step);
  const n = Math.max(series.length - 1, 1);
  const x = (i: number) => L + (i * (W - L - R)) / n;
  const y = (v: number) => T + (1 - v / max) * (H - T - B);
  const pts = series.map((s, i) => `${x(i)},${y(s.amount)}`);
  const short = (v: number) => (v >= 1_000_000 ? `${v / 1_000_000}M` : v >= 1000 ? `${v / 1000}k` : String(v));
  const label = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });
  const last = series[series.length - 1];
  const total = series.reduce((s, p) => s + p.amount, 0);

  return (
    <>
      <div className="sec-head">
        <h2 style={{ fontSize: 16 }}>Évolution des ventes</h2>
        <select className="sel" aria-label="Période" value={days} onChange={(e) => router.push(`/vendeur?days=${e.target.value}`)}>
          <option value="7">7 jours</option><option value="30">30 jours</option><option value="90">90 jours</option>
        </select>
      </div>
      <svg className="cx" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Ventes sur ${days} jours : ${fmt(total)} au total`}>
        {ticks.map((v) => (
          <g key={v}>
            <line className="grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
            <text x={L - 8} y={y(v) + 4} textAnchor="end">{v ? short(v) : '0'}</text>
          </g>
        ))}
        {[0, Math.floor(n / 2), n].map((i) => series[i] && (
          <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : i === n ? 'end' : 'middle'}>{label(series[i].date)}</text>
        ))}
        {series.length > 1 && <path className="ar" d={`M${x(0)},${y(0)} L${pts.join(' L')} L${x(n)},${y(0)}Z`} />}
        <polyline className="ln" points={pts.join(' ')} />
        {last && <circle className="dot" cx={x(series.length - 1)} cy={y(last.amount)} r="5" />}
      </svg>
      {maxRaw === 0 && <p className="empty" style={{ paddingBlock: 12 }}>Aucune vente sur cette période.</p>}
    </>
  );
}
