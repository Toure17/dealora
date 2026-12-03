import { Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException, Param, Put, UseGuards } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.module';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../../common/auth';
import { cardInclude, toCard } from '../../common/product';

@Injectable()
class FavoritesService {
  constructor(private prisma: PrismaService) {}

  async list(userId: string) {
    const rows = await this.prisma.favorite.findMany({
      where: { userId, product: { status: { not: 'DRAFT' } } },
      orderBy: { createdAt: 'desc' },
      include: { product: { include: cardInclude } },
    });
    return rows.map((r) => toCard(r.product, true));
  }

  async add(userId: string, productId: string) {
    const p = await this.prisma.product.findFirst({ where: { id: productId, status: { not: 'DRAFT' } }, select: { id: true } });
    if (!p) throw new NotFoundException('Produit introuvable.');
    await this.prisma.favorite.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
    });
  }

  async remove(userId: string, productId: string) {
    await this.prisma.favorite.deleteMany({ where: { userId, productId } });
  }
}

@Controller('favorites')
@UseGuards(JwtAuthGuard)
class FavoritesController {
  constructor(private s: FavoritesService) {}
  @Get() list(@CurrentUser() u: AuthUser) { return this.s.list(u.id); }
  @HttpCode(204) @Put(':productId') add(@CurrentUser() u: AuthUser, @Param('productId') id: string) { return this.s.add(u.id, id); }
  @HttpCode(204) @Delete(':productId') remove(@CurrentUser() u: AuthUser, @Param('productId') id: string) { return this.s.remove(u.id, id); }
}

@Module({ controllers: [FavoritesController], providers: [FavoritesService] })
export class FavoritesModule {}
