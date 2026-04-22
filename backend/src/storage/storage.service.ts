import { Injectable } from '@nestjs/common';
import { join } from 'path';
import {
  CategoryEntity,
  DbSchema,
  PromptEntity,
  UserEntity,
  VoteEntity,
} from './storage.types';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';

@Injectable()
export class StorageService {
  private readonly dbFilePath: string;

  constructor() {
    const dataDir = process.env.DATA_DIR ?? join(process.cwd(), 'data');
    this.dbFilePath = join(dataDir, 'db.json');
  }

  getDb(): DbSchema {
    this.ensureDataDir();
    if (!existsSync(this.dbFilePath)) {
      const initialData: DbSchema = {
        categories: [],
        prompts: [],
        users: [],
        votes: [],
      };
      this.writeDb(initialData);

      return initialData;
    }

    const raw = readFileSync(this.dbFilePath, 'utf-8');
    return JSON.parse(raw) as DbSchema;
  }

  private writeDb(data: DbSchema): void {
    this.ensureDataDir();
    const json = JSON.stringify(data, null, 2);
    writeFileSync(this.dbFilePath, json, 'utf-8');
  }

  private ensureDataDir(): void {
    const dir = join(this.dbFilePath, '..');
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  }

  saveDb(data: DbSchema): void {
    this.writeDb(data);
  }

  getNextPromptId(db: DbSchema): number {
    if (db.prompts.length === 0) {
      return 1;
    } else {
      return Math.max(...db.prompts.map((p) => p.id)) + 1;
    }
  }

  getNextUserId(db: DbSchema): number {
    if (db.users.length === 0) {
      return 1;
    } else {
      return Math.max(...db.users.map((u) => u.id)) + 1;
    }
  }

  getCategoryById(db: DbSchema, id: number): CategoryEntity | undefined {
    return db.categories.find((category) => category.id === id);
  }

  getPromptById(db: DbSchema, id: number): PromptEntity | undefined {
    return db.prompts.find((prompt) => prompt.id === id);
  }

  getUserById(db: DbSchema, id: number): UserEntity | undefined {
    return db.users.find((user) => user.id === id);
  }

  getUserByUsername(db: DbSchema, username: string): UserEntity | undefined {
    return db.users.find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }

  getVote(
    db: DbSchema,
    promptId: number,
    userId: number,
  ): VoteEntity | undefined {
    return db.votes.find(
      (vote) => vote.promptId === promptId && vote.userId === userId,
    );
  }

  setVote(
    db: DbSchema,
    promptId: number,
    userId: number,
    type: 'upvote' | 'downvote',
  ): void {
    const existingVote = this.getVote(db, promptId, userId);
    if (existingVote) {
      existingVote.type = type;
    } else {
      db.votes.push({ promptId, userId, type });
    }
  }

  removeVote(db: DbSchema, promptId: number, userId: number): void {
    const index = db.votes.findIndex(
      (vote) => vote.promptId === promptId && vote.userId === userId,
    );
    if (index !== -1) {
      db.votes.splice(index, 1);
    }
  }

  deletePrompt(db: DbSchema, promptId: number): void {
    db.prompts = db.prompts.filter((prompt) => prompt.id !== promptId);
    db.votes = db.votes.filter((v) => v.promptId !== promptId);
  }
}
