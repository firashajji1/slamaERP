import { Injectable } from '@nestjs/common';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';

@Injectable()
export class JournalAuditService {
  constructor(private readonly prisma: PrismaService) {}

  enregistrer(data: {
    utilisateurId?: string;
    action: string;
    ressource: string;
    ressourceId?: string;
    details?: unknown;
    adresseIp?: string;
    agentUtilisateur?: string;
  }) {
    return this.prisma.journalAudit.create({
      data: {
        utilisateurId: data.utilisateurId,
        action: data.action,
        ressource: data.ressource,
        ressourceId: data.ressourceId,
        details: data.details as object | undefined,
        adresseIp: data.adresseIp,
        agentUtilisateur: data.agentUtilisateur,
      },
    });
  }

  lister(query: PaginationDto) {
    return this.prisma.journalAudit.findMany({
      where: query.recherche
        ? {
            OR: [
              { action: { contains: query.recherche, mode: 'insensitive' as const } },
              { ressource: { contains: query.recherche, mode: 'insensitive' as const } },
            ],
          }
        : undefined,
      include: { utilisateur: true },
      orderBy: { creeLe: 'desc' },
      skip: (query.page - 1) * query.limite,
      take: query.limite,
    });
  }
}
