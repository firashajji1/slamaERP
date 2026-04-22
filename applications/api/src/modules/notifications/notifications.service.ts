import { Injectable } from '@nestjs/common';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  lister(utilisateurId: string, query: PaginationDto) {
    return this.prisma.notification.findMany({
      where: {
        utilisateurId,
        ...(query.recherche
          ? { titre: { contains: query.recherche, mode: 'insensitive' as const } }
          : {}),
      },
      orderBy: { creeLe: 'desc' },
      skip: (query.page - 1) * query.limite,
      take: query.limite,
    });
  }

  creer(entrepriseId: string, utilisateurId: string, titre: string, message: string) {
    return this.prisma.notification.create({
      data: { entrepriseId, utilisateurId, titre, message },
    });
  }

  marquerCommeLu(id: string) {
    return this.prisma.notification.update({ where: { id }, data: { etat: 'LU' } });
  }
}
