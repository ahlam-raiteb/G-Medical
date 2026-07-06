import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { createHmac, timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser, TokenPayload } from './types/auth.types';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async login({ email, password, role }: LoginDto) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    if (role && user.role !== role) {
      throw new UnauthorizedException('Ce compte ne correspond pas a ce role');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);

    if (!passwordMatches) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const safeUser: AuthUser = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };

    return {
      accessToken: this.createToken(safeUser),
      user: safeUser,
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, status: 'ACTIVE' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    });

    if (!user) throw new UnauthorizedException('Session invalide');
    return user;
  }

  verifyToken(token: string): TokenPayload {
    const parts = token.split('.');

    if (parts.length !== 3) {
      throw new UnauthorizedException('Session invalide');
    }

    const [header, body, signature] = parts;
    const expected = createHmac('sha256', this.getSecret())
      .update(`${header}.${body}`)
      .digest('base64url');
    const receivedBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      receivedBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
      throw new UnauthorizedException('Session invalide');
    }

    try {
      const payload = JSON.parse(
        Buffer.from(body, 'base64url').toString('utf8'),
      ) as TokenPayload;

      if (
        !payload.sub ||
        !payload.email ||
        !Object.values(UserRole).includes(payload.role) ||
        payload.exp <= Math.floor(Date.now() / 1000)
      ) {
        throw new UnauthorizedException('Session expiree');
      }

      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Session invalide');
    }
  }

  private createToken(payload: AuthUser) {
    const issuedAt = Math.floor(Date.now() / 1000);
    const header = this.toBase64Url({ alg: 'HS256', typ: 'JWT' });
    const body = this.toBase64Url({
      sub: payload.id,
      email: payload.email,
      name: `${payload.firstName} ${payload.lastName}`,
      role: payload.role,
      iat: issuedAt,
      exp: issuedAt + 8 * 60 * 60,
    });
    const signature = createHmac('sha256', this.getSecret())
      .update(`${header}.${body}`)
      .digest('base64url');

    return `${header}.${body}.${signature}`;
  }

  private toBase64Url(value: Record<string, unknown>) {
    return Buffer.from(JSON.stringify(value)).toString('base64url');
  }

  private getSecret() {
    const secret = this.config.get<string>('JWT_SECRET');

    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException(
        'JWT_SECRET doit contenir au moins 32 caracteres',
      );
    }

    return secret;
  }
}
