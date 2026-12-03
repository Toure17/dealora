import type { Condition, OrderStatus } from './types';

export const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';

export const dateFr = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' });

export const timeFr = (iso: string) =>
  new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

/** « à l'instant », « 14:20 », « Hier », « 3 jours » */
export function ago(iso: string, now = Date.now()) {
  const d = (now - new Date(iso).getTime()) / 1000;
  if (d < 60) return 'À l’instant';
  if (d < 86400 && new Date(iso).getDate() === new Date(now).getDate()) return timeFr(iso);
  const days = Math.floor(d / 86400);
  if (days <= 1) return 'Hier';
  if (days < 30) return `${days} jours`;
  return dateFr(iso);
}

export const conditionLabel = (c: Condition) => (c === 'NEW' ? 'Neuf' : 'Occasion');

export const orderStatus: Record<OrderStatus, { label: string; tone: 'ok' | 'warn' }> = {
  PENDING: { label: 'En attente de paiement', tone: 'warn' },
  IN_PROGRESS: { label: 'En cours', tone: 'warn' },
  DELIVERED: { label: 'Livrée', tone: 'ok' },
  CANCELLED: { label: 'Annulée', tone: 'warn' },
};

export const imgUrl = (u: string | null | undefined) =>
  u ? (u.startsWith('/images/products/') ? u : `/api${u}`) : null;

export const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('');

/** N'accepte que les chemins internes (évite les redirections vers un autre site). */
export const safeNext = (n: string | undefined | null, fallback = '/compte') =>
  n && n.startsWith('/') && !n.startsWith('//') && !n.includes('\\') ? n : fallback;
