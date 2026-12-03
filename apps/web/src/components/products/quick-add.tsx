'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon } from '../ui';
import { useApp } from '@/stores/app-provider';
import { call } from '@/lib/client';

export function QuickAdd({ productId }: { productId: string }) {
  const router = useRouter();
  const { loggedIn, setCartCount, toast } = useApp();
  const [busy, setBusy] = useState(false);

  async function add(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!loggedIn) {
      router.push(`/connexion?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const cart = await call<{ count: number }>('/cart/items', { method: 'POST', body: { productId, quantity: 1 } });
      setCartCount(cart.count);
      toast('Ajouté au panier');
    } catch (err) {
      toast((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className="quick-add" type="button" onClick={add} disabled={busy} aria-label="Ajouter au panier" title="Ajouter au panier">
      <Icon name={busy ? 'clock' : 'cart'} />
    </button>
  );
}
