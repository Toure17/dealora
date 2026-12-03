import Link from 'next/link';
import type { Metadata } from 'next';
import { Icon, Ph } from '@/components/ui';
import { AccountNav } from '@/components/layout/account-nav';
import { apiGet, requireUser } from '@/lib/server';
import { dateFr, fmt, initials, orderStatus } from '@/lib/format';
import type { Card, Order } from '@/lib/types';

export const metadata: Metadata = { title: 'Mon compte' };

export default async function Page() {
  const user = await requireUser('/compte');
  const [orders, ads, favs] = await Promise.all([
    apiGet<Order[]>('/orders'), apiGet<Card[]>('/seller/products'), apiGet<Card[]>('/favorites'),
  ]);
  const list = orders ?? [];

  return (
    <div className="split" style={{ paddingBlock: 24 }}>
      <AccountNav kind="compte" active="/compte" />
      <div>
        <div className="box profile">
          <div className="avatar" aria-hidden="true">{initials(user.fullName)}</div>
          <div><h2>{user.fullName}</h2><p>{user.email}</p></div>
        </div>
        <div className="stats">
          <div className="stat"><small><Icon name="cart" />Mes commandes</small><b>{list.length}</b></div>
          <div className="stat"><small><Icon name="tag" />Mes annonces</small><b>{ads?.length ?? 0}</b></div>
          <div className="stat"><small><Icon name="heart" />Mes favoris</small><b>{favs?.length ?? 0}</b></div>
        </div>
        <div className="box orders" id="commandes">
          <div className="sec-head" style={{ margin: 0 }}><h2 style={{ fontSize: 16 }}>Mes commandes récentes</h2></div>
          {list.length ? list.slice(0, 6).map((o) => {
            const st = orderStatus[o.status];
            return (
              <div className="row" key={o.id}>
                <Ph iconSize={18} />
                <div className="t"><b>Commande #{o.number}</b><small>{dateFr(o.createdAt)} · {fmt(o.total)}</small></div>
                <span className={`pill ${st.tone}`}>{st.label}</span>
              </div>
            );
          }) : <p className="empty">Aucune commande pour le moment. <Link className="linkbtn" href="/categorie">Découvrir les produits</Link></p>}
        </div>
      </div>
    </div>
  );
}
