import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import * as bcrypt from 'bcrypt';
import { UserEntity } from 'src/storage/storage.types';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { JwtPayload } from './jwt.strategy';
import { PrismaService } from 'src/storage/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly storageService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    username: string,
    password: string,
  ): Promise<{ token: string; user: UserEntity }> {
    const existingUser = await this.storageService.getUserByUsername(username);

    if (existingUser) {
      throw new ConflictException('Username already exists');
    }

    const bcryptImport = bcrypt as {
      hash(data: string, saltOrRounds: number): Promise<string>;
      compare(data: string, encrypted: string): Promise<boolean>;
    };
    const hash = await bcryptImport.hash(password, 10);
    const user = await this.storageService.createUser({
      username,
      passwordHash: hash,
    });

    return this.login(user);
  }

  login(user: UserEntity): { token: string; user: UserEntity } {
    const payload = { sub: user.id, username: user.username };
    const token = this.jwtService.sign(payload);

    return { token, user };
  }

  async loginWithCredentials(
    username: string,
    password: string,
  ): Promise<{ token: string; user: UserEntity }> {
    const user = await this.validateUser(username, password);
    if (!user) {
      throw new UnauthorizedException('Invalid username or password');
    }

    return this.login(user);
  }

  async validateUser(
    username: string,
    password: string,
  ): Promise<UserEntity | null> {
    const user = await this.storageService.getUserByUsername(username);

    if (!user) {
      return null;
    }

    const bcryptImport = bcrypt as {
      hash(data: string, saltOrRounds: number): Promise<string>;
      compare(data: string, encrypted: string): Promise<boolean>;
    };
    const isMatch = await bcryptImport.compare(password, user.passwordHash);
    if (!isMatch) {
      return null;
    }

    return user;
  }

  async getOptionalUserFromRequest(req: Request): Promise<UserEntity | null> {
    const token =
      (req as Request & { cookies?: { token?: string } }).cookies?.token ??
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.slice(7)
        : null);
    if (!token) return null;
    try {
      const payload = this.jwtService.verify<JwtPayload>(token);
      const user = await this.storageService.getUserById(payload.sub);
      return user ?? null;
    } catch {
      return null;
    }
  }
}
