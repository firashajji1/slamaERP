import { Injectable } from '@nestjs/common';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';
import { CreerModuleMetierDto } from './dto/creer-module-metier.dto';
import { ModifierModuleMetierDto } from './dto/modifier-module-metier.dto';

@Injectable()
export class ModulesMetiersService {
  constructor(private readonly prisma: PrismaService) {}

  lister(query: PaginationDto) {
    return this.prisma.moduleMetier.findMany({
      where: {
        supprimeLe: null,
        ...(query.recherche
          ? { nom: { contains: query.recherche, mode: 'insensitive' as const } }
          : {}),
      },
      include: { rolesModules: true },
      orderBy: { creeLe: 'desc' },
      skip: (query.page - 1) * query.limite,
      take: query.limite,
    });
  }

  creer(dto: CreerModuleMetierDto, entrepriseId: string) {
    return this.prisma.moduleMetier.create({
      data: {
        ...dto,
        entrepriseId,
      },
    });
  }

  detail(id: string) {
    return this.prisma.moduleMetier.findUnique({
      where: { id },
      include: { rolesModules: true, affectations: true },
    });
  }

  modifier(id: string, dto: ModifierModuleMetierDto) {
    return this.prisma.moduleMetier.update({ where: { id }, data: dto });
  }

  supprimer(id: string) {
    return this.prisma.moduleMetier.update({
      where: { id },
      data: { supprimeLe: new Date(), actif: false, statut: 'INACTIF' },
    });
  }
}
