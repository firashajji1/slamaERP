import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, StatutEmploye } from '@prisma/client';
import { randomUUID } from 'crypto';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { CreerEmployeDto } from './dto/creer-employe.dto';
import { ListerEmployesDto } from './dto/lister-employes.dto';
import { ModifierEmployeDto } from './dto/modifier-employe.dto';

@Injectable()
export class EmployesService {
  constructor(private readonly prisma: PrismaService) {}

  async lister(entrepriseId: string, query: ListerEmployesDto, utilisateurCourant?: any) {
    const conditions: Prisma.EmployeWhereInput[] = [
      this.construireVisibiliteEmployes(utilisateurCourant),
    ].filter((condition) => Object.keys(condition).length > 0);

    const where: Prisma.EmployeWhereInput = {
      entrepriseId,
      supprimeLe: null,
      ...(query.departementId ? { departementId: query.departementId } : {}),
      ...(query.statutEmploye ? { statutEmploye: query.statutEmploye } : {}),
      ...(query.actif !== undefined ? { actif: query.actif === 'true' } : {}),
      ...(conditions.length > 0 ? { AND: conditions } : {}),
    };

    if (query.recherche) {
      conditions.push({
        OR: [
          { prenom: { contains: query.recherche, mode: 'insensitive' } },
          { nom: { contains: query.recherche, mode: 'insensitive' } },
          { matricule: { contains: query.recherche, mode: 'insensitive' } },
          { emailProfessionnel: { contains: query.recherche, mode: 'insensitive' } },
          { poste: { contains: query.recherche, mode: 'insensitive' } },
          { departement: { nom: { contains: query.recherche, mode: 'insensitive' } } },
        ],
      });
    }

    const [items, total] = await Promise.all([
      this.prisma.employe.findMany({
        where,
        include: { utilisateur: true, departement: true },
        orderBy: [{ actif: 'desc' }, { nom: 'asc' }, { prenom: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.employe.count({ where }),
    ]);

    return {
      items,
      total,
      page: query.page,
      limite: query.limite,
      totalPages: Math.ceil(total / query.limite) || 1,
    };
  }

  async creer(dto: CreerEmployeDto, entrepriseId: string) {
    await this.verifierRelations(entrepriseId, dto);
    await this.verifierUnicites(dto);

    return this.prisma.employe.create({
      data: {
        entrepriseId,
        code: dto.code?.trim() || this.genererCodeEmploye(),
        matricule: dto.matricule.trim(),
        prenom: dto.prenom.trim(),
        nom: dto.nom.trim(),
        poste: dto.poste.trim(),
        emailProfessionnel: this.nettoyerValeur(dto.emailProfessionnel),
        telephone: this.nettoyerValeur(dto.telephone),
        statutEmploye: dto.statutEmploye ?? StatutEmploye.ACTIF,
        dateEmbauche: dto.dateEmbauche ? new Date(dto.dateEmbauche) : undefined,
        utilisateurId: dto.utilisateurId,
        departementId: dto.departementId,
      },
      include: { utilisateur: true, departement: true },
    });
  }

  async detail(id: string, entrepriseId: string, utilisateurCourant?: any) {
    return this.trouverOuEchouer(id, entrepriseId, utilisateurCourant);
  }

  async modifier(id: string, dto: ModifierEmployeDto, entrepriseId: string) {
    await this.trouverOuEchouer(id, entrepriseId);
    await this.verifierRelations(entrepriseId, dto, id);
    await this.verifierUnicites(dto, id);

    return this.prisma.employe.update({
      where: { id },
      data: {
        ...(dto.code !== undefined ? { code: dto.code.trim() || this.genererCodeEmploye() } : {}),
        ...(dto.matricule !== undefined ? { matricule: dto.matricule.trim() } : {}),
        ...(dto.prenom !== undefined ? { prenom: dto.prenom.trim() } : {}),
        ...(dto.nom !== undefined ? { nom: dto.nom.trim() } : {}),
        ...(dto.poste !== undefined ? { poste: dto.poste.trim() } : {}),
        ...(dto.emailProfessionnel !== undefined
          ? { emailProfessionnel: this.nettoyerValeur(dto.emailProfessionnel) }
          : {}),
        ...(dto.telephone !== undefined ? { telephone: this.nettoyerValeur(dto.telephone) } : {}),
        ...(dto.statutEmploye !== undefined ? { statutEmploye: dto.statutEmploye } : {}),
        ...(dto.dateEmbauche !== undefined
          ? { dateEmbauche: dto.dateEmbauche ? new Date(dto.dateEmbauche) : null }
          : {}),
        ...(dto.utilisateurId !== undefined ? { utilisateurId: dto.utilisateurId || null } : {}),
        ...(dto.departementId !== undefined ? { departementId: dto.departementId || null } : {}),
      },
      include: { utilisateur: true, departement: true },
    });
  }

  async supprimer(id: string, entrepriseId: string) {
    await this.trouverOuEchouer(id, entrepriseId);
    return this.prisma.employe.update({
      where: { id },
      data: {
        supprimeLe: new Date(),
        actif: false,
        statutEmploye: StatutEmploye.SORTI,
      },
      include: { utilisateur: true, departement: true },
    });
  }

  private async trouverOuEchouer(id: string, entrepriseId: string, utilisateurCourant?: any) {
    const employe = await this.prisma.employe.findFirst({
      where: {
        id,
        entrepriseId,
        supprimeLe: null,
        ...this.construireVisibiliteEmployes(utilisateurCourant),
      },
      include: {
        utilisateur: {
          include: {
            affectationsRoleGlobal: { include: { roleGlobal: true } },
          },
        },
        departement: true,
      },
    });

    if (!employe) {
      throw new NotFoundException('Employe introuvable');
    }

    return employe;
  }

  private async verifierRelations(
    entrepriseId: string,
    dto: Partial<CreerEmployeDto>,
    employeIdExclu?: string,
  ) {
    if (dto.departementId) {
      const departement = await this.prisma.departement.findFirst({
        where: { id: dto.departementId, entrepriseId, supprimeLe: null, actif: true },
      });
      if (!departement) {
        throw new BadRequestException('Departement invalide pour cette entreprise.');
      }
    }

    if (dto.utilisateurId) {
      const utilisateur = await this.prisma.utilisateur.findFirst({
        where: { id: dto.utilisateurId, entrepriseId, supprimeLe: null, actif: true },
        include: { employe: true },
      });
      if (!utilisateur) {
        throw new BadRequestException('Utilisateur rattache invalide.');
      }
      if (utilisateur.employe && utilisateur.employe.id !== employeIdExclu) {
        throw new BadRequestException('Cet utilisateur est deja rattache a un employe.');
      }
    }
  }

  private async verifierUnicites(dto: Partial<CreerEmployeDto>, employeIdExclu?: string) {
    if (dto.code) {
      const codeExistant = await this.prisma.employe.findFirst({ where: { code: dto.code.trim() } });
      if (codeExistant && codeExistant.id !== employeIdExclu) {
        throw new BadRequestException('Le code employe existe deja.');
      }
    }

    if (dto.matricule) {
      const matriculeExistant = await this.prisma.employe.findFirst({ where: { matricule: dto.matricule.trim() } });
      if (matriculeExistant && matriculeExistant.id !== employeIdExclu) {
        throw new BadRequestException('Le matricule existe deja.');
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

  private genererCodeEmploye() {
    return `EMP-${randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
  }

  private construireVisibiliteEmployes(utilisateurCourant?: any): Prisma.EmployeWhereInput {
    if (this.estSuperAdmin(utilisateurCourant)) {
      return {};
    }

    if (this.estRh(utilisateurCourant)) {
      return {
        OR: [
          { utilisateurId: null },
          {
            utilisateur: {
              affectationsRoleGlobal: {
                none: {
                  actif: true,
                  roleGlobal: {
                    code: { in: ['SUPER_ADMIN', 'ADMIN_IT'] },
                  },
                },
              },
            },
          },
        ],
      };
    }

    return {};
  }

  private estSuperAdmin(utilisateurCourant?: any) {
    return (utilisateurCourant?.roleGlobalCodes ?? []).includes('SUPER_ADMIN');
  }

  private estRh(utilisateurCourant?: any) {
    return !this.estSuperAdmin(utilisateurCourant)
      && (utilisateurCourant?.rolesModules ?? []).some((item: any) => item?.module === 'RH');
  }
}
