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
import { PrismaService } from 'src/storage/prisma.service';
import type { Category, Prompt, User } from 'generated/prisma/browser';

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
  prompt: Prompt,
  category: Category,
  author: User,
  userVote: 'upvote' | 'downvote' | null,
): PromptWithCategoryDto {
  return {
    id: prompt.id,
    title: prompt.title,
    content: prompt.content,
    score: prompt.score ?? 0,
    createdAt:
      prompt.createdAt instanceof Date
        ? prompt.createdAt.toISOString()
        : prompt.createdAt,
    category: category ?? { id: prompt.categoryId, name: '' },
    author: author
      ? { id: author.id, username: author.username }
      : { id: prompt.userId, username: 'unknown' },
    userVote,
  };
}
@ApiTags('Prompts')
@Controller('prompts')
export class PromptsController {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all prompts with category info' })
  @ApiResponse({ status: 200, description: 'List of prompts with categories' })
  async findAll(@Req() req: ExpressRequest): Promise<PromptWithCategoryDto[]> {
    const currentUser = await this.authService.getOptionalUserFromRequest(req);
    const currentUserId = currentUser?.id;

    const prompts = await this.prismaService.listPrompts({
      skip: 0,
      take: 1000,
    });

    const results = await Promise.all(
      prompts.map(async (p: Prompt) => {
        const vote = currentUserId
          ? await this.prismaService.getVote(p.id, currentUserId)
          : null;
        const t = vote?.type ?? null;
        const userVote: 'upvote' | 'downvote' | null =
          t === 'upvote' || t === 'downvote' ? t : null;

        return this.toPromptDto(p, userVote);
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
    const prompt = await this.prismaService.getPromptById(id);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const currentUser = await this.authService.getOptionalUserFromRequest(req);
    const vote = currentUser
      ? await this.prismaService.getVote(prompt.id, currentUser.id)
      : null;
    const t = vote?.type ?? null;
    const userVote: 'upvote' | 'downvote' | null =
      t === 'upvote' || t === 'downvote' ? t : null;

    return this.toPromptDto(prompt, userVote);
  }

  @UseGuards(PromptAuthGuard)
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new prompt' })
  @ApiResponse({ status: 201, description: 'Prompt created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @Body() dto: CreatePromptDto,
    @CurrentUser() user: User,
  ): Promise<PromptWithCategoryDto> {
    const prompt = await this.prismaService.createPrompt({
      title: dto.title,
      content: dto.content,
      categoryId: dto.categoryId,
      userId: user.id,
    });

    return this.toPromptDto(prompt, null);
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
    @CurrentUser() user: Partial<User>,
  ): Promise<PromptWithCategoryDto> {
    const prompt = await this.prismaService.getPromptById(id);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const isSystemUser = user.id === 1;
    if (!isSystemUser && prompt.userId !== user.id) {
      throw new ForbiddenException('You can only edit your own prompts');
    }

    const updated = await this.prismaService.updatePrompt(id, {
      title: dto.title,
      content: dto.content,
      categoryId: dto.categoryId,
    });

    return this.toPromptDto(updated, null);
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
    @CurrentUser() user: Partial<User>,
  ): Promise<void> {
    const prompt = await this.prismaService.getPromptById(id);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const isSystemUser = user.id === 1;
    if (!isSystemUser && prompt.userId !== user.id) {
      throw new ForbiddenException('You can only delete your own prompts');
    }

    await this.prismaService.deletePrompt(id);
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
    @CurrentUser() user: User,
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
    @CurrentUser() user: User,
  ): Promise<PromptWithCategoryDto> {
    return this.applyVote(id, user, 'downvote');
  }

  private async applyVote(
    promptId: number,
    user: User,
    type: 'upvote' | 'downvote',
  ): Promise<PromptWithCategoryDto> {
    const prompt = await this.prismaService.getPromptById(promptId);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const existingVote = await this.prismaService.getVote(promptId, user.id);
    const delta = type === 'upvote' ? 1 : -1;

    if (!existingVote) {
      await this.prismaService.setVote(promptId, user.id, type);
      await this.prismaService.incrementPromptScore(promptId, delta);
    } else if (existingVote.type !== type) {
      await this.prismaService.setVote(promptId, user.id, type);
      await this.prismaService.incrementPromptScore(promptId, 2 * delta);
    } else {
      await this.prismaService.removeVote(promptId, user.id);
      await this.prismaService.incrementPromptScore(promptId, -delta);
    }

    const updated = (await this.prismaService.getPromptById(promptId))!;
    const vote = await this.prismaService.getVote(updated.id, user.id);
    const t = vote?.type ?? null;
    const userVote: 'upvote' | 'downvote' | null =
      t === 'upvote' || t === 'downvote' ? t : null;

    return this.toPromptDto(updated, userVote);
  }

  private async getPromptRelations(prompt: Prompt) {
    const [category, author] = await Promise.all([
      this.prismaService.getCategoryById(prompt.categoryId),
      this.prismaService.getUserById(prompt.userId),
    ]);

    if (!category) throw new NotFoundException('Category not found');
    if (!author) throw new NotFoundException('Author not found');

    return { category, author };
  }

  private async toPromptDto(
    prompt: Prompt,
    userVote: 'upvote' | 'downvote' | null,
  ): Promise<PromptWithCategoryDto> {
    const { category, author } = await this.getPromptRelations(prompt);
    return buildPromptDto(prompt, category, author, userVote);
  }
}
