import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_CLES = 'permissions';
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_CLES, permissions);
export const PERMISSIONS_UNE_PARMI_CLES = 'permissions_une_parmi';
export const PermissionsUneParmi = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_UNE_PARMI_CLES, permissions);
