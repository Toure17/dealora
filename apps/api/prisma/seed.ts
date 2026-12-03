import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const TREE: { name: string; slug: string; icon: string; children?: [string, string, string][] }[] = [
  { name: 'Électronique', slug: 'electronique', icon: 'laptop', children: [
    ['Téléphones', 'telephones', 'phone'], ['Informatique', 'informatique', 'laptop'],
    ['TV & Audio', 'tv-audio', 'tv'], ['Appareils photo', 'appareils-photo', 'camera'] ] },
  { name: 'Mode', slug: 'mode', icon: 'shirt', children: [
    ['Vêtements', 'vetements', 'shirt'], ['Chaussures', 'chaussures', 'tag'], ['Accessoires', 'accessoires', 'sparkle'] ] },
  { name: 'Maison & Déco', slug: 'maison-deco', icon: 'sofa', children: [
    ['Mobilier', 'mobilier', 'sofa'], ['Électroménager', 'electromenager', 'plug'], ['Décoration', 'decoration', 'sparkle'] ] },
  { name: 'Véhicules', slug: 'vehicules', icon: 'car' },
  { name: 'Immobilier', slug: 'immobilier', icon: 'building' },
  { name: 'Autres', slug: 'autres', icon: 'dots', children: [
    ['Sport & Loisirs', 'sport-loisirs', 'dumbbell'], ['Beauté & Santé', 'beaute-sante', 'heart'], ['Auto & Moto', 'auto-moto', 'car'] ] },
];

async function categories() {
  for (const t of TREE) {
    const parent = await prisma.category.upsert({
      where: { slug: t.slug }, update: { name: t.name, icon: t.icon }, create: { name: t.name, slug: t.slug, icon: t.icon },
    });
    for (const [name, slug, icon] of t.children ?? []) {
      await prisma.category.upsert({
        where: { slug }, update: { name, icon, parentId: parent.id }, create: { name, slug, icon, parentId: parent.id },
      });
    }
  }
}

async function demo() {
  const passwordHash = await bcrypt.hash('Dealora2026!', 12);
  const mk = (email: string, fullName: string, extra: object = {}) =>
    prisma.user.upsert({ where: { email }, update: {}, create: { email, fullName, passwordHash, verified: true, ...extra } });

  const marius = await mk('marius@gmail.com', 'Touré Nagnin Marius', { city: 'Abidjan', addressLine: 'Cocody, Riviera' });
  const jean = await mk('jean.kouadio@example.com', 'Jean Kouadio');
  await mk('awa.kone@example.com', 'Awa Koné');
  await mk('yao.brice@example.com', 'Yao Brice');
  await mk('admin@dealora.ci', 'Administrateur Dealora', { role: 'ADMIN' });

  if ((await prisma.product.count()) > 0) return; // déjà amorcé
  const cat = async (slug: string) => (await prisma.category.findUniqueOrThrow({ where: { slug } })).id;

  const items: [string, string, number, number | null, 'NEW' | 'USED', string, string, string][] = [
    ['Ordinateur portable', 'Portable 15 pouces, 16 Go de RAM, SSD 512 Go.', 250000, null, 'NEW', 'informatique', jean.id, '/images/products/laptop.jpg'],
    ['Smartphone Samsung', 'Samsung Galaxy, 128 Go, débloqué tout opérateur.', 280000, null, 'USED', 'telephones', jean.id, '/images/products/smartphone.jpg'],
    ['TV LED 43"', 'Téléviseur LED Full HD 43 pouces, HDMI et USB.', 195000, null, 'NEW', 'tv-audio', jean.id, '/images/products/television.jpg'],
    ['Casque Bluetooth', 'Casque sans fil à réduction de bruit, 30 h d’autonomie.', 50000, null, 'USED', 'tv-audio', jean.id, '/images/products/headphones.jpg'],
    ['Tablette Android', 'Tablette 10 pouces, 64 Go, Wi-Fi.', 120000, null, 'NEW', 'informatique', jean.id, '/images/products/tablet.jpg'],
    ['Appareil photo reflex', 'Reflex numérique avec objectif 18-55 mm, deux batteries.', 200000, null, 'USED', 'appareils-photo', jean.id, '/images/products/camera.jpg'],
    ['Lampe de chevet design', 'Lampe élégante pour apporter une lumière douce à votre intérieur.', 22000, null, 'NEW', 'decoration', jean.id, '/images/products/lamp.jpg'],
    ['iPhone 14 128 Go', 'iPhone 14, performant et élégant. Écran Super Retina XDR, puce A15 Bionic, appareil photo incroyable.', 350000, 400000, 'NEW', 'telephones', marius.id, '/images/products/iphone.jpg'],
    ['Sac à main élégant', 'Sac à main en cuir synthétique, deux compartiments, bandoulière amovible.', 25000, null, 'USED', 'accessoires', marius.id, '/images/products/handbag.jpg'],
    ['Chaussures Nike', 'Baskets Nike, très bon état, pointure 42.', 30000, null, 'NEW', 'chaussures', marius.id, '/images/products/sneakers.jpg'],
  ];
  const created: Record<string, string> = {};
  for (const [title, description, price, oldPrice, condition, slug, sellerId, image] of items) {
    const p = await prisma.product.create({
      data: {
        title, description, price, oldPrice, condition, categoryId: await cat(slug), sellerId, stock: 5,
        images: { create: { url: image, position: 0 } },
      },
    });
    created[title] = p.id;
  }

  const order = await prisma.order.create({
    data: {
      number: 'DL-2026-1024', buyerId: marius.id, status: 'IN_PROGRESS', paymentMethod: 'MOBILE_MONEY',
      subtotal: 400000, shipping: 2000, total: 402000,
      shipName: marius.fullName, shipAddress: 'Cocody, Riviera', shipCity: 'Abidjan',
      items: { create: [
        { productId: created['Casque Bluetooth'], sellerId: jean.id, title: 'Casque Bluetooth', price: 50000, quantity: 1 },
        { productId: created['Ordinateur portable'], sellerId: jean.id, title: 'Ordinateur portable', price: 250000, quantity: 1 },
        { productId: created['Tablette Android'], sellerId: jean.id, title: 'Tablette Android', price: 100000, quantity: 1 },
      ] },
    },
  });
  void order;

  const conv = await prisma.conversation.create({ data: { buyerId: jean.id, sellerId: marius.id } });
  await prisma.message.createMany({ data: [
    { conversationId: conv.id, senderId: jean.id, body: 'Bonjour, est-ce que ce produit est encore disponible ?', createdAt: new Date(Date.now() - 600_000) },
    { conversationId: conv.id, senderId: marius.id, body: 'Oui, il est toujours disponible.', createdAt: new Date(Date.now() - 300_000) },
  ] });
}

async function main() {
  await categories();
  const prod = process.env.NODE_ENV === 'production' && process.env.SEED_DEMO !== 'true';
  if (!prod) await demo();
  console.log(prod ? 'Catégories créées.' : 'Catégories et données de démonstration créées.');
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
