'use client';
import Link from 'next/link';
import { Icon } from '../ui';
import { useApp } from '@/stores/app-provider';
import { SearchBox } from './search-box';
import { ThemeToggle } from './theme-toggle';

export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 72" aria-hidden="true" style={{ width: size, height: size * 1.12 }}>
      <path d="M20 24v-4a12 12 0 0 1 24 0v4" fill="none" stroke="#F58A1F" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 24h48l-3 40a6 6 0 0 1-6 5.5H17A6 6 0 0 1 11 64z" fill="#F58A1F" />
      <path d="M24 36h8a10 10 0 0 1 0 20h-8z" fill="#3B1FA8" />
    </svg>
  );
}

export function Header({ categories = [] }: { categories?: { name: string; slug: string }[] }) {
  const { loggedIn, cartCount } = useApp();

  return (
    <>
      <div className="announce">
        <div className="wrap">
          <Icon name="truck" /> Livraison partout en Côte d&apos;Ivoire
          <span aria-hidden="true">•</span>
          <Icon name="shield" /> Paiement 100% sécurisé
        </div>
      </div>
      <header className="top">
        <div className="wrap bar">
          <Link className="brand" href="/" aria-label="Dealora, accueil">
            <Logo />
            <span>Dealora</span>
          </Link>
          <SearchBox />
          <Link className="iconbtn" href="/panier" aria-label={`Panier, ${cartCount} article${cartCount > 1 ? 's' : ''}`}>
            <Icon name="cart" />
            {cartCount > 0 && <b>{cartCount}</b>}
          </Link>
          <Link className="iconbtn" href={loggedIn ? '/compte' : '/connexion'} aria-label={loggedIn ? 'Mon compte' : 'Se connecter'}>
            <Icon name="user" />
          </Link>
          <ThemeToggle />
          <Link className="btn primary sm hide-lbl" href="/publier">
            <Icon name="plus" /><span className="lbl">Publier une annonce</span>
          </Link>
        </div>
        <nav className="catnav" aria-label="Catégories principales">
          <div className="wrap catnav-in">
            <Link className="cn-all" href="/categorie"><Icon name="grid" /><span>Toutes les catégories</span></Link>
            <span className="cn-sep" aria-hidden="true" />
            {categories.slice(0, 6).map((c) => (
              <Link key={c.slug} href={`/categorie?cat=${c.slug}`}>{c.name}</Link>
            ))}
            <Link className="cn-hot" href="/categorie?sort=price_asc"><Icon name="bolt" /> Bons plans</Link>
            <Link className="cn-hot" href="/categorie?condition=USED"><Icon name="tag" /> Occasion</Link>
            <Link className="cn-sell" href="/publier"><Icon name="plus" /> Vendre</Link>
          </div>
        </nav>
      </header>
    </>
  );
}
