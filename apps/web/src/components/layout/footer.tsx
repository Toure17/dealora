import Link from 'next/link';
import { Icon } from '../ui';
import { Logo } from './header';

const SHOP: [string, string][] = [
  ['/categorie', 'Toutes les annonces'],
  ['/categorie?cat=electronique', 'Électronique'],
  ['/categorie?cat=mode', 'Mode'],
  ['/categorie?cat=maison-deco', 'Maison & Déco'],
  ['/categorie?cat=telephones', 'Téléphones'],
];

const SELL: [string, string][] = [
  ['/publier', 'Publier une annonce'],
  ['/vendeur', 'Espace vendeur'],
  ['/annonces', 'Gérer mes annonces'],
  ['/compte', 'Mon compte'],
  ['/compte/favoris', 'Mes favoris'],
];

const HELP: [string, string][] = [
  ['/messages', 'Messagerie & support'],
  ['/a-propos', 'À propos de Dealora'],
  ['/panier', 'Mon panier'],
  ['/connexion', 'Se connecter'],
  ['/inscription', 'Créer un compte'],
];

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="fbrand">
          <Link className="brand" href="/" aria-label="Dealora, accueil"><Logo /><span>Dealora</span></Link>
          <p>Achetez et vendez en toute confiance. Des produits neufs et d&apos;occasion, des vendeurs vérifiés et une livraison partout en Côte d&apos;Ivoire.</p>
          <div className="ftrust">
            <span><Icon name="shield" /> Achats sécurisés</span>
            <span><Icon name="truck" /> Livraison nationale</span>
            <span><Icon name="headset" /> Support réactif</span>
          </div>
        </div>

        <nav className="fcol" aria-label="Acheter">
          <h3>Acheter</h3>
          {SHOP.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>

        <nav className="fcol" aria-label="Vendre">
          <h3>Vendre & compte</h3>
          {SELL.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>

        <div className="fcol">
          <h3>Aide</h3>
          {HELP.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          <div className="fcontact" style={{ marginTop: 12 }}>
            <span><Icon name="pin" /> Abidjan, Côte d&apos;Ivoire</span>
            <span><Icon name="message" /> Support 7j/7 par messagerie</span>
          </div>
        </div>

        <div className="fbottom">
          <small>© {new Date().getFullYear()} Dealora. Tous droits réservés.</small>
          <div className="payrow" aria-label="Moyens de paiement acceptés">
            <span>Paiement</span>
            <span className="lg visa">VISA</span>
            <span className="lg mc" aria-label="Mastercard" />
            <span className="lg moov">Moov</span>
            <span className="lg mtn">MTN</span>
            <span className="lg cb">CB</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
