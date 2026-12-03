'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon, Ph } from '../ui';
import { useApp } from '@/stores/app-provider';
import { call } from '@/lib/client';
import { conditionLabel, fmt } from '@/lib/format';
import { QuickAdd } from './quick-add';
import type { Card } from '@/lib/types';

export function FavButton({ productId, initial }: { productId: string; initial: boolean }) {
  const router = useRouter();
  const { loggedIn, toast } = useApp();
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!loggedIn) return router.push(`/connexion?next=${encodeURIComponent(location.pathname + location.search)}`);
    if (busy) return;
    setBusy(true);
    const next = !on;
    setOn(next);
    try {
      await call(`/favorites/${productId}`, { method: next ? 'PUT' : 'DELETE' });
    } catch (err) {
      setOn(!next);
      toast((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <button className={`fav${on ? ' on' : ''}`} type="button" onClick={toggle} aria-pressed={on} aria-label={on ? 'Retirer des favoris' : 'Ajouter aux favoris'}>
      <Icon name="heart" />
    </button>
  );
}

export function ProductCard({ p }: { p: Card }) {
  const discount = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return (
    <article className="pc">
      <div className="pc-media">
        <Ph className="sq" src={p.image} alt={p.title}>
          <Link className="pc-media-link" href={`/produit/${p.id}`} aria-label={`Voir ${p.title}`} />
          <span className={`badge ${p.condition === 'USED' ? 'occasion' : ''}`}>{conditionLabel(p.condition)}</span>
          {!!discount && <span className="off-badge">-{discount}%</span>}
          <span className="pc-view" aria-hidden="true">Voir l&apos;annonce <Icon name="arrow" /></span>
          <FavButton productId={p.id} initial={!!p.isFavorite} />
        </Ph>
      </div>
      <div className="pc-body">
        <span className="pc-cat">{p.category?.name ?? 'Annonce'}</span>
        <h3><Link href={`/produit/${p.id}`}>{p.title}</Link></h3>
        <div className="pc-foot">
          <span className="pc-price">
            <b>{fmt(p.price)}</b>
            {!!p.oldPrice && p.oldPrice > p.price && <s>{fmt(p.oldPrice)}</s>}
          </span>
          <QuickAdd productId={p.id} />
        </div>
      </div>
    </article>
  );
}
