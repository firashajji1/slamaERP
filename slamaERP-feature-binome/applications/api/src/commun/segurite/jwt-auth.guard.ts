import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';

import { EST_PUBLIC } from '../decorateurs/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const estPublic = this.reflector.getAllAndOverride<boolean>(EST_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (estPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}
