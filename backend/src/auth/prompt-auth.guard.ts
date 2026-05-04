import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { StorageService } from 'src/storage/storage.service';
import { UserEntity } from 'src/storage/storage.types';
import { Prisma } from 'generated/prisma/browser';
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
    //const db = this.storageService.getDb();
    let user = await this.storageService.getUserById(SYSTEM_USER_ID);
    if (!user) {
      user = {
        id: SYSTEM_USER_ID,
        username: 'system',
        passwordHash: SYSTEM_USER_PASSWORD_HASH,
      };
      this.storageService.createUser(user);
      //db.users.push(user);
      //this.storageService.saveDb(db);
    }

    request.user = user as UserEntity;
    return true;
  }
}
