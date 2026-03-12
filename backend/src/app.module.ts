import { Module } from '@nestjs/common';
import { CategoriesModule } from './categories/categories.module';
import { PromptsModule } from './prompts/prompts.module';
import { StorageModule } from './storage/storage.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [CategoriesModule, PromptsModule, StorageModule, AuthModule],
})
export class AppModule {}
