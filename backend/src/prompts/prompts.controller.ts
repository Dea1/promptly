import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';

import type {
  UserEntity,
} from 'src/storage/storage.types';
import { CreatePromptDto } from './dto/create-prompt.dto';
import { UpdatePromptDto } from './dto/update-prompt.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from 'src/auth/auth.service';
import type { Request as ExpressRequest } from 'express';
import { PromptAuthGuard } from 'src/auth/prompt-auth.guard';
import { CurrentUser } from 'src/auth/current-user.decorator';
import { PrismaService } from 'src/prisma.service';

export interface PromptWithCategoryDto {
  id: number;
  title: string;
  content: string;
  score: number;
  createdAt: string;
  category: { id: number; name: string };
  author: { id: number; username: string };
  userVote: 'upvote' | 'downvote' | null;
}

function buildPromptDto(
  prompt: any,
  category: any,
  author: any,
  userVote: 'upvote' | 'downvote' | null,
): PromptWithCategoryDto {
  return {
    id: prompt.id,
    title: prompt.title,
    content: prompt.content,
    score: prompt.score ?? 0,
    createdAt: prompt.createdAt instanceof Date ? prompt.createdAt.toISOString() : prompt.createdAt,
    category: category ?? { id: prompt.categoryId, name: '' },
    author: author ? { id: author.id, username: author.username } : { id: prompt.userId, username: 'Unknown' },
    userVote,
  };
}
@ApiTags('Prompts')
@Controller('prompts')
export class PromptsController {
  constructor(
    private readonly storageService: PrismaService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all prompts with category info' })
  @ApiResponse({ status: 200, description: 'List of prompts with categories' })
  async findAll(@Req() req: ExpressRequest): Promise<PromptWithCategoryDto[]> {
    const currentUser = await this.authService.getOptionalUserFromRequest(req);
    const currentUserId = currentUser?.id;
    
    const prompts = await this.storageService.listPrompts({ skip: 0, take: 1000 });

      const results = await Promise.all(
      prompts.map(async (p: any) => {
        const [category, author, vote] = await Promise.all([
          this.storageService.getCategoryById(p.categoryId),
          this.storageService.getUserById(p.userId),
          currentUserId ? this.storageService.getVote(p.id, currentUserId) : Promise.resolve(null),
        ]);
        const t = vote?.type ?? null;
        const userVote: 'upvote' | 'downvote' | null =
          t === 'upvote' || t === 'downvote' ? (t as 'upvote' | 'downvote') : null;
        return buildPromptDto(p, category, author, userVote);
      }),
    );

    // sort by score desc
    return results.sort((a, b) => b.score - a.score);
    
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single prompt by ID with category info' })
  @ApiResponse({ status: 200, description: 'Prompt with category' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: ExpressRequest,
  ): Promise<PromptWithCategoryDto> {
    //const db = this.storageService.getDb();
    const prompt = await this.storageService.getPromptById(id);
    if (!prompt) throw new NotFoundException('Prompt not found');
    const currentUser = await this.authService.getOptionalUserFromRequest(req);
    const [category, author, vote] = await Promise.all([
      this.storageService.getCategoryById(prompt.categoryId),
      this.storageService.getUserById(prompt.userId),
      currentUser ? this.storageService.getVote(prompt.id, currentUser.id) : Promise.resolve(null),
    ]);
    const t = vote?.type ?? null;
    const userVote: 'upvote' | 'downvote' | null =
      t === 'upvote' || t === 'downvote' ? (t as 'upvote' | 'downvote') : null;
    return buildPromptDto(prompt, category, author, userVote);
  }

  @UseGuards(PromptAuthGuard)
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new prompt' })
  @ApiResponse({ status: 201, description: 'Prompt created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body() dto: CreatePromptDto,
    @CurrentUser() user: UserEntity,
  ): Promise<PromptWithCategoryDto> {
    //const db = this.storageService.getDb();
    //const id = this.storageService.getNextPromptId(db);

    const prompt = await this.storageService.createPrompt({
      title: dto.title,
      content: dto.content,
      categoryId: dto.categoryId,
      userId: user.id,
    });

    const [category, author] = await Promise.all([
      this.storageService.getCategoryById(prompt.categoryId),
      this.storageService.getUserById(prompt.userId),
    ]);

    return buildPromptDto(prompt, category, author, null);
  }

  @UseGuards(PromptAuthGuard)
  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an existing prompt' })
  @ApiResponse({ status: 200, description: 'Prompt updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not the prompt owner' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePromptDto,
    @CurrentUser() user: UserEntity,
  ): Promise<PromptWithCategoryDto> {
    
    const prompt = await this.storageService.getPromptById(id);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const isSystemUser = user.id === 1;
    if (!isSystemUser && prompt.userId !== user.id) {
      throw new ForbiddenException('You can only edit your own prompts');
    }

    const updated = await this.storageService.updatePrompt(id, {
      title: dto.title,
      content: dto.content,
      categoryId: dto.categoryId,
    });

    const [category, author] = await Promise.all([
      this.storageService.getCategoryById(updated.categoryId),
      this.storageService.getUserById(updated.userId),
    ]);

    return buildPromptDto(updated, category, author, null);
  }

  @UseGuards(PromptAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a prompt' })
  @ApiResponse({ status: 204, description: 'Prompt deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not the prompt owner' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  async delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<void> {
   
    const prompt = await this.storageService.getPromptById(id);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const isSystemUser = user.id === 1;
    if (!isSystemUser && prompt.userId !== user.id) {
      throw new ForbiddenException('You can only delete your own prompts');
    }
    await this.storageService.deletePrompt(id);
  }

  @UseGuards(PromptAuthGuard)
  @Post(':id/upvote')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upvote a prompt' })
  @ApiResponse({ status: 200, description: 'Prompt upvoted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  async upvote(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<PromptWithCategoryDto> {
    return this.applyVote(id, user, 'upvote');
  }

  @UseGuards(PromptAuthGuard)
  @Post(':id/downvote')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Downvote a prompt' })
  @ApiResponse({ status: 200, description: 'Prompt downvoted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  async downvote(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): Promise<PromptWithCategoryDto> {
    return this.applyVote(id, user, 'downvote');
  }

  private async applyVote(
    promptId: number,
    user: UserEntity,
    type: 'upvote' | 'downvote',
  ): Promise<PromptWithCategoryDto> {

    const prompt = await this.storageService.getPromptById(promptId);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const existingVote = await this.storageService.getVote(promptId, user.id);
    const delta = type === 'upvote' ? 1 : -1;

       if (!existingVote) {
      await this.storageService.setVote(promptId, user.id, type);
      await this.storageService.incrementPromptScore(promptId, delta);
    } else if (existingVote.type !== type) {
      await this.storageService.setVote(promptId, user.id, type);
      await this.storageService.incrementPromptScore(promptId, 2 * delta);
    } else {
      await this.storageService.removeVote(promptId, user.id);
      await this.storageService.incrementPromptScore(promptId, -delta);
    }

    const updated = (await this.storageService.getPromptById(promptId))!;
    const [category, author, vote] = await Promise.all([
      this.storageService.getCategoryById(updated.categoryId),
      this.storageService.getUserById(updated.userId),
      this.storageService.getVote(updated.id, user.id),
    ]);
    const t = vote?.type ?? null;
    const userVote: 'upvote' | 'downvote' | null = t === 'upvote' || t === 'downvote' ? (t as 'upvote' | 'downvote') : null;
    
    return buildPromptDto(updated, category, author, userVote);
  }
}
