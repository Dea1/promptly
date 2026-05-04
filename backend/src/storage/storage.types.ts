export interface CategoryEntity {
  id: number;
  name: string;
}

export interface PromptEntity {
  id: number;
  title: string;
  content: string;
  categoryId: number;
  userId: number;
  score: number;
  createdAt: string | Date;
}

export interface DbSchema {
  categories: CategoryEntity[];
  prompts: PromptEntity[];
  users: UserEntity[];
  votes: VoteEntity[];
}

export interface UserEntity {
  id: number;
  username: string;
  passwordHash: string;
}

export interface VoteEntity {
  userId: number;
  promptId: number;
  type: 'upvote' | 'downvote';
}
