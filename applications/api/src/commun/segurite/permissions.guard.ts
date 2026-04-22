import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { EST_PUBLIC } from '../decorateurs/public.decorator';
import { PERMISSIONS_CLES } from '../decorateurs/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const estPublic = this.reflector.getAllAndOverride<boolean>(EST_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (estPublic) {
      return true;
    }

    const permissionsAttendees =
      this.reflector.getAllAndOverride<string[]>(PERMISSIONS_CLES, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (permissionsAttendees.length === 0) {
      return true;
    }

    const requete = context.switchToHttp().getRequest();
    const permissionsUtilisateur: string[] = requete.user?.permissions ?? [];
    return permissionsAttendees.every((permission) => permissionsUtilisateur.includes(permission));
  }
}
