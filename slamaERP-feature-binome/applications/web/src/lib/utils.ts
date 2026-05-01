import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: Array<string | undefined | null | false>) {
  return twMerge(clsx(inputs));
}

export function aPermission(permissions: string[], permission: string) {
  return permissions.includes(permission) || permissions.length === 0;
}
