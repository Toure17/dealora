'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon, Ph, Stars } from '../ui';
import { useApp } from '@/stores/app-provider';
import { call } from '@/lib/client';
import { dateFr } from '@/lib/format';
import type { Cart, Review } from '@/lib/types';

export function ProductGallery({ images, title }: { images: { id: string; url: string }[]; title: string }) {
  const [i, setI] = useState(0);
  const slots = images.length ? images : [null];
  return (
    <>
      <div className="thumbs">
        {slots.slice(0, 6).map((img, n) => (
          <button key={img?.id ?? n} type="button" aria-pressed={n === i} aria-label={`Photo ${n + 1}`} onClick={() => setI(n)}>
            <Ph src={img?.url} alt="" iconSize={16} />
          </button>
        ))}
      </div>
      <Ph className="main" src={slots[i]?.url} alt={title} label={slots[i] ? undefined : 'Photo principale du produit'} />
    </>
  );
}

export function ProductActions({
  productId, sellerId, available, isOwner, loggedIn, isFavorite, maxQty,
}: { productId: string; sellerId: string; available: boolean; isOwner: boolean; loggedIn: boolean; isFavorite: boolean; maxQty: number }) {
  const router = useRouter();
  const { setCartCount, toast } = useApp();
  const [fav, setFav] = useState(isFavorite);
  const [busy, setBusy] = useState(false);
  const here = () => encodeURIComponent(location.pathname);

  async function add(thenGo?: string) {
    if (!loggedIn) return router.push(`/connexion?next=${here()}`);
    setBusy(true);
    try {
      const cart = await call<Cart>('/cart/items', { body: { productId, quantity: 1 } });
      setCartCount(cart.count);
      if (thenGo) router.push(thenGo);
      else toast('Ajouté au panier');
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function toggleFav() {
    if (!loggedIn) return router.push(`/connexion?next=${here()}`);
    const next = !fav;
    setFav(next);
    try {
      await call(`/favorites/${productId}`, { method: next ? 'PUT' : 'DELETE' });
    } catch (e) {
      setFav(!next);
      toast((e as Error).message);
    }
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      toast('Lien copié');
    } catch {
      toast('Copiez le lien depuis la barre d’adresse');
    }
  }

  async function contact() {
    if (!loggedIn) return router.push(`/connexion?next=${here()}`);
    try {
      await call('/conversations', { body: { userId: sellerId } });
      router.push('/messages');
    } catch (e) {
      toast((e as Error).message);
    }
  }

  return (
    <>
      <div className="buy">
        {isOwner ? (
          <p className="pill ok" style={{ justifySelf: 'start' }}>C’est votre annonce</p>
        ) : (
          <>
            <button className="btn primary block" disabled={!available || busy || maxQty < 1} onClick={() => add()}><Icon name="cart" />Ajouter au panier</button>
            <button className="btn outline block" disabled={!available || busy} onClick={() => add('/paiement')}>Acheter maintenant</button>
            <button className="btn outline block" onClick={contact}><Icon name="message" />Contacter le vendeur</button>
          </>
        )}
      </div>
      <div className="mini">
        <button className={fav ? 'on' : ''} onClick={toggleFav} aria-pressed={fav}><Icon name="heart" /><span>{fav ? 'Ajouté aux favoris' : 'Ajouter aux favoris'}</span></button>
        <button onClick={share}><Icon name="share" />Partager</button>
      </div>
    </>
  );
}

export function ProductTabs({
  productId, description, reviewCount, reviews, seller, canReview,
}: {
  productId: string; description: string; reviewCount: number; reviews: Review[];
  seller: { fullName: string; verified: boolean; createdAt: string }; canReview: boolean;
}) {
  const router = useRouter();
  const { toast } = useApp();
  const [tab, setTab] = useState<'desc' | 'avis' | 'vendeur'>('desc');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await call(`/products/${productId}/reviews`, { body: { rating, comment: comment.trim() || undefined } });
      setComment('');
      toast('Merci pour votre avis');
      router.refresh();
    } catch (x) {
      toast((x as Error).message);
    }
  }

  const tabs: [typeof tab, string][] = [['desc', 'Description'], ['avis', `Avis (${reviewCount})`], ['vendeur', 'Vendeur']];
  return (
    <div className="box" style={{ marginTop: 16 }}>
      <div className="tabs" role="tablist">
        {tabs.map(([k, label]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{label}</button>)}
      </div>
      <div className="tabpane">
        {tab === 'desc' && <p style={{ whiteSpace: 'pre-line' }}>{description}</p>}
        {tab === 'avis' && (
          <>
            {reviews.length ? reviews.map((r) => (
              <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--line)' }}>
                <div className="stars" style={{ marginTop: 0 }}><Stars value={r.rating} /><b>{r.author}</b><span style={{ color: 'var(--muted)' }}>{dateFr(r.createdAt)}</span></div>
                {r.comment && <p style={{ marginTop: 4 }}>{r.comment}</p>}
              </div>
            )) : <p style={{ color: 'var(--muted)' }}>Aucun avis pour le moment.</p>}
            {canReview && (
              <form onSubmit={submit} style={{ marginTop: 16 }}>
                <div className="field" style={{ maxWidth: 140 }}>
                  <label htmlFor="rating">Votre note</label>
                  <select id="rating" value={rating} onChange={(e) => setRating(+e.target.value)}>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}</select>
                </div>
                <div className="field"><label htmlFor="comment">Votre avis</label><textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} /></div>
                <button className="btn primary sm">Publier mon avis</button>
                <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>Seuls les acheteurs de ce produit peuvent laisser un avis.</p>
              </form>
            )}
          </>
        )}
        {tab === 'vendeur' && (
          <p><b>{seller.fullName}</b>{seller.verified && <span className="pill ok" style={{ marginLeft: 8 }}>Vendeur vérifié</span>}<br />
            <span style={{ color: 'var(--muted)' }}>Membre depuis le {dateFr(seller.createdAt)}</span></p>
        )}
      </div>
    </div>
  );
}
