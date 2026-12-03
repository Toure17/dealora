'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon, Ph } from '@/components/ui';
import { useApp } from '@/stores/app-provider';
import { call } from '@/lib/client';
import { dateFr, fmt, orderStatus } from '@/lib/format';
import type { Card, Sale } from '@/lib/types';

type Tab = 'annonces' | 'ventes' | 'brouillons';

export function AdsManager({ online, drafts, sales, initialTab }: { online: Card[]; drafts: Card[]; sales: Sale[]; initialTab: Tab }) {
  const router = useRouter();
  const { toast } = useApp();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [confirm, setConfirm] = useState<string | null>(null);

  async function remove(id: string, title: string) {
    try {
      await call(`/products/${id}`, { method: 'DELETE' });
      toast(`Annonce supprimée : ${title}`);
      setConfirm(null);
      router.refresh();
    } catch (e) { toast((e as Error).message); }
  }

  async function publish(id: string) {
    try {
      await call(`/products/${id}`, { method: 'PATCH', body: { status: 'ONLINE' } });
      toast('Annonce mise en ligne');
      router.refresh();
    } catch (e) { toast((e as Error).message); }
  }

  const row = (a: Card, draft = false) => (
    <div className="ad" key={a.id}>
      <Ph src={a.image} iconSize={18} />
      <div className="t"><Link href={`/produit/${a.id}`}><b>{a.title}</b></Link><span>{fmt(a.price)}</span></div>
      {draft ? <span className="pill warn">Brouillon</span> : <span className={`pill ${a.status === 'ONLINE' ? 'ok' : 'warn'}`}>{a.status === 'ONLINE' ? 'En ligne' : 'Vendu'}</span>}
      {draft && <button className="btn outline sm" onClick={() => publish(a.id)}>Publier</button>}
      {confirm === a.id ? (
        <>
          <button className="btn sm" style={{ background: 'var(--danger)', color: '#fff' }} onClick={() => remove(a.id, a.title)}>Supprimer</button>
          <button className="btn outline sm" onClick={() => setConfirm(null)}>Annuler</button>
        </>
      ) : (
        <>
          <Link className="sq-btn edit" href={`/produit/${a.id}`} aria-label={`Voir ${a.title}`}><Icon name="eye" /></Link>
          <button className="sq-btn rm" type="button" aria-label={`Supprimer ${a.title}`} onClick={() => setConfirm(a.id)}><Icon name="trash" /></button>
        </>
      )}
    </div>
  );

  const tabs: [Tab, string][] = [['annonces', 'Mes annonces'], ['ventes', 'Ventes'], ['brouillons', 'Brouillons']];
  return (
    <div className="box ads">
      <div className="tabs" role="tablist">
        {tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {tab === 'annonces' && (online.length ? online.map((a) => row(a)) : <p className="empty">Vous n’avez aucune annonce. <Link className="linkbtn" href="/publier">Publier une annonce</Link></p>)}
      {tab === 'brouillons' && (drafts.length ? drafts.map((a) => row(a, true)) : <p className="empty">Aucun brouillon.</p>)}
      {tab === 'ventes' && (sales.length ? sales.map((s) => (
        <div className="ad" key={s.id}>
          <div className="t"><b>{s.title}{s.quantity > 1 ? ` × ${s.quantity}` : ''}</b><span>{fmt(s.price * s.quantity)}</span><small style={{ display: 'block', color: 'var(--muted)' }}>#{s.orderNumber} · {s.buyer} · {dateFr(s.createdAt)}</small></div>
          <span className={`pill ${orderStatus[s.status].tone}`}>{orderStatus[s.status].label}</span>
        </div>
      )) : <p className="empty">Aucune vente pour le moment.</p>)}
    </div>
  );
}
