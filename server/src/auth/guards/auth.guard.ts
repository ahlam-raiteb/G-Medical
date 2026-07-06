import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthService } from '../auth.service';
import { TokenPayload } from '../types/auth.types';

export type AuthenticatedRequest = Request & {
  user: TokenPayload;
};

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Authentification requise');
    }

    const payload = this.authService.verifyToken(authorization.slice(7));
    const profile = await this.authService.getProfile(payload.sub);
    request.user = { ...payload, role: profile.role, email: profile.email };
    return true;
  }
}
