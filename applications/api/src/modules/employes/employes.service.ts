import { Injectable } from '@nestjs/common';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';
import { CreerEmployeDto } from './dto/creer-employe.dto';
import { ModifierEmployeDto } from './dto/modifier-employe.dto';

@Injectable()
export class EmployesService {
  constructor(private readonly prisma: PrismaService) {}

  lister(query: PaginationDto) {
    const where = {
      supprimeLe: null,
      ...(query.recherche
        ? {
            OR: [
              { prenom: { contains: query.recherche, mode: 'insensitive' as const } },
              { nom: { contains: query.recherche, mode: 'insensitive' as const } },
              { matricule: { contains: query.recherche, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    return this.prisma.employe.findMany({
      where,
      include: { utilisateur: true, departement: true },
      orderBy: { creeLe: 'desc' },
      skip: (query.page - 1) * query.limite,
      take: query.limite,
    });
  }

  creer(dto: CreerEmployeDto, entrepriseId: string) {
    return this.prisma.employe.create({ data: { ...dto, entrepriseId } });
  }

  detail(id: string) {
    return this.prisma.employe.findUnique({
      where: { id },
      include: { utilisateur: true, departement: true },
    });
  }

  modifier(id: string, dto: ModifierEmployeDto) {
    return this.prisma.employe.update({ where: { id }, data: dto });
  }

  supprimer(id: string) {
    return this.prisma.employe.update({ where: { id }, data: { supprimeLe: new Date(), actif: false } });
  }
}
