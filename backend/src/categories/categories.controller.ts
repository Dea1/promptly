import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { StorageService } from '../storage/storage.service';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly storageService: StorageService) {}

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  @ApiResponse({ status: 200, description: 'List of categories' })
  findAll() {
    const db = this.storageService.getDb();
    return db.categories;
  }
}
