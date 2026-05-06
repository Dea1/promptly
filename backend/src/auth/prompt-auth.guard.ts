import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import type { Request } from 'express';
import { UserEntity } from 'src/storage/storage.types';
import { PrismaService } from 'src/storage/prisma.service';

const SYSTEM_USER_ID = 1;
const SYSTEM_USER_PASSWORD_HASH = 'system';

@Injectable()
export class PromptAuthGuard implements CanActivate {
  constructor(
    private readonly storageService: PrismaService,
    private readonly jwtAuthGuard: JwtAuthGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const authEnabled = process.env.AUTH_ENABLED === 'true';
    if (authEnabled) {
      return this.jwtAuthGuard.canActivate(context) as Promise<boolean>;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: UserEntity }>();

    let user = await this.storageService.getUserById(SYSTEM_USER_ID);
    if (!user) {
      user = {
        id: SYSTEM_USER_ID,
        username: 'system',
        passwordHash: SYSTEM_USER_PASSWORD_HASH,
      };

      await this.storageService.createUser(user);
    }

    request.user = user;
    return true;
  }
}
