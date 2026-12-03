import type { Metadata } from 'next';
import { AdsManager } from '@/features/seller/ads-manager';
import { apiGet, requireUser } from '@/lib/server';
import type { Card, Sale } from '@/lib/types';

export const metadata: Metadata = { title: 'Gestion des annonces' };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireUser('/annonces');
  const { tab } = await searchParams;
  const [ads, sales] = await Promise.all([apiGet<Card[]>('/seller/products'), apiGet<Sale[]>('/seller/sales')]);
  const all = ads ?? [];
  return (
    <div style={{ paddingBlock: 24 }}>
      <h1 className="title" style={{ marginBottom: 14 }}>Gestion des annonces</h1>
      <AdsManager
        online={all.filter((a) => a.status !== 'DRAFT')}
        drafts={all.filter((a) => a.status === 'DRAFT')}
        sales={sales ?? []}
        initialTab={tab === 'ventes' ? 'ventes' : 'annonces'}
      />
    </div>
  );
}
