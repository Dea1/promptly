import { createParamDecorator } from '@nestjs/common';
import { UserEntity } from '../storage/storage.types';

export const CurrentUser = createParamDecorator((data, req): UserEntity => {
  const request = req.switchToHttp().getRequest();
  return request.user;
});
