import Link from 'next/link';
import type { Metadata } from 'next';
import { Icon } from '@/components/ui';
import type { IconName } from '@/components/ui/sprite';

export const metadata: Metadata = { title: 'À propos' };

const VALUES: { icon: IconName; title: string; text: string }[] = [
  { icon: 'shield', title: 'Confiance', text: 'Des vendeurs vérifiés et des paiements sécurisés pour acheter sereinement.' },
  { icon: 'tag', title: 'Prix justes', text: 'Le neuf et l’occasion au meilleur prix, avec des annonces claires et comparables.' },
  { icon: 'truck', title: 'Proximité', text: 'Une livraison partout en Côte d’Ivoire, au plus près de chez vous.' },
];

export default function Page() {
  return (
    <div style={{ paddingBlock: 24 }}>
      <section className="box about">
        <div className="txt">
          <span className="eyebrow"><Icon name="sparkle" /> Notre mission</span>
          <h1>Rendre le commerce simple et accessible à tous</h1>
          <p>Dealora connecte acheteurs et vendeurs en Côte d&apos;Ivoire. Notre mission : faciliter le commerce pour tous, en réunissant produits neufs et d&apos;occasion dans un espace fiable, chaleureux et facile à utiliser.</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link className="btn primary sm" href="/categorie">Explorer le catalogue <Icon name="arrow" /></Link>
            <Link className="btn outline sm" href="/publier">Devenir vendeur</Link>
          </div>
        </div>
        <div className="about-photo" role="img" aria-label="Des personnes qui font leurs achats en ligne" />
      </section>

      <div className="section">
        <div className="sec-head">
          <div>
            <span className="eyebrow"><Icon name="heart" /> Nos valeurs</span>
            <h2>Ce qui nous guide au quotidien</h2>
          </div>
        </div>
        <div className="value-grid">
          {VALUES.map((v) => (
            <article key={v.title} className="box value">
              <span className="ico"><Icon name={v.icon} /></span>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </article>
          ))}
        </div>
      </div>

      <nav className="box alinks" aria-label="En savoir plus sur Dealora">
        <Link href="/categorie"><Icon name="grid" />Parcourir les catégories</Link>
        <Link href="/messages"><Icon name="headset" />Contacter le support</Link>
        <Link href="/publier"><Icon name="plus" />Publier une annonce</Link>
        <Link href="/compte"><Icon name="user" />Mon compte</Link>
      </nav>
    </div>
  );
}
