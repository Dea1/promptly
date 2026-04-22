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
import { StorageService } from 'src/storage/storage.service';
import type {
  DbSchema,
  PromptEntity,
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
  prompt: PromptEntity,
  db: DbSchema,
  storageService: StorageService,
  currentUserId: number | undefined,
): PromptWithCategoryDto {
  const category = storageService.getCategoryById(db, prompt.categoryId);
  const author = storageService.getUserById(db, prompt.userId);
  const vote = currentUserId
    ? storageService.getVote(db, prompt.id, currentUserId)
    : undefined;
  const userVote: 'upvote' | 'downvote' | null = vote?.type ?? null;
  return {
    id: prompt.id,
    title: prompt.title,
    content: prompt.content,
    score: prompt.score,
    createdAt: prompt.createdAt,
    category: category ?? { id: prompt.categoryId, name: '' },
    author: author
      ? { id: author.id, username: author.username }
      : { id: prompt.userId, username: 'Unknown' },
    userVote,
  };
}

@ApiTags('Prompts')
@Controller('prompts')
export class PromptsController {
  constructor(
    private readonly storageService: StorageService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all prompts with category info' })
  @ApiResponse({ status: 200, description: 'List of prompts with categories' })
  findAll(@Req() req: ExpressRequest): PromptWithCategoryDto[] {
    const db = this.storageService.getDb();
    const currentUser = this.authService.getOptionalUserFromRequest(req);
    const currentUserId = currentUser?.id;
    const sorted = [...db.prompts].sort((a, b) => b.score - a.score);

    return sorted.map((prompt) =>
      buildPromptDto(prompt, db, this.storageService, currentUserId),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single prompt by ID with category info' })
  @ApiResponse({ status: 200, description: 'Prompt with category' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: ExpressRequest,
  ): PromptWithCategoryDto {
    const db = this.storageService.getDb();
    const prompt = this.storageService.getPromptById(db, id);
    if (!prompt) throw new NotFoundException('Prompt not found');
    const currentUser = this.authService.getOptionalUserFromRequest(req);

    return buildPromptDto(prompt, db, this.storageService, currentUser?.id);
  }

  @UseGuards(PromptAuthGuard)
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new prompt' })
  @ApiResponse({ status: 201, description: 'Prompt created successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  create(
    @Body() dto: CreatePromptDto,
    @CurrentUser() user: UserEntity,
  ): PromptWithCategoryDto {
    const db = this.storageService.getDb();
    const id = this.storageService.getNextPromptId(db);
    const prompt: PromptEntity = {
      id,
      title: dto.title,
      content: dto.content,
      categoryId: dto.categoryId,
      userId: user.id,
      score: 0,
      createdAt: new Date().toISOString(),
    };
    db.prompts.push(prompt);
    this.storageService.saveDb(db);
    const category = this.storageService.getCategoryById(db, prompt.categoryId);

    return buildPromptDto(prompt, db, this.storageService, user.id);
  }

  @UseGuards(PromptAuthGuard)
  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update an existing prompt' })
  @ApiResponse({ status: 200, description: 'Prompt updated successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - not the prompt owner' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePromptDto,
    @CurrentUser() user: UserEntity,
  ): PromptWithCategoryDto {
    const db = this.storageService.getDb();

    const prompt = this.storageService.getPromptById(db, id);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const isSystemUser = user.id === 1;
    if (!isSystemUser && prompt.userId !== user.id) {
      throw new ForbiddenException('You can only edit your own prompts');
    }

    prompt.title = dto.title;
    prompt.content = dto.content;
    prompt.categoryId = dto.categoryId;
    this.storageService.saveDb(db);

    return buildPromptDto(prompt, db, this.storageService, user.id);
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
  delete(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): void {
    const db = this.storageService.getDb();
    const prompt = this.storageService.getPromptById(db, id);
    if (!prompt) throw new NotFoundException('Prompt not found');
    
    const isSystemUser = user.id === 1;
    if (!isSystemUser && prompt.userId !== user.id) {
      throw new ForbiddenException('You can only delete your own prompts');
    }
    this.storageService.deletePrompt(db, id);
    this.storageService.saveDb(db);
  }

  @UseGuards(PromptAuthGuard)
  @Post(':id/upvote')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Upvote a prompt' })
  @ApiResponse({ status: 200, description: 'Prompt upvoted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  upvote(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): PromptWithCategoryDto {
    return this.applyVote(id, user, 'upvote');
  }

  @UseGuards(PromptAuthGuard)
  @Post(':id/downvote')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Downvote a prompt' })
  @ApiResponse({ status: 200, description: 'Prompt downvoted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Prompt not found' })
  downvote(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: UserEntity,
  ): PromptWithCategoryDto {
    return this.applyVote(id, user, 'downvote');
  }

  private applyVote(
    promptId: number,
    user: UserEntity,
    type: 'upvote' | 'downvote',
  ): PromptWithCategoryDto {
    const db = this.storageService.getDb();

    const prompt = this.storageService.getPromptById(db, promptId);
    if (!prompt) throw new NotFoundException('Prompt not found');

    const existingVote = this.storageService.getVote(db, promptId, user.id);
    const delta = type === 'upvote' ? 1 : -1;
    if (!existingVote) {
      prompt.score += delta;
      this.storageService.setVote(db, promptId, user.id, type);
    } else if (existingVote.type !== type) {
      prompt.score += 2 * delta; // Reverse previous vote and apply new one
      this.storageService.setVote(db, promptId, user.id, type);
    } else {
      // User is trying to apply the same vote again, so we remove it
      prompt.score -= delta;
      this.storageService.removeVote(db, promptId, user.id);
    }

    this.storageService.saveDb(db);

    return buildPromptDto(prompt, db, this.storageService, user.id);
  }
}
