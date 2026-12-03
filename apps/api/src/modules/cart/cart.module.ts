import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Injectable, Module, NotFoundException, Param, Post, Put, UseGuards } from '@nestjs/common';
import { IsInt, IsString, Max, Min } from 'class-validator';
import { PrismaService } from '../../database/prisma.module';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../../common/auth';
import { SHIPPING_FEE } from '../../common/product';

class CartItemDto {
  @IsString() productId: string;
  @IsInt() @Min(1) @Max(99) quantity: number;
}

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async get(userId: string) {
    const rows = await this.prisma.cartItem.findMany({
      where: { userId },
      orderBy: { id: 'asc' },
      include: { product: { include: { images: { orderBy: { position: 'asc' }, take: 1 } } } },
    });
    const items = rows.map((r) => ({
      productId: r.productId,
      title: r.product.title,
      price: r.product.price,
      image: r.product.images[0]?.url ?? null,
      quantity: r.quantity,
      stock: r.product.stock,
      available: r.product.status === 'ONLINE' && r.product.stock > 0,
    }));
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = items.length ? SHIPPING_FEE : 0;
    return { items, subtotal, shipping, total: subtotal + shipping, count: items.reduce((s, i) => s + i.quantity, 0) };
  }

  private async checkProduct(userId: string, productId: string, qty: number) {
    const p = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!p || p.status !== 'ONLINE') throw new NotFoundException('Ce produit n’est plus disponible.');
    if (p.sellerId === userId) throw new BadRequestException('Vous ne pouvez pas acheter votre propre annonce.');
    if (qty > p.stock) throw new BadRequestException(`Stock insuffisant (${p.stock} disponible${p.stock > 1 ? 's' : ''}).`);
  }

  /** Ajoute `quantity` au panier (cumul avec l'existant). */
  async add(userId: string, dto: CartItemDto) {
    const cur = await this.prisma.cartItem.findUnique({ where: { userId_productId: { userId, productId: dto.productId } } });
    const qty = (cur?.quantity ?? 0) + dto.quantity;
    await this.checkProduct(userId, dto.productId, qty);
    await this.prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId: dto.productId } },
      create: { userId, productId: dto.productId, quantity: dto.quantity },
      update: { quantity: qty },
    });
    return this.get(userId);
  }

  /** Fixe la quantité exacte. */
  async set(userId: string, dto: CartItemDto) {
    await this.checkProduct(userId, dto.productId, dto.quantity);
    await this.prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId: dto.productId } },
      create: { userId, productId: dto.productId, quantity: dto.quantity },
      update: { quantity: dto.quantity },
    });
    return this.get(userId);
  }

  async remove(userId: string, productId: string) {
    await this.prisma.cartItem.deleteMany({ where: { userId, productId } });
    return this.get(userId);
  }
}

@Controller('cart')
@UseGuards(JwtAuthGuard)
class CartController {
  constructor(private s: CartService) {}
  @Get() get(@CurrentUser() u: AuthUser) { return this.s.get(u.id); }
  @Post('items') add(@CurrentUser() u: AuthUser, @Body() dto: CartItemDto) { return this.s.add(u.id, dto); }
  @Put('items') set(@CurrentUser() u: AuthUser, @Body() dto: CartItemDto) { return this.s.set(u.id, dto); }
  @Delete('items/:productId') remove(@CurrentUser() u: AuthUser, @Param('productId') id: string) { return this.s.remove(u.id, id); }
}

@Module({ controllers: [CartController], providers: [CartService], exports: [CartService] })
export class CartModule {}
