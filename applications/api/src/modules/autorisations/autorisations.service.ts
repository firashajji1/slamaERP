import { Injectable } from '@nestjs/common';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';

@Injectable()
export class AutorisationsService {
  constructor(private readonly prisma: PrismaService) {}

  permissions(query: PaginationDto) {
    return this.prisma.permission.findMany({
      where: query.recherche
        ? { code: { contains: query.recherche, mode: 'insensitive' as const } }
        : undefined,
      orderBy: { code: 'asc' },
    });
  }

  rolesGlobaux() {
    return this.prisma.roleGlobal.findMany({
      include: {
        permissions: { include: { permission: true } },
        affectations: { include: { utilisateur: true } },
      },
      orderBy: { nom: 'asc' },
    });
  }

  rolesModules() {
    return this.prisma.roleModule.findMany({
      include: {
        moduleMetier: true,
        permissions: { include: { permission: true } },
        affectations: { include: { utilisateur: true } },
      },
      orderBy: { nom: 'asc' },
    });
  }

  affectationsModules() {
    return this.prisma.affectationModule.findMany({
      include: {
        utilisateur: true,
        moduleMetier: true,
        roleModule: true,
      },
      orderBy: { creeLe: 'desc' },
    });
  }

  creerRoleGlobal(data: { code: string; nom: string; description?: string; permissionIds?: string[] }) {
    const permissionIds = data.permissionIds ?? [];
    return this.prisma.roleGlobal.create({
      data: {
        code: data.code,
        nom: data.nom,
        description: data.description,
        permissions: {
          create: permissionIds.map((permissionId) => ({ permissionId })),
        },
      },
      include: { permissions: { include: { permission: true } } },
    });
  }

  creerRoleModule(data: {
    moduleMetierId: string;
    code: string;
    nom: string;
    description?: string;
    permissionIds?: string[];
  }) {
    const permissionIds = data.permissionIds ?? [];
    return this.prisma.roleModule.create({
      data: {
        moduleMetierId: data.moduleMetierId,
        code: data.code,
        nom: data.nom,
        description: data.description,
        permissions: {
          create: permissionIds.map((permissionId) => ({ permissionId })),
        },
      },
      include: { permissions: { include: { permission: true } }, moduleMetier: true },
    });
  }

  affecterRoleGlobal(data: { utilisateurId: string; roleGlobalId: string; actif?: boolean }) {
    return this.prisma.affectationRoleGlobal.upsert({
      where: {
        utilisateurId_roleGlobalId: {
          utilisateurId: data.utilisateurId,
          roleGlobalId: data.roleGlobalId,
        },
      },
      update: { actif: data.actif ?? true },
      create: {
        utilisateurId: data.utilisateurId,
        roleGlobalId: data.roleGlobalId,
        actif: data.actif ?? true,
      },
    });
  }

  affecterModule(data: {
    utilisateurId: string;
    moduleMetierId: string;
    roleModuleId?: string;
    actif?: boolean;
  }) {
    return this.prisma.affectationModule.upsert({
      where: {
        utilisateurId_moduleMetierId: {
          utilisateurId: data.utilisateurId,
          moduleMetierId: data.moduleMetierId,
        },
      },
      update: { roleModuleId: data.roleModuleId, actif: data.actif ?? true },
      create: {
        utilisateurId: data.utilisateurId,
        moduleMetierId: data.moduleMetierId,
        roleModuleId: data.roleModuleId,
        actif: data.actif ?? true,
      },
    });
  }
}
