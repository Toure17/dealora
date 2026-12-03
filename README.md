# Dealora

Marketplace de produits neufs et d'occasion. Deux applications :

- `apps/api` : API **NestJS** + **Prisma** + **PostgreSQL** (comptes, annonces, panier, commandes, messages)
- `apps/web` : site **Next.js 15** (App Router). Le navigateur ne parle qu'à Next : `/api/*` est relayé vers NestJS, donc les cookies de session restent sur un seul domaine, sans CORS.

## Organisation du code

- `apps/web/src/app` regroupe les pages Next.js. Les groupes `(public)`, `(auth)` et `(account)` organisent les routes sans modifier leurs URL.
- `apps/web/src/components` contient les éléments réutilisables (interface, mise en page, produits, panier et formulaires). `src/features` regroupe les interfaces propres à un domaine, comme vendeur et messagerie.
- `apps/web/src/lib`, `src/stores` et `src/styles` rassemblent respectivement les utilitaires/types et appels API, l'état partagé, et les styles globaux.
- `apps/api/src/modules` regroupe le code NestJS par domaine; `src/common` contient les helpers partagés et `src/database` le module Prisma. Le schéma, les migrations et le seed restent dans `apps/api/prisma`.

## Démarrage rapide (Docker)

```bash
export JWT_ACCESS_SECRET=$(openssl rand -hex 32)
export JWT_REFRESH_SECRET=$(openssl rand -hex 32)
docker compose up --build
```

Site sur http://localhost:3000. Les migrations s'appliquent au démarrage de l'API.
Pour créer les catégories (obligatoire) et des données de démonstration :

```bash
docker compose exec api npx prisma db seed
```

Comptes de démonstration (mot de passe `Dealora2026!`) : `marius@gmail.com`, `jean.kouadio@example.com`, `admin@dealora.ci`.
En production, lancez avec `NODE_ENV=production` : le seed ne crée alors que les catégories (ajoutez `SEED_DEMO=true` pour forcer la démo).

## Développement local

Prérequis : Node 22, PostgreSQL 16.

```bash
# API
cd apps/api && cp .env.example .env     # puis éditez les secrets JWT
npm install
npx prisma migrate deploy && npx prisma db seed
npm run start:dev                        # http://localhost:4000

# Site
cd apps/web && cp .env.example .env.local
npm install && npm run dev               # http://localhost:3000
```

## Ce qui est en place

| Domaine | Détail |
|---|---|
| Comptes | Inscription, connexion e-mail + mot de passe (bcrypt, coût 12), cookies `httpOnly`, jeton d'accès 15 min + jeton de renouvellement 30 jours avec rotation, changement de mot de passe (déconnecte les autres appareils) |
| Annonces | Création, modification, suppression, brouillons, jusqu'à 8 photos (JPEG/PNG/WebP vérifiés sur le contenu, 5 Mo max), stockées dans `UPLOAD_DIR` |
| Catalogue | Arbre de catégories, recherche, tri, pagination, favoris, avis (réservés aux acheteurs) |
| Commandes | Panier, commande avec stock décrémenté de façon atomique, annulation qui remet le stock |
| Vendeur | Ventes totales, annonces actives, courbe des ventes sur 7/30/90 jours, liste des ventes |
| Messages | Conversations acheteur/vendeur, rafraîchissement toutes les 5 s |
| Sécurité | Validation stricte des entrées, limitation de débit (login 10/min), `helmet`, contrôle de propriété sur chaque ressource |

## À faire avant la mise en production

1. **Paiement réel** : aucun prestataire n'est branché. Les commandes restent `PENDING` et le bouton « Payer maintenant » les enregistre seulement. Brancher CinetPay (Mobile Money) ou autre dans `apps/api/src/orders`.
2. **HTTPS** : mettez `COOKIE_SECURE=true` derrière HTTPS et changez les secrets JWT.
3. **Photos** : le disque local convient pour démarrer. Pour plusieurs serveurs, passez sur un stockage objet (S3, Cloudinary).
4. **Vérification e-mail, mot de passe oublié, notifications** : non implémentés.
5. **Images** : les cadres d'images du site affichent la photo de l'annonce quand elle existe. Les visuels fixes (bandeau d'accueil, bannière vendeur, page À propos) restent des cadres vides à remplir dans `apps/web/app/page.tsx` et `apps/web/app/a-propos/page.tsx`.
6. **Migration** : `prisma/migrations/20261203000000_init` a été écrite à la main (le téléchargement des moteurs Prisma était bloqué dans l'environnement de création). Après votre premier `npm install` sur une machine connectée, lancez `npx prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --shadow-database-url <url>` : un résultat vide confirme qu'elle correspond au schéma.
