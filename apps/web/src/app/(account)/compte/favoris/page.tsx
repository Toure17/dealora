import Link from 'next/link';
import type { Metadata } from 'next';
import { AccountNav } from '@/components/layout/account-nav';
import { ProductCard } from '@/components/products/product-card';
import { apiGet, requireUser } from '@/lib/server';
import type { Card } from '@/lib/types';

export const metadata: Metadata = { title: 'Mes favoris' };

export default async function Page() {
  await requireUser('/compte/favoris');
  const favs = (await apiGet<Card[]>('/favorites')) ?? [];
  return (
    <div className="split" style={{ paddingBlock: 24 }}>
      <AccountNav kind="compte" active="/compte/favoris" />
      <div>
        <h1 className="title" style={{ marginBottom: 14 }}>Mes favoris</h1>
        {favs.length ? <div className="grid-3">{favs.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          : <p className="empty">Vous n’avez pas encore de favoris. <Link className="linkbtn" href="/categorie">Parcourir les produits</Link></p>}
      </div>
    </div>
  );
}
