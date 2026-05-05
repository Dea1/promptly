import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { UserEntity } from 'src/storage/storage.types';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UserEntity | undefined => {
    const request = ctx
      .switchToHttp()
      .getRequest<Request & { user?: UserEntity }>();

    return request.user;
  },
);
