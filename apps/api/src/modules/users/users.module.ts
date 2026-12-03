import { BadRequestException, Body, Controller, HttpCode, Injectable, Module, Patch, Post, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../database/prisma.module';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../../common/auth';
import { publicUser } from '../auth/auth.service';

class UpdateProfileDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(80) fullName?: string;
  @IsOptional() @Matches(/^\+?[0-9 ]{8,18}$/, { message: 'Numéro de téléphone invalide.' }) phone?: string;
  @IsOptional() @IsString() @MaxLength(200) addressLine?: string;
  @IsOptional() @IsString() @MaxLength(80) city?: string;
}

class ChangePasswordDto {
  @IsString() @MaxLength(72) currentPassword: string;
  @IsString() @MinLength(8) @MaxLength(72) newPassword: string;
}

@Injectable()
class UsersService {
  constructor(private prisma: PrismaService) {}

  async update(id: string, dto: UpdateProfileDto) {
    return publicUser(await this.prisma.user.update({ where: { id }, data: dto }));
  }

  async changePassword(id: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id } });
    if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash)))
      throw new BadRequestException('Mot de passe actuel incorrect.');
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(dto.newPassword, 12) } }),
      // Déconnecte toutes les autres sessions.
      this.prisma.refreshToken.deleteMany({ where: { userId: id } }),
    ]);
  }
}

@Controller('users/me')
@UseGuards(JwtAuthGuard)
class UsersController {
  constructor(private users: UsersService) {}

  @Patch()
  async update(@CurrentUser() u: AuthUser, @Body() dto: UpdateProfileDto) {
    return { user: await this.users.update(u.id, dto) };
  }

  @HttpCode(204)
  @Post('password')
  changePassword(@CurrentUser() u: AuthUser, @Body() dto: ChangePasswordDto) {
    return this.users.changePassword(u.id, dto);
  }
}

@Module({ controllers: [UsersController], providers: [UsersService] })
export class UsersModule {}
