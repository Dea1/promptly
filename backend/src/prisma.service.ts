import { Injectable } from '@nestjs/common';
import type { Prisma } from 'generated/prisma/client';
import {
  Category,
  PrismaClient,
  Prompt,
  User,
  Vote,
} from 'generated/prisma/client';

import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';

dotenv.config();

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL,
    });
    super({ adapter });
  }

  async getUserByUsername(username: string): Promise<User | null> {
    return this.user.findUnique({ where: { username } });
  }

  async getUserById(id: number): Promise<User | null> {
    return this.user.findUnique({ where: { id } });
  }

  async createUser(data: {
    username: string;
    passwordHash: string;
  }): Promise<User> {
    return this.user.create({ data });
  }

  async listPrompts(options?: {
    skip?: number;
    take?: number;
  }): Promise<Prompt[]> {
    return this.prompt.findMany({
      skip: options?.skip,
      take: options?.take,
      include: {
        // do not include votes here for performance; use getVote where needed
        // include category and user if you prefer fewer queries in controller
        // category: true,
        // user: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getPromptById(id: number): Promise<Prompt | null> {
    return this.prompt.findUnique({
      where: { id },
    });
  }

  async createPrompt(data: {
    title: string;
    content: string;
    categoryId: number;
    userId: number;
  }): Promise<Prompt> {
    return this.prompt.create({
      data: {
        title: data.title,
        content: data.content,
        categoryId: data.categoryId,
        userId: data.userId,
        score: 0,
      },
    });
  }

  async updatePrompt(
    id: number,
    data: { title?: string; content?: string; categoryId?: number },
  ): Promise<Prompt> {
    return this.prompt.update({
      where: { id },
      data: {
        title: data.title,
        content: data.content,
        categoryId: data.categoryId,
      },
    });
  }

  async deletePrompt(id: number) {
    return this.$transaction([
      this.vote.deleteMany({ where: { promptId: id } }),
      this.prompt.delete({ where: { id } }),
    ]);
  }

  async getCategoryById(id: number): Promise<Category | null> {
    return this.category.findUnique({ where: { id } });
  }

  // Votes: using compound unique constraint promptId_userId
  async getVote(promptId: number, userId: number): Promise<Vote | null> {
    return this.vote.findUnique({
      where: { promptId_userId: { promptId, userId } },
    });
  }

  async setVote(
    promptId: number,
    userId: number,
    type: 'upvote' | 'downvote',
  ): Promise<Vote> {
    return this.vote.upsert({
      where: { promptId_userId: { promptId, userId } },
      create: { promptId, userId, type },
      update: { type },
    });
  }

  async removeVote(
    promptId: number,
    userId: number,
  ): Promise<{ count: number }> {
    // delete may throw if no record; use deleteMany to avoid
    return this.vote.deleteMany({
      where: { promptId, userId },
    });
  }

  // Atomically increment prompt.score
  async incrementPromptScore(promptId: number, delta: number): Promise<Prompt> {
    return this.prompt.update({
      where: { id: promptId },
      data: {
        score: { increment: delta } as Prisma.IntFieldUpdateOperationsInput,
      },
    });
  }

  // Optional helper: compute score from votes (if you prefer not to store score)
  async computeScore(promptId: number): Promise<number> {
    const groups = await this.vote.groupBy({
      by: ['type'],
      where: { promptId },
      _count: { _all: true },
    });
    let score = 0;
    for (const g of groups as Array<{
      type: string;
      _count: { _all: number };
    }>) {
      score += g.type === 'upvote' ? g._count._all : -g._count._all;
    }
    return score;
  }
}
