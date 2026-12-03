import { Prisma } from '@prisma/client';

export const cardInclude = {
  images: { orderBy: { position: 'asc' }, take: 1 },
  category: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.ProductInclude;

type CardRow = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

/** Forme légère d'un produit pour les listes (accueil, catégorie, favoris, annonces). */
export const toCard = (p: CardRow, isFavorite?: boolean) => ({
  id: p.id,
  title: p.title,
  price: p.price,
  oldPrice: p.oldPrice,
  condition: p.condition,
  status: p.status,
  stock: p.stock,
  image: p.images[0]?.url ?? null,
  category: p.category,
  createdAt: p.createdAt,
  ...(isFavorite === undefined ? {} : { isFavorite }),
});

export const SHIPPING_FEE = 2000; // FCFA, frais de livraison forfaitaires
