import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { SPRITE } from '@/components/ui/sprite';
import { AppProvider } from '@/stores/app-provider';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { ScrollReveal } from '@/components/ui/scroll-reveal';
import { apiGet, getUser } from '@/lib/server';
import type { Cart, CategoryNode } from '@/lib/types';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  applicationName: 'Dealora',
  title: { default: 'Dealora — Achetez • Vendez • Recommencez', template: '%s · Dealora' },
  description: 'La marketplace tout-en-un pour les produits neufs et d’occasion en Côte d’Ivoire. Annonces vérifiées, prix justes et livraison nationale.',
  keywords: ['marketplace', 'Côte d’Ivoire', 'Abidjan', 'achat', 'vente', 'occasion', 'neuf', 'annonces', 'Dealora'],
  openGraph: {
    type: 'website',
    locale: 'fr_CI',
    siteName: 'Dealora',
    title: 'Dealora — Achetez • Vendez • Recommencez',
    description: 'Des annonces vérifiées, des prix justes et une livraison partout en Côte d’Ivoire.',
    images: [{ url: '/images/hero-shopping.jpg', width: 1456, height: 720, alt: 'Dealora, marketplace en Côte d’Ivoire' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Dealora — Achetez • Vendez • Recommencez',
    description: 'La marketplace des produits neufs et d’occasion en Côte d’Ivoire.',
    images: ['/images/hero-shopping.jpg'],
  },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#26194F' };

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [user, tree] = await Promise.all([getUser(), apiGet<CategoryNode[]>('/categories')]);
  const cart = user ? await apiGet<Cart>('/cart') : null;
  const categories = (tree ?? []).map((c) => ({ name: c.name, slug: c.slug }));

  return (
    <html lang="fr">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('dealora-theme');if(t==='light'||t==='dark'){d.dataset.theme=t;}}catch(e){}})();`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" />
      </head>
      <body>
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" dangerouslySetInnerHTML={{ __html: `<defs>${SPRITE}</defs>` }} />
        <AppProvider loggedIn={!!user} cartCount={cart?.count ?? 0}>
          <Header categories={categories} />
          <ScrollReveal />
          <main className="wrap">{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
