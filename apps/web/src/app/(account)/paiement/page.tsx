import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { Checkout } from '@/components/cart/checkout';
import { apiGet, requireUser } from '@/lib/server';
import type { Cart } from '@/lib/types';

export const metadata: Metadata = { title: 'Paiement' };

export default async function Page() {
  const user = await requireUser('/paiement');
  const cart = await apiGet<Cart>('/cart');
  if (!cart || !cart.items.length) redirect('/panier');
  return (
    <div style={{ paddingBlock: 24 }}>
      <h1 className="title" style={{ marginBottom: 14 }}>Paiement</h1>
      <Checkout cart={cart} user={{ fullName: user.fullName, addressLine: user.addressLine, city: user.city, country: user.country }} />
    </div>
  );
}
