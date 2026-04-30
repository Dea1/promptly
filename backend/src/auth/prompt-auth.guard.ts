import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtAuthGuard } from './jwt-auth.guard';
import { StorageService } from 'src/storage/storage.service';
import { UserEntity } from 'src/storage/storage.types';

const SYSTEM_USER_ID = 1;
const SYSTEM_USER_PASSWORD_HASH = 'system';

@Injectable()
export class PromptAuthGuard implements CanActivate {
  constructor(
    private readonly storageService: StorageService,
    private readonly jwtAuthGuard: JwtAuthGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const authEnabled = process.env.AUTH_ENABLED === 'true';
    if (authEnabled) {
      return this.jwtAuthGuard.canActivate(context) as Promise<boolean>;
    }

    const request = context.switchToHttp().getRequest();
    const db = this.storageService.getDb();
    let user = this.storageService.getUserById(db, SYSTEM_USER_ID);
    if (!user) {
      user = {
        id: SYSTEM_USER_ID,
        username: 'system',
        passwordHash: SYSTEM_USER_PASSWORD_HASH,
      };
      db.users.push(user);
      this.storageService.saveDb(db);
    }

    request.user = user as UserEntity;
    return true;
  }
}
