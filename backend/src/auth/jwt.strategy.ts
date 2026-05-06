import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, type StrategyOptions } from 'passport-jwt';
import type { Request } from 'express';
import { UserEntity } from '../storage/storage.types';
import { PrismaService } from 'src/storage/prisma.service';

type JwtFromRequestFunction = (
  req: (Request & { cookies?: { token?: string } }) | undefined,
) => string | null;

export interface JwtPayload {
  sub: number;
  username: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly storageService: PrismaService) {
    const jwtFromRequest: JwtFromRequestFunction = (
      req: (Request & { cookies?: { token?: string } }) | undefined,
    ): string | null => {
      if (!req) return null;
      const cookieToken = req.cookies?.token;
      if (cookieToken) return cookieToken;
      const authHeader = req.headers.authorization;
      return authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    };

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req) => req?.cookies?.token ?? null,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'promptly-secret',
    });
  }

  async validate(payload: JwtPayload): Promise<UserEntity> {
    const user = await this.storageService.getUserById(payload.sub);
    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }
}
