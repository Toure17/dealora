import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  createParamDecorator,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

export interface AuthUser {
  id: string;
  role: 'USER' | 'ADMIN';
}

/** Exige un utilisateur connecté. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

/** Laisse passer les visiteurs, mais renseigne req.user s'il est connecté. */
@Injectable()
export class OptionalJwtGuard extends AuthGuard('jwt') {
  handleRequest<T>(_err: unknown, user: T): T {
    return (user || null) as T;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(ctx: ExecutionContext) {
    const user = ctx.switchToHttp().getRequest().user as AuthUser | undefined;
    if (user?.role !== 'ADMIN') throw new ForbiddenException('Réservé aux administrateurs.');
    return true;
  }
}

export const CurrentUser = createParamDecorator(
  (_d: unknown, ctx: ExecutionContext): AuthUser | null =>
    ctx.switchToHttp().getRequest().user ?? null,
);
