import { PrismaService } from './prisma.service';
import {
  Category,
  Prompt,
  User,
  Vote,
} from 'generated/prisma/client';

describe('PrismaService', () => {
  let service: PrismaService;

  const mockUser = {
    id: 1,
    username: 'alice',
    passwordHash: 'secret-hash',
  } as User;

  const mockPrompt = {
    id: 10,
    title: 'Write test',
    content: 'Test content',
    categoryId: 2,
    userId: 1,
    score: 0,
    createdAt: new Date(),
  } as Prompt;

  const mockCategory = {
    id: 2,
    name: 'General',
  } as Category;

  const mockVote = {
    promptId: 10,
    userId: 1,
    type: 'upvote',
  } as Vote;

  beforeEach(() => {
    service = Object.create(PrismaService.prototype) as PrismaService;

    Object.defineProperty(service, 'user', {
      value: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
      writable: true,
    });

    Object.defineProperty(service, 'prompt', {
      value: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      writable: true,
    });

    Object.defineProperty(service, 'vote', {
      value: {
        findUnique: jest.fn(),
        upsert: jest.fn(),
        deleteMany: jest.fn(),
        groupBy: jest.fn(),
      },
      writable: true,
    });

    Object.defineProperty(service, 'category', {
      value: {
        findUnique: jest.fn(),
      },
      writable: true,
    });

    Object.defineProperty(service, '$transaction', {
      value: jest.fn(),
      writable: true,
    });
  });

  it('should return a user by username', async () => {
    service.user.findUnique = jest.fn().mockResolvedValue(mockUser);

    const result = await service.getUserByUsername('alice');

    expect(service.user.findUnique).toHaveBeenCalledWith({ where: { username: 'alice' } });
    expect(result).toEqual(mockUser);
  });

  it('should create a user', async () => {
    service.user.create = jest.fn().mockResolvedValue(mockUser);

    const result = await service.createUser({
      username: 'alice',
      passwordHash: 'secret-hash',
    });

    expect(service.user.create).toHaveBeenCalledWith({
      data: {
        username: 'alice',
        passwordHash: 'secret-hash',
      },
    });
    expect(result).toEqual(mockUser);
  });

  it('should list prompts with pagination options', async () => {
    service.prompt.findMany = jest.fn().mockResolvedValue([mockPrompt]);

    const result = await service.listPrompts({ skip: 5, take: 10 });

    expect(service.prompt.findMany).toHaveBeenCalledWith({
      skip: 5,
      take: 10,
      include: {
        // do not include votes here for performance; use getVote where needed
      },
      orderBy: { createdAt: 'desc' },
    });
    expect(result).toEqual([mockPrompt]);
  });

  it('should create a prompt with initial score', async () => {
    service.prompt.create = jest.fn().mockResolvedValue(mockPrompt);

    const result = await service.createPrompt({
      title: 'Write test',
      content: 'Test content',
      categoryId: 2,
      userId: 1,
    });

    expect(service.prompt.create).toHaveBeenCalledWith({
      data: {
        title: 'Write test',
        content: 'Test content',
        categoryId: 2,
        userId: 1,
        score: 0,
      },
    });
    expect(result).toEqual(mockPrompt);
  });

  it('should delete prompt and votes in a transaction', async () => {
    const transactionResult = [{ count: 1 }, mockPrompt];
    service.vote.deleteMany = jest.fn().mockResolvedValue({ count: 1 });
    service.prompt.delete = jest.fn().mockResolvedValue(mockPrompt);
    service.$transaction = jest.fn().mockResolvedValue(transactionResult);

    const result = await service.deletePrompt(10);
    expect(service.vote.deleteMany).toHaveBeenCalledWith({ where: { promptId: 10 } });
    expect(service.prompt.delete).toHaveBeenCalledWith({ where: { id: 10 } });
    expect(service.$transaction).toHaveBeenCalled();
    expect(result).toEqual(transactionResult);
  });

  it('should compute score from grouped votes', async () => {
    service.vote.groupBy = jest.fn().mockResolvedValue([
      { type: 'upvote', _count: { _all: 3 } },
      { type: 'downvote', _count: { _all: 1 } },
    ]);

    const result = await service.computeScore(10);

    expect(service.vote.groupBy).toHaveBeenCalledWith({
      by: ['type'],
      where: { promptId: 10 },
      _count: { _all: true },
    });
    expect(result).toBe(2);
  });
});