import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { EST_PUBLIC } from '../decorateurs/public.decorator';
import {
  PERMISSIONS_CLES,
  PERMISSIONS_UNE_PARMI_CLES,
} from '../decorateurs/permissions.decorator';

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
    const permissionsUneParmi =
      this.reflector.getAllAndOverride<string[]>(PERMISSIONS_UNE_PARMI_CLES, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];

    if (permissionsAttendees.length === 0 && permissionsUneParmi.length === 0) {
      return true;
    }

    const requete = context.switchToHttp().getRequest();
    const roleGlobalCodes: string[] = requete.user?.roleGlobalCodes ?? [];
    const rolesGlobaux: string[] = requete.user?.rolesGlobaux ?? [];

    if (roleGlobalCodes.includes('SUPER_ADMIN') || rolesGlobaux.includes('super_admin')) {
      return true;
    }

    const permissionsUtilisateur: string[] = requete.user?.permissions ?? [];
    const aToutesLesPermissions = permissionsAttendees.every((permission) => permissionsUtilisateur.includes(permission));
    const aUnePermissionParmi =
      permissionsUneParmi.length === 0
        ? true
        : permissionsUneParmi.some((permission) => permissionsUtilisateur.includes(permission));

    return aToutesLesPermissions && aUnePermissionParmi;
  }
}
