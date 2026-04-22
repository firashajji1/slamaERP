import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { firstValueFrom } from 'rxjs';

import { PrismaService } from '../../commun/prisma/prisma.service';

@Injectable()
export class IaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly httpService: HttpService,
  ) {}

  modeles() {
    return this.prisma.modeleIa.findMany({ orderBy: { creeLe: 'desc' } });
  }

  creerModele(entrepriseId: string, body: { code: string; nom: string; version: string; type: string; etat: 'ACTIF' | 'INACTIF' | 'BROUILLON' | 'ARCHIVE' }) {
    return this.prisma.modeleIa.create({ data: { ...body, entrepriseId } });
  }

  historique() {
    return this.prisma.predictionIa.findMany({
      include: { utilisateur: true, moduleMetier: true, modeleIa: true },
      orderBy: { creeLe: 'desc' },
    });
  }

  async predire(entrepriseId: string, utilisateurId: string, body: { moduleMetierId: string; modeleIaId?: string; donnees: Record<string, unknown> }) {
    const moduleMetier = await this.prisma.moduleMetier.findUniqueOrThrow({ where: { id: body.moduleMetierId } });

    const reponse = await firstValueFrom(
      this.httpService.post(`${process.env.IA_SERVICE_URL ?? 'http://localhost:8001'}/prediction/exemple`, {
        module: moduleMetier.codeModule,
        donnees: body.donnees,
      }),
    );

    return this.prisma.predictionIa.create({
      data: {
        entrepriseId,
        utilisateurId,
        moduleMetierId: body.moduleMetierId,
        modeleIaId: body.modeleIaId,
        entree: body.donnees as Prisma.InputJsonValue,
        sortie: reponse.data as Prisma.InputJsonValue,
        scoreConfiance: reponse.data.score_confiance ?? 0,
      },
    });
  }
}
