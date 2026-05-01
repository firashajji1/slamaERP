import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';
import { CreerDepartementDto } from './dto/creer-departement.dto';
import { ModifierDepartementDto } from './dto/modifier-departement.dto';

@Injectable()
export class DepartementsService {
  constructor(private readonly prisma: PrismaService) {}

  async lister(entrepriseId: string, query: PaginationDto) {
    const where = {
      entrepriseId,
      supprimeLe: null,
      actif: true,
      ...(query.recherche
        ? { nom: { contains: query.recherche, mode: 'insensitive' as const } }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.departement.findMany({
        where,
        orderBy: { nom: 'asc' },
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.departement.count({ where }),
    ]);

    return {
      items,
      total,
      page: query.page,
      limite: query.limite,
      totalPages: Math.ceil(total / query.limite) || 1,
    };
  }

  async creer(entrepriseId: string, dto: CreerDepartementDto) {
    const nom = dto.nom.trim();
    const code = (dto.code?.trim() || this.genererCodeDepartement(nom)).toUpperCase();

    await this.verifierUnicites(entrepriseId, { ...dto, nom, code });

    return this.prisma.departement.create({
      data: {
        entrepriseId,
        code,
        nom,
        description: this.nettoyerValeur(dto.description),
      },
    });
  }

  async modifier(id: string, entrepriseId: string, dto: ModifierDepartementDto) {
    const departement = await this.trouverOuEchouer(id, entrepriseId);
    const nom = dto.nom?.trim();
    const code =
      dto.code !== undefined
        ? (dto.code.trim() || this.genererCodeDepartement(nom ?? departement.nom)).toUpperCase()
        : undefined;

    await this.verifierUnicites(
      entrepriseId,
      { ...dto, ...(nom !== undefined ? { nom } : {}), ...(code !== undefined ? { code } : {}) },
      id,
    );

    return this.prisma.departement.update({
      where: { id },
      data: {
        ...(code !== undefined ? { code } : {}),
        ...(nom !== undefined ? { nom } : {}),
        ...(dto.description !== undefined ? { description: this.nettoyerValeur(dto.description) } : {}),
      },
    });
  }

  async supprimer(id: string, entrepriseId: string) {
    await this.trouverOuEchouer(id, entrepriseId);

    const employesLies = await this.prisma.employe.count({
      where: {
        entrepriseId,
        departementId: id,
        supprimeLe: null,
        actif: true,
      },
    });

    if (employesLies > 0) {
      throw new BadRequestException(
        'Impossible de supprimer ce departement car des employes actifs y sont encore rattaches.',
      );
    }

    return this.prisma.departement.update({
      where: { id },
      data: {
        actif: false,
        supprimeLe: new Date(),
      },
    });
  }

  private async trouverOuEchouer(id: string, entrepriseId: string) {
    const departement = await this.prisma.departement.findFirst({
      where: { id, entrepriseId, supprimeLe: null },
    });

    if (!departement) {
      throw new NotFoundException('Departement introuvable');
    }

    return departement;
  }

  private async verifierUnicites(
    entrepriseId: string,
    dto: Partial<CreerDepartementDto>,
    departementIdExclu?: string,
  ) {
    if (dto.code?.trim()) {
      const code = dto.code.trim().toUpperCase();
      const codeExistant = await this.prisma.departement.findFirst({
        where: { code, supprimeLe: null },
      });

      if (codeExistant && codeExistant.id !== departementIdExclu) {
        throw new BadRequestException('Le code departement existe deja.');
      }
    }

    if (dto.nom?.trim()) {
      const nom = dto.nom.trim();
      const nomExistant = await this.prisma.departement.findFirst({
        where: {
          entrepriseId,
          supprimeLe: null,
          nom: { equals: nom, mode: 'insensitive' },
        },
      });

      if (nomExistant && nomExistant.id !== departementIdExclu) {
        throw new BadRequestException('Un departement avec ce nom existe deja.');
      }
    }
  }

  private nettoyerValeur(valeur?: string) {
    if (valeur === undefined) {
      return undefined;
    }

    const nettoyee = valeur.trim();
    return nettoyee.length > 0 ? nettoyee : null;
  }

  private genererCodeDepartement(source: string) {
    const base = source
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 12);

    return `DEP-${base || 'AUTO'}`;
  }
}
