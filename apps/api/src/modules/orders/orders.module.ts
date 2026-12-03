import {
  BadRequestException, Body, Controller, ForbiddenException, Get, HttpCode, Injectable, Module, NotFoundException,
  Param, Patch, Post, UseGuards,
} from '@nestjs/common';
import { IsEnum, IsString, MaxLength, MinLength } from 'class-validator';
import { OrderStatus, PaymentMethod, Prisma } from '@prisma/client';
import { randomInt } from 'crypto';
import { PrismaService } from '../../database/prisma.module';
import { AdminGuard, AuthUser, CurrentUser, JwtAuthGuard } from '../../common/auth';
import { SHIPPING_FEE } from '../../common/product';

class CheckoutDto {
  @IsString() @MinLength(2) @MaxLength(80) shipName: string;
  @IsString() @MinLength(3) @MaxLength(200) shipAddress: string;
  @IsString() @MinLength(2) @MaxLength(80) shipCity: string;
  @IsEnum(PaymentMethod) paymentMethod: PaymentMethod;
}

class StatusDto {
  @IsEnum(OrderStatus) status: OrderStatus;
}

const orderInclude = { items: { select: { id: true, productId: true, title: true, price: true, quantity: true } } } satisfies Prisma.OrderInclude;

@Injectable()
class OrdersService {
  constructor(private prisma: PrismaService) {}

  private number() {
    return `DL-${new Date().getFullYear()}-${String(randomInt(0, 1_000_000)).padStart(6, '0')}`;
  }

  /**
   * Transforme le panier en commande. Le stock est décrémenté de façon atomique
   * (updateMany conditionnel) : deux acheteurs ne peuvent pas réserver la dernière pièce.
   * Aucun paiement réel n'est encore branché : la commande reste « PENDING ».
   */
  async checkout(user: AuthUser, dto: CheckoutDto) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        return await this.prisma.$transaction(async (tx) => {
          const cart = await tx.cartItem.findMany({ where: { userId: user.id }, include: { product: true } });
          if (!cart.length) throw new BadRequestException('Votre panier est vide.');
          let subtotal = 0;
          for (const c of cart) {
            const p = c.product;
            if (p.status !== 'ONLINE' || p.sellerId === user.id)
              throw new BadRequestException(`« ${p.title} » n’est plus disponible.`);
            const r = await tx.product.updateMany({
              where: { id: p.id, status: 'ONLINE', stock: { gte: c.quantity } },
              data: { stock: { decrement: c.quantity } },
            });
            if (r.count === 0) throw new BadRequestException(`Stock insuffisant pour « ${p.title} ».`);
            await tx.product.updateMany({ where: { id: p.id, stock: 0 }, data: { status: 'SOLD' } });
            subtotal += p.price * c.quantity;
          }
          const order = await tx.order.create({
            data: {
              number: this.number(),
              buyerId: user.id,
              paymentMethod: dto.paymentMethod,
              shipName: dto.shipName, shipAddress: dto.shipAddress, shipCity: dto.shipCity,
              subtotal, shipping: SHIPPING_FEE, total: subtotal + SHIPPING_FEE,
              items: {
                create: cart.map((c) => ({
                  productId: c.productId, sellerId: c.product.sellerId,
                  title: c.product.title, price: c.product.price, quantity: c.quantity,
                })),
              },
            },
            include: orderInclude,
          });
          await tx.cartItem.deleteMany({ where: { userId: user.id } });
          return order;
        });
      } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') continue; // numéro déjà pris
        throw e;
      }
    }
    throw new BadRequestException('Impossible de créer la commande, réessayez.');
  }

  list(userId: string) {
    return this.prisma.order.findMany({ where: { buyerId: userId }, orderBy: { createdAt: 'desc' }, include: orderInclude });
  }

  async get(user: AuthUser, id: string) {
    const o = await this.prisma.order.findUnique({ where: { id }, include: orderInclude });
    if (!o) throw new NotFoundException('Commande introuvable.');
    if (o.buyerId !== user.id && user.role !== 'ADMIN') throw new ForbiddenException();
    return o;
  }

  async cancel(user: AuthUser, id: string) {
    await this.prisma.$transaction(async (tx) => {
      const o = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!o) throw new NotFoundException('Commande introuvable.');
      if (o.buyerId !== user.id) throw new ForbiddenException();
      if (o.status !== 'PENDING') throw new BadRequestException('Cette commande ne peut plus être annulée.');
      for (const i of o.items) {
        if (!i.productId) continue;
        await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
        await tx.product.updateMany({ where: { id: i.productId, status: 'SOLD', stock: { gt: 0 } }, data: { status: 'ONLINE' } });
      }
      await tx.order.update({ where: { id }, data: { status: 'CANCELLED' } });
    });
  }

  setStatus(id: string, status: OrderStatus) {
    return this.prisma.order.update({ where: { id }, data: { status }, include: orderInclude });
  }
}

@Controller('orders')
@UseGuards(JwtAuthGuard)
class OrdersController {
  constructor(private s: OrdersService) {}
  @Post() checkout(@CurrentUser() u: AuthUser, @Body() dto: CheckoutDto) { return this.s.checkout(u, dto); }
  @Get() list(@CurrentUser() u: AuthUser) { return this.s.list(u.id); }
  @Get(':id') get(@CurrentUser() u: AuthUser, @Param('id') id: string) { return this.s.get(u, id); }
  @HttpCode(204) @Post(':id/cancel') cancel(@CurrentUser() u: AuthUser, @Param('id') id: string) { return this.s.cancel(u, id); }
  @UseGuards(AdminGuard) @Patch(':id/status') status(@Param('id') id: string, @Body() dto: StatusDto) { return this.s.setStatus(id, dto.status); }
}

@Module({ controllers: [OrdersController], providers: [OrdersService] })
export class OrdersModule {}
