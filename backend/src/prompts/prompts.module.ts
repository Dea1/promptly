import { Module } from '@nestjs/common';
import { PromptsController } from './prompts.controller';
import { AuthModule } from 'src/auth/auth.module';
import { StorageModule } from 'src/storage/storage.module';

@Module({
  controllers: [PromptsController],
  imports: [AuthModule, StorageModule],
})
export class PromptsModule {}
