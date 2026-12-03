import type { Metadata } from 'next';
import { CartView } from '@/components/cart/cart-view';
import { apiGet, requireUser } from '@/lib/server';
import type { Cart } from '@/lib/types';

export const metadata: Metadata = { title: 'Panier d’achat' };

export default async function Page() {
  await requireUser('/panier');
  const cart = (await apiGet<Cart>('/cart')) ?? { items: [], subtotal: 0, shipping: 0, total: 0, count: 0 };
  return (
    <div className="narrow" style={{ paddingBlock: 24 }}>
      <h1 className="title" style={{ marginBottom: 14 }}>Panier d’achat</h1>
      <CartView initial={cart} />
    </div>
  );
}
