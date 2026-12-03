import Link from 'next/link';
import { Icon } from '@/components/ui';
import { Tilt } from '@/components/ui/tilt';
import { ProductShowcase } from '@/components/products/product-showcase';
import { ProductCard } from '@/components/products/product-card';
import type { IconName } from '@/components/ui/sprite';
import { apiGet } from '@/lib/server';
import { conditionLabel, fmt } from '@/lib/format';
import type { Card, CategoryNode, Paged } from '@/lib/types';

const FALLBACK: { name: string; slug: string; icon: IconName; count: number }[] = [
  { name: 'Électronique', slug: 'electronique', icon: 'laptop', count: 0 },
  { name: 'Mode', slug: 'mode', icon: 'shirt', count: 0 },
  { name: 'Maison & Déco', slug: 'maison-deco', icon: 'sofa', count: 0 },
  { name: 'Véhicules', slug: 'vehicules', icon: 'car', count: 0 },
  { name: 'Immobilier', slug: 'immobilier', icon: 'building', count: 0 },
  { name: 'Autres', slug: 'autres', icon: 'dots', count: 0 },
];

const ICON_COLORS: Record<string, string> = {
  electronique: '#6D45E8', mode: '#E8710A', 'maison-deco': '#2F6FEB',
  vehicules: '#E14444', immobilier: '#D99100', autres: '#DB6A0B',
};

const CAT_IMAGES: Record<string, string> = {
  electronique: '/images/products/laptop.jpg',
  mode: '/images/products/sneakers.jpg',
  'maison-deco': '/images/products/lamp.jpg',
};

const FAQ: [string, string][] = [
  ['Comment acheter un produit sur Dealora ?', 'Parcourez les annonces, ouvrez la fiche qui vous intéresse, ajoutez le produit au panier puis finalisez votre commande. Le paiement et le suivi sont gérés par Dealora.'],
  ['Comment publier une annonce ?', 'Créez votre compte, cliquez sur « Publier une annonce » et ajoutez photos, description et prix. Votre annonce est en ligne en quelques minutes.'],
  ['Quels moyens de paiement sont acceptés ?', 'Carte bancaire et mobile money (Moov, MTN) selon disponibilité. Les options exactes vous sont présentées au moment du paiement.'],
  ['Comment se passe la livraison ?', 'La livraison est assurée partout en Côte d’Ivoire. Les frais et délais sont indiqués avant la validation de votre commande.'],
  ['Puis-je vendre des produits d’occasion ?', 'Oui. Les produits neufs comme d’occasion sont acceptés tant que l’annonce décrit fidèlement l’état et la disponibilité du produit.'],
];

export default async function Home() {
  const [tree, featured, recent, cheap, used] = await Promise.all([
    apiGet<CategoryNode[]>('/categories'),
    apiGet<Paged<Card>>('/products?limit=8&sort=pert'),
    apiGet<Paged<Card>>('/products?limit=8&sort=recent'),
    apiGet<Paged<Card>>('/products?limit=8&sort=price_asc'),
    apiGet<Paged<Card>>('/products?limit=10&condition=USED&sort=recent'),
  ]);

  const cats = (tree?.length ? tree : FALLBACK).map((c) => ({
    name: c.name,
    slug: c.slug,
    icon: (c.icon ?? 'tag') as IconName,
    count: c.count ?? 0,
    color: ICON_COLORS[c.slug] ?? '#6D45E8',
  }));
  const total = tree?.reduce((s, c) => s + c.count, 0) ?? 0;
  const featuredItems = featured?.items ?? [];
  const recentItems = recent?.items ?? [];
  const usedItems = used?.items ?? [];
  const deal = featuredItems.find((p) => p.oldPrice && p.oldPrice > p.price) ?? featuredItems[0];
  const dealOff = deal?.oldPrice && deal.oldPrice > deal.price ? Math.round((1 - deal.price / deal.oldPrice) * 100) : 0;
  const feature =
    recentItems.find((p) => p.image && p.id !== deal?.id && p.oldPrice && p.oldPrice > p.price) ??
    recentItems.find((p) => p.image && p.id !== deal?.id) ??
    featuredItems.find((p) => p.image && p.id !== deal?.id);
  const featureOff = feature?.oldPrice && feature.oldPrice > feature.price ? Math.round((1 - feature.price / feature.oldPrice) * 100) : 0;

  return (
    <div style={{ paddingBlock: 24 }}>
      <section className="hero2" aria-labelledby="hero-title">
        <div className="hero2-copy">
          <span className="eyebrow"><Icon name="sparkle" /> La marketplace de Côte d&apos;Ivoire</span>
          <h1 id="hero-title">Le neuf et l&apos;occasion,<br /><em>sans compromis.</em></h1>
          <p>Des annonces vérifiées, des prix justes et une livraison partout en Côte d&apos;Ivoire. Achetez malin, vendez en confiance.</p>
          <div className="hero-actions">
            <Link className="btn accent" href="/categorie">Explorer les annonces <Icon name="arrow" /></Link>
            <Link className="btn hero-ghost" href="/publier"><Icon name="plus" /> Vendre un produit</Link>
          </div>
          <div className="hero-proof">
            <span><b>{total}</b> annonces en ligne</span>
            <i className="sep" aria-hidden="true" />
            <span><b>{cats.length}</b> catégories</span>
            <i className="sep" aria-hidden="true" />
            <span><Icon name="shield" /> Achats sécurisés</span>
          </div>
        </div>
        <Tilt className="hero2-art">
          <div className="ha-card ha-main" style={{ backgroundImage: "url('/images/products/laptop.jpg')" }} aria-hidden="true" />
          <div className="ha-card ha-a" style={{ backgroundImage: "url('/images/products/headphones.jpg')" }} aria-hidden="true" />
          <div className="ha-card ha-b" style={{ backgroundImage: "url('/images/products/sneakers.jpg')" }} aria-hidden="true" />
          {deal && (
            <Link className="ha-deal" href={`/produit/${deal.id}`} aria-label={`Bon plan : ${deal.title}`}>
              <span className="ha-deal-thumb" style={deal.image ? { backgroundImage: `url("${deal.image}")` } : undefined} />
              <span className="ha-deal-txt">
                <small>Bon plan</small>
                <b>{deal.title}</b>
                <span>
                  <strong>{fmt(deal.price)}</strong>
                  {!!deal.oldPrice && deal.oldPrice > deal.price && <s>{fmt(deal.oldPrice)}</s>}
                </span>
              </span>
              {!!dealOff && <em className="ha-deal-off">-{dealOff}%</em>}
            </Link>
          )}
          <span className="ha-chip" aria-hidden="true"><Icon name="shield" /> Paiement sécurisé</span>
          <span className="ha-chip2" aria-hidden="true"><Icon name="truck" /> Livraison nationale</span>
        </Tilt>
      </section>

      <section className="section" aria-labelledby="cats-title" data-reveal>
        <div className="sec-head">
          <div>
            <span className="eyebrow"><Icon name="grid" /> Explorer par catégorie</span>
            <h2 id="cats-title">Tout ce qu&apos;il vous faut, au même endroit</h2>
          </div>
          <Link className="linkbtn" href="/categorie">Toutes les annonces <Icon name="arrow" /></Link>
        </div>
        <div className="bento">
          {cats.slice(0, 6).map((c, i) => {
            const img = CAT_IMAGES[c.slug];
            return (
              <Link
                key={c.slug}
                className={`bc b${i + 1}${img ? ' has-img' : ''}`}
                href={`/categorie?cat=${c.slug}`}
                style={{ ['--fgc' as string]: c.color, ...(img ? { backgroundImage: `url("${img}")` } : {}) }}
              >
                <span className="bc-ico"><Icon name={c.icon} /></span>
                <span className="bc-txt">
                  <b>{c.name}</b>
                  <small>{c.count > 0 ? `${c.count} annonce${c.count > 1 ? 's' : ''}` : 'Découvrir'}</small>
                </span>
                <span className="bc-arrow" aria-hidden="true"><Icon name="arrow" /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="section" data-reveal>
        <ProductShowcase
          featured={featuredItems}
          recent={recentItems}
          cheap={cheap?.items ?? []}
        />
      </div>

      {feature && (
        <section className="section feature" aria-labelledby="feature-title" data-reveal>
          <div className="feat-media" style={{ backgroundImage: `url("${feature.image}")` }} aria-hidden="true">
            <span className="feat-tag">À la une</span>
            {!!featureOff && <span className="feat-off">-{featureOff}%</span>}
          </div>
          <div className="feat-body">
            <span className="eyebrow"><Icon name="sparkle" /> Sélection de la rédaction</span>
            <h2 id="feature-title">{feature.title}</h2>
            <p>{feature.category?.name} · {conditionLabel(feature.condition)} · Livraison disponible</p>
            <div className="feat-price">
              <b>{fmt(feature.price)}</b>
              {!!feature.oldPrice && feature.oldPrice > feature.price && <s>{fmt(feature.oldPrice)}</s>}
            </div>
            <div className="feat-actions">
              <Link className="btn primary" href={`/produit/${feature.id}`}>Voir l&apos;annonce <Icon name="arrow" /></Link>
              <Link className="btn outline" href={`/categorie?cat=${feature.category?.slug ?? ''}`}>Plus dans {feature.category?.name}</Link>
            </div>
            <ul className="feat-points">
              <li><Icon name="shield" /> Vendeur vérifié</li>
              <li><Icon name="truck" /> Livraison nationale</li>
              <li><Icon name="check" /> Paiement sécurisé</li>
            </ul>
          </div>
        </section>
      )}

      {usedItems.length > 0 && (
        <section className="section" aria-labelledby="used-title" data-reveal>
          <div className="sec-head">
            <div>
              <span className="eyebrow"><Icon name="tag" /> Occasions vérifiées</span>
              <h2 id="used-title">Les bonnes affaires d&apos;occasion</h2>
            </div>
            <Link className="linkbtn" href="/categorie?condition=USED">Tout l&apos;occasion <Icon name="arrow" /></Link>
          </div>
          <div className="rail">{usedItems.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      <section className="section how" aria-labelledby="how-title" data-reveal>
        <div className="sec-head">
          <div>
            <span className="eyebrow"><Icon name="bolt" /> Simple et rapide</span>
            <h2 id="how-title">Trois étapes, et c&apos;est réglé</h2>
          </div>
        </div>
        <ol className="howsteps">
          <li>
            <span className="hsn" aria-hidden="true">01</span>
            <span className="hsic"><Icon name="search" /></span>
            <h3>Explorez et comparez</h3>
            <p>Filtrez par catégorie, état et budget pour trouver l&apos;annonce qui vous correspond vraiment.</p>
          </li>
          <li>
            <span className="hsn" aria-hidden="true">02</span>
            <span className="hsic"><Icon name="cart" /></span>
            <h3>Commandez en confiance</h3>
            <p>Paiement sécurisé, vendeurs vérifiés et suivi de commande à chaque étape.</p>
          </li>
          <li>
            <span className="hsn" aria-hidden="true">03</span>
            <span className="hsic"><Icon name="truck" /></span>
            <h3>Recevez, ou vendez</h3>
            <p>Livraison partout en Côte d&apos;Ivoire, ou publication de votre annonce en quelques minutes.</p>
          </li>
        </ol>
      </section>

      <div className="section sell" data-reveal>
        <div className="txt">
          <span className="eyebrow">Devenir vendeur</span>
          <h2>Vendez facilement vos produits !</h2>
          <p>Publiez votre annonce en quelques minutes et touchez des milliers d&apos;acheteurs partout en Côte d&apos;Ivoire.</p>
          <div className="sell-badges">
            <span><Icon name="check" /> Publication en 2 min</span>
            <span><Icon name="pin" /> Visibilité nationale</span>
          </div>
          <Link className="btn dark sm" href="/publier">Publier une annonce <Icon name="arrow" /></Link>
        </div>
        <div className="sell-photo-wrap">
          <div className="seller-photo" aria-hidden="true" />
          <div className="sell-float">
            <Icon name="clock" />
            <span><b>Annonce en 2 min</b><small>Simple et guidée</small></span>
          </div>
        </div>
      </div>

      <div className="section box why" data-reveal>
        <div>
          <span className="eyebrow">Pourquoi Dealora</span>
          <h2>La marketplace tout-en-un pour les produits neufs et d&apos;occasion</h2>
          <ul className="feats">
            <li><Icon name="shield" />Achats sécurisés et vendeurs vérifiés</li>
            <li><Icon name="truck" />Livraison partout en Côte d&apos;Ivoire</li>
            <li><Icon name="tag" />Des prix justes, neufs comme d&apos;occasion</li>
            <li><Icon name="headset" />Support réactif, 7 jours sur 7</li>
          </ul>
        </div>
        <div className="promise">
          <Icon name="sparkle" />
          Une expérience d&apos;achat simple, rapide et fiable&nbsp;!
          <small>Parcourez, comparez, achetez&nbsp;: tout est pensé pour vous simplifier la vie.</small>
        </div>
      </div>

      <section className="section faq" aria-labelledby="faq-title" data-reveal>
        <div className="sec-head">
          <div>
            <span className="eyebrow"><Icon name="help" /> Questions fréquentes</span>
            <h2 id="faq-title">Tout savoir avant d&apos;acheter</h2>
          </div>
          <Link className="linkbtn" href="/messages">Contacter le support <Icon name="arrow" /></Link>
        </div>
        <div className="faq-list">
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}<Icon name="plus" /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="section statband" data-reveal>
        <div className="statband-in">
          <div>
            <span className="eyebrow">Dealora en chiffres</span>
            <h2>{total} annonces, {cats.length} catégories, une seule adresse.</h2>
            <p>Achetez et vendez en toute confiance, partout en Côte d&apos;Ivoire.</p>
            <Link className="btn hero-ghost sm" href="/a-propos">Notre mission <Icon name="arrow" /></Link>
          </div>
          <div className="statband-grid">
            <div><b>{total}</b><small>annonces en ligne</small></div>
            <div><b>{cats.length}</b><small>catégories</small></div>
            <div><b>7j/7</b><small>support par messagerie</small></div>
          </div>
        </div>
      </div>
    </div>
  );
}
