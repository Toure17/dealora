'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon, Ph } from '../ui';
import { useApp } from '@/stores/app-provider';
import { call } from '@/lib/client';
import { fmt } from '@/lib/format';
import type { Cart, Order } from '@/lib/types';

type Method = 'CARD' | 'MOBILE_MONEY' | 'BANK_TRANSFER';

export function Checkout({ cart, user }: { cart: Cart; user: { fullName: string; addressLine: string | null; city: string | null; country: string } }) {
  const router = useRouter();
  const { setCartCount, toast } = useApp();
  const [editing, setEditing] = useState(!user.addressLine || !user.city);
  const [name, setName] = useState(user.fullName);
  const [address, setAddress] = useState(user.addressLine ?? '');
  const [city, setCity] = useState(user.city ?? '');
  const [method, setMethod] = useState<Method>('CARD');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function pay() {
    if (!name.trim() || !address.trim() || !city.trim()) {
      setEditing(true);
      return setErr('Renseignez votre adresse de livraison.');
    }
    setBusy(true);
    setErr('');
    try {
      const order = await call<Order>('/orders', { body: { shipName: name.trim(), shipAddress: address.trim(), shipCity: city.trim(), paymentMethod: method } });
      setCartCount(0);
      toast(`Commande ${order.number} enregistrée`);
      router.push('/compte');
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  const pays: [Method, string, 'card' | 'phone' | 'bank', React.ReactNode][] = [
    ['CARD', 'Carte bancaire', 'card', <span className="logos" key="l"><span className="lg visa">VISA</span><span className="lg mc" aria-label="Mastercard" /><span className="lg cb">CB</span></span>],
    ['MOBILE_MONEY', 'Mobile Money (Moov, MTN)', 'phone', <span className="logos" key="l"><span className="lg moov">Moov</span><span className="lg mtn">MTN</span></span>],
    ['BANK_TRANSFER', 'Virement bancaire', 'bank', null],
  ];

  return (
    <>
      <div className="steps" aria-label="Étapes">
        <span className="st done"><span className="n">1</span>Panier</span><span className="bar2" />
        <span className="st done"><span className="n">2</span>Livraison</span><span className="bar2" />
        <span className="st cur"><span className="n">3</span>Paiement</span>
      </div>
      <div className="co">
        <div className="box pad">
          <div className="addr" style={editing ? { display: 'block' } : undefined}>
            {editing ? (
              <>
                <h2>Adresse de livraison</h2>
                <div className="field"><label htmlFor="sn">Nom du destinataire</label><input id="sn" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></div>
                <div className="field"><label htmlFor="sa">Adresse</label><input id="sa" value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder="Quartier, rue, repère" /></div>
                <div className="field" style={{ marginBottom: 0 }}><label htmlFor="sc">Ville</label><input id="sc" value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" placeholder="Abidjan" /></div>
              </>
            ) : (
              <>
                <div><h2>Adresse de livraison</h2><p>{name}<br />{address}, {city}, {user.country}</p></div>
                <button className="linkbtn" style={{ alignSelf: 'flex-start' }} type="button" onClick={() => setEditing(true)}>Modifier</button>
              </>
            )}
          </div>
          <h2>Moyen de paiement</h2>
          <div className="pays" role="radiogroup" aria-label="Moyen de paiement">
            {pays.map(([val, label, icon, logos]) => (
              <label className="pay" key={val}>
                <input type="radio" name="pay" checked={method === val} onChange={() => setMethod(val)} />
                <span className="lbl"><Icon name={icon} />{label}</span>{logos}
              </label>
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 12 }}>
            Le paiement en ligne n’est pas encore activé : votre commande est enregistrée et le vendeur vous contacte pour finaliser.
          </p>
        </div>

        <div className="box pad recap">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Récapitulatif</h2>
          {cart.items.map((i) => (
            <div className="line" key={i.productId}>
              <Ph src={i.image} iconSize={18} />
              <div className="nm"><b>{i.title}{i.quantity > 1 ? ` × ${i.quantity}` : ''}</b><span>{fmt(i.price * i.quantity)}</span></div>
            </div>
          ))}
          <div className="sum" style={{ maxWidth: 'none', paddingBottom: 0 }}>
            <div><span>Sous-total</span><span>{fmt(cart.subtotal)}</span></div>
            <div><span>Livraison</span><span>{fmt(cart.shipping)}</span></div>
            <div className="tot"><span>Total</span><span>{fmt(cart.total)}</span></div>
          </div>
          {err && <p role="alert" style={{ color: 'var(--danger)', fontSize: 13, margin: '12px 0' }}>{err}</p>}
          <button className="btn primary block" style={{ marginTop: 14 }} onClick={pay} disabled={busy}><Icon name="lock" />{busy ? 'Un instant…' : 'Payer maintenant'}</button>
        </div>
      </div>
    </>
  );
}
