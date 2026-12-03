import { Controller, Get, Injectable, Module, Query, UseGuards } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { PrismaService } from '../../database/prisma.module';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../../common/auth';
import { cardInclude, toCard } from '../../common/product';

class StatsQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(365) days?: number;
}
class MyProductsQuery {
  @IsOptional() @IsIn(['DRAFT', 'ONLINE', 'SOLD']) status?: 'DRAFT' | 'ONLINE' | 'SOLD';
}

@Injectable()
class SellerService {
  constructor(private prisma: PrismaService) {}

  async stats(userId: string, days = 30) {
    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (days - 1));

    const [totals, active, recent] = await Promise.all([
      this.prisma.$queryRaw<{ total: number; orders: number }[]>`
        SELECT COALESCE(SUM(oi."price" * oi."quantity"), 0)::int AS total,
               COUNT(DISTINCT oi."orderId")::int AS orders
        FROM "OrderItem" oi JOIN "Order" o ON o."id" = oi."orderId"
        WHERE oi."sellerId" = ${userId} AND o."status" <> 'CANCELLED'`,
      this.prisma.product.count({ where: { sellerId: userId, status: 'ONLINE' } }),
      this.prisma.orderItem.findMany({
        where: { sellerId: userId, order: { status: { not: 'CANCELLED' }, createdAt: { gte: since } } },
        select: { price: true, quantity: true, order: { select: { createdAt: true } } },
      }),
    ]);

    const byDay = new Map<string, number>();
    for (const i of recent) {
      const k = i.order.createdAt.toISOString().slice(0, 10);
      byDay.set(k, (byDay.get(k) ?? 0) + i.price * i.quantity);
    }
    const series = Array.from({ length: days }, (_, n) => {
      const d = new Date(since);
      d.setUTCDate(since.getUTCDate() + n);
      const date = d.toISOString().slice(0, 10);
      return { date, amount: byDay.get(date) ?? 0 };
    });
    return { totalSales: totals[0].total, ordersCount: totals[0].orders, activeProducts: active, days, series };
  }

  async products(userId: string, status?: 'DRAFT' | 'ONLINE' | 'SOLD') {
    const rows = await this.prisma.product.findMany({
      where: { sellerId: userId, ...(status ? { status } : {}) },
      orderBy: { createdAt: 'desc' },
      include: cardInclude,
    });
    return rows.map((r) => toCard(r));
  }

  async sales(userId: string) {
    const rows = await this.prisma.orderItem.findMany({
      where: { sellerId: userId, order: { status: { not: 'CANCELLED' } } },
      orderBy: { order: { createdAt: 'desc' } },
      take: 100,
      include: { order: { select: { number: true, status: true, createdAt: true, buyer: { select: { fullName: true } } } } },
    });
    return rows.map((r) => ({
      id: r.id, title: r.title, price: r.price, quantity: r.quantity,
      orderNumber: r.order.number, status: r.order.status, createdAt: r.order.createdAt, buyer: r.order.buyer.fullName,
    }));
  }
}

@Controller('seller')
@UseGuards(JwtAuthGuard)
class SellerController {
  constructor(private s: SellerService) {}
  @Get('stats') stats(@CurrentUser() u: AuthUser, @Query() q: StatsQuery) { return this.s.stats(u.id, q.days); }
  @Get('products') products(@CurrentUser() u: AuthUser, @Query() q: MyProductsQuery) { return this.s.products(u.id, q.status); }
  @Get('sales') sales(@CurrentUser() u: AuthUser) { return this.s.sales(u.id); }
}

@Module({ controllers: [SellerController], providers: [SellerService] })
export class SellersModule {}
