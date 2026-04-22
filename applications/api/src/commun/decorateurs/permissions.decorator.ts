import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_CLES = 'permissions';
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_CLES, permissions);
