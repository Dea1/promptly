import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtAuthGuard } from './jwt-auth.guard';
import { PromptAuthGuard } from './prompt-auth.guard';
import { JwtModule } from '@nestjs/jwt/dist/jwt.module';
import { PassportModule } from '@nestjs/passport/dist/passport.module';
import { StorageModule } from 'src/storage/storage.module';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'promptly-secret',
      signOptions: { expiresIn: '7d' },
    }),
    StorageModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, PromptAuthGuard, JwtStrategy],
  exports: [AuthService, JwtAuthGuard, PromptAuthGuard],
})
export class AuthModule {}
