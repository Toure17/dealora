import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Icon, Stars } from '@/components/ui';
import { ProductGallery, ProductActions, ProductTabs } from '@/components/products/product-detail';
import { ProductCard } from '@/components/products/product-card';
import { apiGet, getUser } from '@/lib/server';
import { conditionLabel, fmt, imgUrl } from '@/lib/format';
import type { Card, Paged, ProductDetail, Review } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = await apiGet<ProductDetail>(`/products/${id}`);
  if (!p) return { title: 'Produit' };
  const image = imgUrl(p.images[0]?.url ?? null);
  return {
    title: p.title,
    description: p.description.slice(0, 155),
    openGraph: {
      title: p.title,
      description: p.description.slice(0, 155),
      type: 'website',
      images: image ? [{ url: image, alt: p.title }] : undefined,
    },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, reviews, user] = await Promise.all([
    apiGet<ProductDetail>(`/products/${id}`),
    apiGet<Review[]>(`/products/${id}/reviews`),
    getUser(),
  ]);
  if (!p) notFound();

  const related = await apiGet<Paged<Card>>(`/products?category=${encodeURIComponent(p.category.slug)}&limit=5&sort=pert`);
  const similar = (related?.items ?? []).filter((r) => r.id !== p.id).slice(0, 4);

  const discount = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const available = p.status === 'ONLINE' && p.stock > 0;
  const isOwner = user?.id === p.sellerId;

  return (
    <div style={{ paddingBlock: 24 }}>
      <nav className="crumbs" aria-label="Fil d'Ariane">
        <Link href="/">Accueil</Link><Icon name="right" />
        {p.category.parent && <><Link href={`/categorie?cat=${p.category.parent.slug}`}>{p.category.parent.name}</Link><Icon name="right" /></>}
        <Link href={`/categorie?cat=${p.category.slug}`}>{p.category.name}</Link>
      </nav>

      <div className="box">
        <div className="pd">
          <ProductGallery images={p.images} title={p.title} />
          <div className="info">
            <h1>{p.title}</h1>
            <div className="stars">
              <Stars value={p.rating} />
              {p.rating ? <>{String(p.rating).replace('.', ',')} ({p.reviewCount} avis)</> : 'Aucun avis'}
            </div>
            <div className="big">{fmt(p.price)}</div>
            {discount > 0 && <div className="old"><s>{fmt(p.oldPrice!)}</s><span className="off">-{discount}%</span></div>}
            <div className="stock" style={available ? undefined : { color: 'var(--danger)' }}>
              <Icon name={available ? 'check' : 'close'} />{available ? 'En stock' : 'Épuisé'}
            </div>
            <p style={{ marginTop: 12, fontSize: 13, color: 'var(--muted)' }}>État : <b style={{ color: 'var(--fg)' }}>{conditionLabel(p.condition)}</b></p>
            <ProductActions productId={p.id} sellerId={p.seller.id} available={available} isOwner={isOwner} loggedIn={!!user} isFavorite={p.isFavorite} maxQty={p.stock} />
          </div>
        </div>
        <div className="trust" style={{ borderTop: '1px solid var(--line)' }}>
          <span><Icon name="shield" />Paiement sécurisé</span>
          <span><Icon name="truck" />Livraison rapide</span>
          <span><Icon name="return" />Retour facile</span>
        </div>
      </div>

      <div className="section">
        <ProductTabs
          productId={p.id}
          description={p.description}
          reviewCount={p.reviewCount}
          reviews={reviews ?? []}
          seller={p.seller}
          canReview={!!user && !isOwner}
        />
      </div>

      {similar.length > 0 && (
        <section className="section" aria-labelledby="similar-title">
          <div className="sec-head">
            <div>
              <span className="eyebrow"><Icon name="sparkle" /> Découvrir</span>
              <h2 id="similar-title">Vous aimerez aussi</h2>
            </div>
            <Link className="linkbtn" href={`/categorie?cat=${p.category.slug}`}>Voir la catégorie <Icon name="arrow" /></Link>
          </div>
          <div className="grid-4">{similar.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
    </div>
  );
}
