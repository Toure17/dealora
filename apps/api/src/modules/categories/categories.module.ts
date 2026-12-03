import { Controller, Get, Injectable, Module } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.module';

@Injectable()
class CategoriesService {
  constructor(private prisma: PrismaService) {}

  /** Arbre à deux niveaux, avec le nombre d'annonces en ligne par catégorie. */
  async tree() {
    const [cats, counts] = await Promise.all([
      this.prisma.category.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.product.groupBy({ by: ['categoryId'], where: { status: 'ONLINE' }, _count: true }),
    ]);
    const own = new Map(counts.map((c) => [c.categoryId, c._count]));
    const kids = (id: string) => cats.filter((c) => c.parentId === id);
    const total = (id: string): number => (own.get(id) ?? 0) + kids(id).reduce((s, k) => s + total(k.id), 0);
    const node = (c: (typeof cats)[number]) => ({
      id: c.id, name: c.name, slug: c.slug, icon: c.icon, count: total(c.id),
      children: kids(c.id).map((k) => ({ id: k.id, name: k.name, slug: k.slug, icon: k.icon, count: total(k.id) })),
    });
    return cats.filter((c) => !c.parentId).map(node);
  }
}

@Controller('categories')
class CategoriesController {
  constructor(private s: CategoriesService) {}
  @Get() list() { return this.s.tree(); }
}

@Module({ controllers: [CategoriesController], providers: [CategoriesService] })
export class CategoriesModule {}
