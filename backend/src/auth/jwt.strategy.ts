import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { StorageService } from '../storage/storage.service';
import { UserEntity } from '../storage/storage.types';
import { Prisma } from 'generated/prisma/browser';
import { PrismaService } from 'src/prisma.service';

export interface JwtPayload {
  sub: number;
  username: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly storageService: PrismaService) {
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
   // const db = this.storageService.getDb();
    const user = await this.storageService.getUserById(payload.sub);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }
}
