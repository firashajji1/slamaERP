import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';
import { CreerUtilisateurDto } from './dto/creer-utilisateur.dto';
import { ModifierUtilisateurDto } from './dto/modifier-utilisateur.dto';

@Injectable()
export class UtilisateursService {
  constructor(private readonly prisma: PrismaService) {}

  async lister(query: PaginationDto) {
    const where = {
      supprimeLe: null,
      ...(query.recherche
        ? {
            OR: [
              { prenom: { contains: query.recherche, mode: 'insensitive' as const } },
              { nom: { contains: query.recherche, mode: 'insensitive' as const } },
              { email: { contains: query.recherche, mode: 'insensitive' as const } },
              { nomUtilisateur: { contains: query.recherche, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [donnees, total] = await this.prisma.$transaction([
      this.prisma.utilisateur.findMany({
        where,
        include: {
          affectationsRoleGlobal: { include: { roleGlobal: true } },
          sessionsConnexion: { where: { revoqueeLe: null }, orderBy: { creeLe: 'desc' }, take: 1 },
        },
        skip: (query.page - 1) * query.limite,
        take: query.limite,
        orderBy: { creeLe: 'desc' },
      }),
      this.prisma.utilisateur.count({ where }),
    ]);

    return { donnees, total, page: query.page, limite: query.limite };
  }

  async creer(dto: CreerUtilisateurDto, entrepriseId: string) {
    return this.prisma.utilisateur.create({
      data: {
        entrepriseId,
        codeUtilisateur: dto.codeUtilisateur,
        email: dto.email,
        nomUtilisateur: dto.nomUtilisateur,
        prenom: dto.prenom,
        nom: dto.nom,
        telephone: dto.telephone,
        actif: dto.actif ?? true,
        motDePasseHash: await bcrypt.hash(dto.motDePasse, 10),
      },
    });
  }

  async detail(id: string) {
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { id },
      include: {
        affectationsRoleGlobal: { include: { roleGlobal: true } },
        affectationsModule: { include: { moduleMetier: true, roleModule: true } },
        sessionsConnexion: { orderBy: { creeLe: 'desc' } },
      },
    });

    if (!utilisateur || utilisateur.supprimeLe) {
      throw new NotFoundException('Utilisateur introuvable');
    }

    return utilisateur;
  }

  async modifier(id: string, dto: ModifierUtilisateurDto) {
    const { motDePasse, ...reste } = dto;
    return this.prisma.utilisateur.update({
      where: { id },
      data: {
        ...reste,
        motDePasseHash: motDePasse ? await bcrypt.hash(motDePasse, 10) : undefined,
      },
    });
  }

  async activer(id: string, actif: boolean) {
    return this.prisma.utilisateur.update({ where: { id }, data: { actif } });
  }

  async verrouiller(id: string, verrouille: boolean) {
    return this.prisma.utilisateur.update({ where: { id }, data: { verrouille } });
  }

  async supprimer(id: string) {
    return this.prisma.utilisateur.update({
      where: { id },
      data: { supprimeLe: new Date(), actif: false },
    });
  }

  async sessions(id: string) {
    return this.prisma.sessionConnexion.findMany({
      where: { utilisateurId: id },
      orderBy: { creeLe: 'desc' },
    });
  }
}
