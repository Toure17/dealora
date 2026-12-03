import type { Metadata } from 'next';
import { AccountNav } from '@/components/layout/account-nav';
import { SalesChart } from '@/features/seller/sales-chart';
import { apiGet, requireUser } from '@/lib/server';
import { fmt } from '@/lib/format';
import type { Stats } from '@/lib/types';

export const metadata: Metadata = { title: 'Espace vendeur' };

export default async function Page({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireUser('/vendeur');
  const { days } = await searchParams;
  const d = [7, 30, 90].includes(Number(days)) ? Number(days) : 30;
  const stats = await apiGet<Stats>(`/seller/stats?days=${d}`);
  if (!stats) throw new Error('Statistiques indisponibles');

  return (
    <div className="split" style={{ paddingBlock: 24 }}>
      <AccountNav kind="vendeur" active="/vendeur" />
      <div>
        <h1 className="title" style={{ marginBottom: 14 }}>Tableau de bord</h1>
        <div className="stats o">
          <div className="stat"><small>Ventes totales</small><b className="sm2">{fmt(stats.totalSales)}</b></div>
          <div className="stat"><small>Annonces actives</small><b className="sm2">{stats.activeProducts}</b></div>
          <div className="stat"><small>Commandes</small><b className="sm2">{stats.ordersCount}</b></div>
        </div>
        <div className="box chartbox" id="statistiques">
          <SalesChart series={stats.series} days={d} />
        </div>
      </div>
    </div>
  );
}
