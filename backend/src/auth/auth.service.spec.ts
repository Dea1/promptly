import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PrismaService } from 'src/storage/prisma.service';
import type { Request } from 'express';
import type { UserEntity } from '../storage/storage.types';

jest.mock('bcrypt', () => ({
  hash: jest.fn(async () => 'hashed-password'),
  compare: jest.fn(async (password: string, hash: string) => password === 'valid-password' && hash === 'hashed-password'),
}));

jest.mock('src/storage/prisma.service', () => ({
  PrismaService: jest.fn(),
}));


describe('AuthService', () => {
  let service: AuthService;
  let prismaService: Partial<Record<keyof PrismaService, jest.Mock>>;
  let jwtService: { sign: jest.Mock; verify: jest.Mock };

  const mockUser: UserEntity = {
    id: 1,
    username: 'hana',
    passwordHash: 'hashed-password',
  };

  beforeEach(async () => {
    prismaService = {
      getUserByUsername: jest.fn(),
      createUser: jest.fn(),
      getUserById: jest.fn(),
    } as Partial<Record<keyof PrismaService, jest.Mock>>;

    jwtService = {
      sign: jest.fn().mockReturnValue('token-123'),
      verify: jest.fn().mockReturnValue({ sub: mockUser.id, username: mockUser.username }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prismaService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should register a new user and return a token', async () => {
    prismaService.getUserByUsername!.mockResolvedValue(null);
    prismaService.createUser!.mockResolvedValue(mockUser);

    const result = await service.register('hana', 'secret');

    expect(prismaService.getUserByUsername).toHaveBeenCalledWith('hana');
    expect(prismaService.createUser).toHaveBeenCalledWith({
      username: 'hana',
      passwordHash: 'hashed-password',
    });
    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: mockUser.id,
      username: mockUser.username,
    });
    expect(result).toEqual({ token: 'token-123', user: mockUser });
  });

  it('should throw ConflictException if username already exists', async () => {
    prismaService.getUserByUsername!.mockResolvedValue(mockUser);

    await expect(service.register('hana', 'secret')).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('should login when credentials are valid', async () => {
    prismaService.getUserByUsername!.mockResolvedValue(mockUser);

    const result = await service.loginWithCredentials('hana', 'valid-password');

    expect(prismaService.getUserByUsername).toHaveBeenCalledWith('hana');
    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: mockUser.id,
      username: mockUser.username,
    });
    expect(result).toEqual({ token: 'token-123', user: mockUser });
  });

  it('should throw UnauthorizedException for invalid credentials', async () => {
    prismaService.getUserByUsername!.mockResolvedValue(mockUser);

    await expect(
      service.loginWithCredentials('hana', 'wrong-password'),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('should return current user from request cookie token', async () => {
    prismaService.getUserById!.mockResolvedValue(mockUser);

    const request = {
      cookies: { token: 'token-123' },
      headers: {},
    } as unknown as Request;

    const result = await service.getOptionalUserFromRequest(request);

    expect(jwtService.verify).toHaveBeenCalledWith('token-123');
    expect(prismaService.getUserById).toHaveBeenCalledWith(mockUser.id);
    expect(result).toEqual(mockUser);
  });

  it('should return null when no token exists on the request', async () => {
    const request = {
      cookies: {},
      headers: {},
    } as unknown as Request;

    const result = await service.getOptionalUserFromRequest(request);

    expect(result).toBeNull();
  });
});
