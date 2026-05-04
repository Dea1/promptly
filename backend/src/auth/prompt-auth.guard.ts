import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserEntity } from 'src/storage/storage.types';
import { PrismaService } from 'src/prisma.service';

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

    const request = context.switchToHttp().getRequest();

    let user = await this.storageService.getUserById(SYSTEM_USER_ID);
    if (!user) {
      user = {
        id: SYSTEM_USER_ID,
        username: 'system',
        passwordHash: SYSTEM_USER_PASSWORD_HASH,
      };

      this.storageService.createUser(user);
    }

    request.user = user as UserEntity;
    return true;
  }
}
