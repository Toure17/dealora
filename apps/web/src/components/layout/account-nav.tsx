'use client';
import Link from 'next/link';
import { Icon } from '../ui';
import type { IconName } from '../ui/sprite';
import { call } from '@/lib/client';

type Item = [string, string, IconName];

const ACCOUNT: Item[] = [
  ['/compte', 'Tableau de bord', 'grid'], ['/compte#commandes', 'Mes commandes', 'package'], ['/annonces', 'Mes annonces', 'tag'],
  ['/compte/favoris', 'Mes favoris', 'heart'], ['/messages', 'Mes messages', 'message'], ['/compte/parametres', 'Paramètres', 'settings'],
];
const SELLER: Item[] = [
  ['/vendeur', 'Tableau de bord', 'grid'], ['/annonces', 'Mes annonces', 'tag'], ['/annonces?tab=ventes', 'Mes ventes', 'cart'],
  ['/vendeur#statistiques', 'Statistiques', 'chart'], ['/compte/parametres', 'Paramètres', 'settings'], ['/a-propos', 'Aide', 'help'],
];

export function AccountNav({ kind, active }: { kind: 'compte' | 'vendeur'; active: string }) {
  const items = kind === 'compte' ? ACCOUNT : SELLER;
  async function logout() {
    try { await call('/auth/logout', { method: 'POST' }); } catch {}
    window.location.assign('/');
  }
  return (
    <nav className="box snav" aria-label={kind === 'compte' ? 'Mon compte' : 'Espace vendeur'}>
      {items.map(([href, label, icon], i) => (
        <Link key={label + i} href={href} className={href === active ? 'act' : undefined} aria-current={href === active ? 'page' : undefined}><Icon name={icon} />{label}</Link>
      ))}
      <a href="#" onClick={(e) => { e.preventDefault(); void logout(); }}><Icon name="logout" />Déconnexion</a>
    </nav>
  );
}
