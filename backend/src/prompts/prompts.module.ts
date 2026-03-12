import { Module } from '@nestjs/common';
import { PromptsController } from './prompts.controller';
import { StorageModule } from 'src/storage/storage.module';

@Module({
  controllers: [PromptsController],
  imports: [StorageModule],
})
export class PromptsModule {}
