import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../../database/prisma.module';
import { LoginDto, RegisterDto } from './auth.dto';

const ACCESS_TTL_S = 15 * 60;
const REFRESH_TTL_MS = 30 * 24 * 3600 * 1000;
// Hash factice : on compare toujours, même si l'e-mail n'existe pas (réponse à durée constante).
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5Y5yQ2l0Qb1b3Y8a1m0w5Xw8k0E9V0W';

export const publicUser = (u: {
  id: string; email: string; fullName: string; phone: string | null; role: string;
  addressLine: string | null; city: string | null; country: string; verified: boolean;
}) => ({
  id: u.id, email: u.email, fullName: u.fullName, phone: u.phone, role: u.role,
  addressLine: u.addressLine, city: u.city, country: u.country, verified: u.verified,
});

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  private hashToken = (t: string) => createHash('sha256').update(t).digest('hex');

  private async issue(user: { id: string; role: string }) {
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, role: user.role },
      { secret: process.env.JWT_ACCESS_SECRET, expiresIn: ACCESS_TTL_S },
    );
    const refreshToken = randomBytes(48).toString('hex');
    await this.prisma.refreshToken.create({
      data: {
        tokenHash: this.hashToken(refreshToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      },
    });
    return { accessToken, refreshToken, accessMaxAgeMs: ACCESS_TTL_S * 1000, refreshMaxAgeMs: REFRESH_TTL_MS };
  }

  async register(dto: RegisterDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Un compte existe déjà avec cette adresse e-mail.');
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        fullName: dto.fullName.trim(),
        phone: dto.phone?.trim(),
        passwordHash: await bcrypt.hash(dto.password, 12),
      },
    });
    return { user: publicUser(user), tokens: await this.issue(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    const ok = await bcrypt.compare(dto.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !ok) throw new UnauthorizedException('E-mail ou mot de passe incorrect.');
    return { user: publicUser(user), tokens: await this.issue(user) };
  }

  /** Rotation : l'ancien refresh token est supprimé, un nouveau est émis. */
  async refresh(token?: string) {
    if (!token) throw new UnauthorizedException();
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: this.hashToken(token) },
      include: { user: true },
    });
    if (!row || row.expiresAt < new Date()) throw new UnauthorizedException('Session expirée.');
    await this.prisma.refreshToken.delete({ where: { id: row.id } });
    return { user: publicUser(row.user), tokens: await this.issue(row.user) };
  }

  async logout(token?: string) {
    if (token) await this.prisma.refreshToken.deleteMany({ where: { tokenHash: this.hashToken(token) } });
  }
}
