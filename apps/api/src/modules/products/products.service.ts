import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';
import { promises as fs } from 'fs';
import { basename, join, resolve } from 'path';
import { PrismaService } from '../../database/prisma.module';
import { AuthUser } from '../../common/auth';
import { cardInclude, toCard } from '../../common/product';
import { CreateProductDto, ListProductsDto, ReviewDto, UpdateProductDto } from './products.dto';

const MAX_IMAGES = 8;
const uploadDir = () => resolve(process.env.UPLOAD_DIR ?? './uploads');

/** Détecte le vrai type à partir des premiers octets (on ne fait pas confiance à l'en-tête du client). */
function sniff(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 12 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  private async categoryIds(slug: string) {
    const cat = await this.prisma.category.findUnique({ where: { slug }, include: { children: { select: { id: true } } } });
    return cat ? [cat.id, ...cat.children.map((c) => c.id)] : [];
  }

  async list(q: ListProductsDto, user: AuthUser | null) {
    const where: Prisma.ProductWhereInput = { status: 'ONLINE' };
    if (q.query) where.OR = [{ title: { contains: q.query, mode: 'insensitive' } }, { description: { contains: q.query, mode: 'insensitive' } }];
    if (q.category) where.categoryId = { in: await this.categoryIds(q.category) };
    if (q.condition) where.condition = q.condition;
    if (q.min !== undefined || q.max !== undefined) where.price = { gte: q.min, lte: q.max };

    const orderBy: Prisma.ProductOrderByWithRelationInput[] =
      q.sort === 'price_asc' ? [{ price: 'asc' }]
      : q.sort === 'price_desc' ? [{ price: 'desc' }]
      : q.sort === 'recent' ? [{ createdAt: 'desc' }]
      : [{ views: 'desc' }, { createdAt: 'desc' }];

    const limit = q.limit ?? 12;
    const page = q.page ?? 1;
    const [total, rows] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit, include: cardInclude }),
    ]);
    const favs = user
      ? new Set((await this.prisma.favorite.findMany({ where: { userId: user.id, productId: { in: rows.map((r) => r.id) } }, select: { productId: true } })).map((f) => f.productId))
      : null;
    return {
      items: rows.map((r) => toCard(r, favs ? favs.has(r.id) : false)),
      total, page, pages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async detail(id: string, user: AuthUser | null) {
    const p = await this.prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { position: 'asc' } },
        category: { select: { id: true, name: true, slug: true, parent: { select: { name: true, slug: true } } } },
        seller: { select: { id: true, fullName: true, verified: true, createdAt: true } },
      },
    });
    const mine = !!user && (user.id === p?.sellerId || user.role === 'ADMIN');
    if (!p || (p.status === 'DRAFT' && !mine)) throw new NotFoundException('Produit introuvable.');
    if (!mine) this.prisma.product.update({ where: { id }, data: { views: { increment: 1 } } }).catch(() => undefined);
    const [agg, fav] = await Promise.all([
      this.prisma.review.aggregate({ where: { productId: id }, _avg: { rating: true }, _count: true }),
      user ? this.prisma.favorite.findUnique({ where: { userId_productId: { userId: user.id, productId: id } } }) : null,
    ]);
    return { ...p, rating: agg._avg.rating ? Math.round(agg._avg.rating * 10) / 10 : null, reviewCount: agg._count, isFavorite: !!fav };
  }

  async create(user: AuthUser, dto: CreateProductDto) {
    if (!(await this.prisma.category.findUnique({ where: { id: dto.categoryId } }))) throw new BadRequestException('Catégorie inconnue.');
    if (dto.oldPrice !== undefined && dto.oldPrice <= dto.price) throw new BadRequestException('L’ancien prix doit être supérieur au prix actuel.');
    return this.prisma.product.create({
      data: { ...dto, sellerId: user.id, status: dto.status ?? 'ONLINE' },
      select: { id: true },
    });
  }

  private async owned(user: AuthUser, id: string) {
    const p = await this.prisma.product.findUnique({ where: { id }, include: { images: true } });
    if (!p) throw new NotFoundException('Produit introuvable.');
    if (p.sellerId !== user.id && user.role !== 'ADMIN') throw new ForbiddenException();
    return p;
  }

  async update(user: AuthUser, id: string, dto: UpdateProductDto) {
    const cur = await this.owned(user, id);
    if (dto.categoryId && !(await this.prisma.category.findUnique({ where: { id: dto.categoryId } }))) throw new BadRequestException('Catégorie inconnue.');
    const price = dto.price ?? cur.price;
    const oldPrice = dto.oldPrice ?? cur.oldPrice;
    if (oldPrice !== null && oldPrice <= price) throw new BadRequestException('L’ancien prix doit être supérieur au prix actuel.');
    await this.prisma.product.update({ where: { id }, data: dto });
    return { id };
  }

  async remove(user: AuthUser, id: string) {
    const p = await this.owned(user, id);
    await this.prisma.product.delete({ where: { id } });
    await Promise.all(p.images.map((i) => this.unlink(i.url)));
  }

  private async unlink(url: string) {
    await fs.unlink(join(uploadDir(), basename(url))).catch(() => undefined);
  }

  async addImages(user: AuthUser, id: string, files: Express.Multer.File[]) {
    const p = await this.owned(user, id);
    if (!files?.length) throw new BadRequestException('Aucune image reçue.');
    if (p.images.length + files.length > MAX_IMAGES) throw new BadRequestException(`Maximum ${MAX_IMAGES} photos par annonce.`);
    const typed = files.map((f) => ({ f, ext: sniff(f.buffer) }));
    if (typed.some((t) => !t.ext)) throw new BadRequestException('Formats acceptés : JPEG, PNG ou WebP.');
    await fs.mkdir(uploadDir(), { recursive: true });
    const start = p.images.reduce((m, i) => Math.max(m, i.position + 1), 0);
    const saved: { url: string; position: number }[] = [];
    for (const [i, t] of typed.entries()) {
      const name = `${randomUUID()}.${t.ext}`;
      await fs.writeFile(join(uploadDir(), name), t.f.buffer);
      saved.push({ url: `/uploads/${name}`, position: start + i });
    }
    await this.prisma.productImage.createMany({ data: saved.map((s) => ({ ...s, productId: id })) });
    return { images: saved };
  }

  async removeImage(user: AuthUser, id: string, imageId: string) {
    const p = await this.owned(user, id);
    const img = p.images.find((i) => i.id === imageId);
    if (!img) throw new NotFoundException('Image introuvable.');
    await this.prisma.productImage.delete({ where: { id: imageId } });
    await this.unlink(img.url);
  }

  async reviews(id: string) {
    const rows = await this.prisma.review.findMany({
      where: { productId: id }, orderBy: { createdAt: 'desc' }, take: 50,
      include: { author: { select: { fullName: true } } },
    });
    return rows.map((r) => ({ id: r.id, rating: r.rating, comment: r.comment, author: r.author.fullName, createdAt: r.createdAt }));
  }

  async review(user: AuthUser, id: string, dto: ReviewDto) {
    const p = await this.prisma.product.findUnique({ where: { id }, select: { sellerId: true } });
    if (!p) throw new NotFoundException('Produit introuvable.');
    if (p.sellerId === user.id) throw new BadRequestException('Vous ne pouvez pas noter votre propre annonce.');
    const bought = await this.prisma.orderItem.findFirst({ where: { productId: id, order: { buyerId: user.id, status: { not: 'CANCELLED' } } } });
    if (!bought) throw new ForbiddenException('Seuls les acheteurs de ce produit peuvent laisser un avis.');
    await this.prisma.review.upsert({
      where: { productId_authorId: { productId: id, authorId: user.id } },
      create: { productId: id, authorId: user.id, rating: dto.rating, comment: dto.comment },
      update: { rating: dto.rating, comment: dto.comment },
    });
  }
}
