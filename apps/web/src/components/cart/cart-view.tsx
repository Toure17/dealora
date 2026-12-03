'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Icon, Ph } from '../ui';
import { useApp } from '@/stores/app-provider';
import { call } from '@/lib/client';
import { fmt } from '@/lib/format';
import type { Cart } from '@/lib/types';

export function CartView({ initial }: { initial: Cart }) {
  const { setCartCount, toast } = useApp();
  const [cart, setCart] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<Cart>) {
    if (busy) return;
    setBusy(true);
    try {
      const c = await fn();
      setCart(c);
      setCartCount(c.count);
    } catch (e) {
      toast((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const blocked = cart.items.some((i) => !i.available);

  return (
    <div className="box pad">
      {cart.items.length ? cart.items.map((x) => (
        <div className="line" key={x.productId}>
          <Ph src={x.image} iconSize={18} />
          <div className="nm">
            <Link href={`/produit/${x.productId}`}><b>{x.title}</b></Link>
            <span>{fmt(x.price)}</span>
            {!x.available && <small style={{ display: 'block', color: 'var(--danger)' }}>Plus disponible, retirez-le pour commander.</small>}
          </div>
          <div className="qty">
            <button type="button" aria-label="Diminuer la quantité" disabled={x.quantity <= 1}
              onClick={() => run(() => call<Cart>('/cart/items', { method: 'PUT', body: { productId: x.productId, quantity: x.quantity - 1 } }))}>−</button>
            <span aria-live="polite">{x.quantity}</span>
            <button type="button" aria-label="Augmenter la quantité" disabled={x.quantity >= x.stock}
              onClick={() => run(() => call<Cart>('/cart/items', { method: 'PUT', body: { productId: x.productId, quantity: x.quantity + 1 } }))}>+</button>
          </div>
          <button className="del" type="button" aria-label={`Retirer ${x.title}`}
            onClick={() => run(() => call<Cart>(`/cart/items/${x.productId}`, { method: 'DELETE' }))}><Icon name="trash" /></button>
        </div>
      )) : (
        <p className="empty">Votre panier est vide.</p>
      )}

      <div className="sum">
        <div><span>Sous-total</span><span>{fmt(cart.subtotal)}</span></div>
        <div><span>Livraison</span><span>{fmt(cart.shipping)}</span></div>
        <div className="tot"><span>Total</span><span>{fmt(cart.total)}</span></div>
      </div>

      {cart.items.length && !blocked
        ? <Link className="btn primary block" href="/paiement">Passer à la commande <Icon name="arrow" /></Link>
        : <button className="btn primary block" disabled>Passer à la commande <Icon name="arrow" /></button>}
      <p className="center"><Link className="linkbtn" href="/categorie">Continuer mes achats</Link></p>
    </div>
  );
}
