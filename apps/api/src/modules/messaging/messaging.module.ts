import {
  BadRequestException, Body, Controller, ForbiddenException, Get, Injectable, Module, NotFoundException, Param, Post, Query, UseGuards,
} from '@nestjs/common';
import { IsDateString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PrismaService } from '../../database/prisma.module';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../../common/auth';

class StartDto {
  @IsString() userId: string;
}
class SendDto {
  @IsString() @MinLength(1) @MaxLength(2000) body: string;
}
class ThreadQuery {
  @IsOptional() @IsDateString() after?: string;
}

@Injectable()
class MessagesService {
  constructor(private prisma: PrismaService) {}

  async list(me: string) {
    const convs = await this.prisma.conversation.findMany({
      where: { OR: [{ buyerId: me }, { sellerId: me }] },
      orderBy: { updatedAt: 'desc' },
      include: {
        buyer: { select: { id: true, fullName: true } },
        seller: { select: { id: true, fullName: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
    });
    const unread = await this.prisma.message.groupBy({
      by: ['conversationId'],
      where: { conversationId: { in: convs.map((c) => c.id) }, senderId: { not: me }, readAt: null },
      _count: true,
    });
    const un = new Map(unread.map((u) => [u.conversationId, u._count]));
    return convs.map((c) => ({
      id: c.id,
      with: c.buyerId === me ? c.seller : c.buyer,
      last: c.messages[0] ? { body: c.messages[0].body, at: c.messages[0].createdAt, mine: c.messages[0].senderId === me } : null,
      unread: un.get(c.id) ?? 0,
      updatedAt: c.updatedAt,
    }));
  }

  async start(me: string, otherId: string) {
    if (otherId === me) throw new BadRequestException('Vous ne pouvez pas vous écrire à vous-même.');
    if (!(await this.prisma.user.findUnique({ where: { id: otherId }, select: { id: true } }))) throw new NotFoundException('Utilisateur introuvable.');
    const existing = await this.prisma.conversation.findFirst({
      where: { OR: [{ buyerId: me, sellerId: otherId }, { buyerId: otherId, sellerId: me }] },
      select: { id: true },
    });
    if (existing) return existing;
    return this.prisma.conversation.create({ data: { buyerId: me, sellerId: otherId }, select: { id: true } });
  }

  private async member(me: string, id: string) {
    const c = await this.prisma.conversation.findUnique({ where: { id } });
    if (!c) throw new NotFoundException('Conversation introuvable.');
    if (c.buyerId !== me && c.sellerId !== me) throw new ForbiddenException();
    return c;
  }

  async thread(me: string, id: string, after?: string) {
    await this.member(me, id);
    const rows = await this.prisma.message.findMany({
      where: { conversationId: id, ...(after ? { createdAt: { gt: new Date(after) } } : {}) },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    await this.prisma.message.updateMany({ where: { conversationId: id, senderId: { not: me }, readAt: null }, data: { readAt: new Date() } });
    return rows.map((m) => ({ id: m.id, body: m.body, mine: m.senderId === me, createdAt: m.createdAt }));
  }

  async send(me: string, id: string, body: string) {
    await this.member(me, id);
    const text = body.trim();
    if (!text) throw new BadRequestException('Message vide.');
    const [m] = await this.prisma.$transaction([
      this.prisma.message.create({ data: { conversationId: id, senderId: me, body: text } }),
      this.prisma.conversation.update({ where: { id }, data: { updatedAt: new Date() } }),
    ]);
    return { id: m.id, body: m.body, mine: true, createdAt: m.createdAt };
  }
}

@Controller('conversations')
@UseGuards(JwtAuthGuard)
class MessagesController {
  constructor(private s: MessagesService) {}
  @Get() list(@CurrentUser() u: AuthUser) { return this.s.list(u.id); }
  @Post() start(@CurrentUser() u: AuthUser, @Body() dto: StartDto) { return this.s.start(u.id, dto.userId); }
  @Get(':id/messages') thread(@CurrentUser() u: AuthUser, @Param('id') id: string, @Query() q: ThreadQuery) { return this.s.thread(u.id, id, q.after); }
  @Post(':id/messages') send(@CurrentUser() u: AuthUser, @Param('id') id: string, @Body() dto: SendDto) { return this.s.send(u.id, id, dto.body); }
}

@Module({ controllers: [MessagesController], providers: [MessagesService] })
export class MessagingModule {}
