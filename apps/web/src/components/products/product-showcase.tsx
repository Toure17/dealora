'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from '../ui';
import { ProductCard } from './product-card';
import type { Card } from '@/lib/types';

export function ProductShowcase({ featured, recent, cheap }: { featured: Card[]; recent: Card[]; cheap: Card[] }) {
  const [tab, setTab] = useState<'featured' | 'recent' | 'cheap'>('featured');
  const items = tab === 'featured' ? featured : tab === 'recent' ? recent : cheap;

  return (
    <section aria-labelledby="selection-title">
      <div className="sec-head">
        <div>
          <span className="eyebrow"><Icon name="bolt" /> Sélection Dealora</span>
          <h2 id="selection-title">Les produits qui font envie</h2>
        </div>
        <Link className="linkbtn" href="/categorie">Voir tout <Icon name="arrow" /></Link>
      </div>

      <div className="filterbar">
        <div className="show-tabs" role="tablist" aria-label="Filtrer la sélection">
          <button type="button" role="tab" aria-selected={tab === 'featured'} onClick={() => setTab('featured')}>Coups de cœur</button>
          <button type="button" role="tab" aria-selected={tab === 'recent'} onClick={() => setTab('recent')}>Nouveautés</button>
          <button type="button" role="tab" aria-selected={tab === 'cheap'} onClick={() => setTab('cheap')}>Petits prix</button>
        </div>
      </div>

      {items.length ? (
        <div className="grid-4">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      ) : (
        <p className="empty">Aucune annonce pour le moment. <Link className="linkbtn" href="/publier">Publiez la première</Link></p>
      )}
    </section>
  );
}
