import { Author } from "./author.model";

import { Category } from "./category.model";

export interface Prompt {
    id: number
    title: string;
    description: string;
    content: string;
    createdAt: string;
    updatedAt?: string;
    score: number;
    category: Category;
    author: Author;
    userVote: null | 'upvote' | 'downvote';
}