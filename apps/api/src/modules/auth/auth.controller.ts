import { Body, Controller, Get, HttpCode, NotFoundException, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response, CookieOptions } from 'express';
import { AuthService, publicUser } from './auth.service';
import { LoginDto, RegisterDto } from './auth.dto';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../../common/auth';
import { PrismaService } from '../../database/prisma.module';

type Tokens = Awaited<ReturnType<AuthService['login']>>['tokens'];

const base = (): CookieOptions => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.COOKIE_SECURE === 'true',
  path: '/',
});

function setCookies(res: Response, t: Tokens) {
  res.cookie('access_token', t.accessToken, { ...base(), maxAge: t.accessMaxAgeMs });
  res.cookie('refresh_token', t.refreshToken, { ...base(), maxAge: t.refreshMaxAgeMs });
}

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService, private prisma: PrismaService) {}

  @Throttle({ default: { limit: 8, ttl: 60_000 } })
  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const { user, tokens } = await this.auth.register(dto);
    setCookies(res, tokens);
    return { user };
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(200)
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { user, tokens } = await this.auth.login(dto);
    setCookies(res, tokens);
    return { user };
  }

  @HttpCode(200)
  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    try {
      const { user, tokens } = await this.auth.refresh(req.cookies?.refresh_token);
      setCookies(res, tokens);
      return { user };
    } catch (e) {
      res.clearCookie('access_token', base());
      res.clearCookie('refresh_token', base());
      throw e;
    }
  }

  @HttpCode(204)
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req.cookies?.refresh_token);
    res.clearCookie('access_token', base());
    res.clearCookie('refresh_token', base());
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@CurrentUser() u: AuthUser) {
    const user = await this.prisma.user.findUnique({ where: { id: u.id } });
    if (!user) throw new NotFoundException();
    return { user: publicUser(user) };
  }
}
