import { Module } from '@nestjs/common';
import { CategoriesController } from './categories.controller';
import { StorageModule } from '../storage/storage.module';

@Module({
  controllers: [CategoriesController],
  imports: [StorageModule],
})
export class CategoriesModule {}
