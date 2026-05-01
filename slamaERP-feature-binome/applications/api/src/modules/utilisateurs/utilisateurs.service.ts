import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ModuleNotification, NiveauNotification, Prisma } from '@prisma/client';
import { Logger } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

import { PaginationDto } from '../../commun/dto/pagination.dto';
import { PrismaService } from '../../commun/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreationCompleteModuleDto } from './dto/creation-complete-module.dto';
import { CreerUtilisateurDto } from './dto/creer-utilisateur.dto';
import { CreationCompleteRhDto } from './dto/creation-complete-rh.dto';
import { ModifierUtilisateurDto } from './dto/modifier-utilisateur.dto';

const MODULES_RESPONSABLES_AUTORISES = ['RH', 'STOCK', 'ARTICLES', 'ACHATS', 'VENTES', 'COMPTABILITE'] as const;

@Injectable()
export class UtilisateursService {
  private readonly logger = new Logger(UtilisateursService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async lister(query: PaginationDto, utilisateurCourant: any) {
    const where: Prisma.UtilisateurWhereInput = {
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
      ...this.construireVisibiliteUtilisateurs(utilisateurCourant),
    };

    const [donnees, total] = await this.prisma.$transaction([
      this.prisma.utilisateur.findMany({
        where,
        include: {
          affectationsRoleGlobal: { include: { roleGlobal: true } },
          affectationsModule: {
            where: { actif: true },
            include: { moduleMetier: true, roleModule: true },
          },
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

  async creerCompteRhComplet(
    dto: CreationCompleteRhDto,
    contexte: {
      entrepriseId: string;
      utilisateurConnecteId: string;
      roleGlobalCodes?: string[];
      adresseIp?: string;
      agentUtilisateur?: string;
    },
  ) {
    return this.creerCompteModuleTransaction(dto, contexte, {
      modulesAutorises: ['RH'],
      actionAudit: 'CREATION_COMPLETE_COMPTE_RH',
      ressourceAudit: 'utilisateurs/creation-complete-rh',
    });
  }

  async creerCompteModuleComplet(
    dto: CreationCompleteModuleDto,
    contexte: {
      entrepriseId: string;
      utilisateurConnecteId: string;
      roleGlobalCodes?: string[];
      adresseIp?: string;
      agentUtilisateur?: string;
    },
  ) {
    return this.creerCompteModuleTransaction(dto, contexte, {
      modulesAutorises: MODULES_RESPONSABLES_AUTORISES,
      actionAudit: 'CREATION_COMPLETE_COMPTE_MODULE',
      ressourceAudit: 'utilisateurs/creation-complete-module',
    });
  }

  private async creerCompteModuleTransaction(
    dto: CreationCompleteModuleDto,
    contexte: {
      entrepriseId: string;
      utilisateurConnecteId: string;
      roleGlobalCodes?: string[];
      adresseIp?: string;
      agentUtilisateur?: string;
    },
    configuration: {
      modulesAutorises: readonly string[];
      actionAudit: string;
      ressourceAudit: string;
    },
  ) {
    const matricule = dto.employe.matricule.trim();
    const identifiant = dto.compte.identifiant.trim();
    const emailUtilisateur = dto.compte.email.trim().toLowerCase();
    const emailProfessionnel = dto.employe.emailProfessionnel.trim().toLowerCase();
    const creerNotificationBienvenue = dto.options?.creerNotificationBienvenue ?? true;
    const messageBienvenue = (nomModule: string) =>
      `Bonjour ${dto.employe.prenom.trim()}, votre compte ${nomModule} est pret. Connectez-vous avec l'identifiant ${identifiant}.`;

    const resultatTransaction = await this.prisma.$transaction(async (tx) => {
      const [employeExistant, emailExistant, identifiantExistant, moduleMetier, roleModule] =
        await Promise.all([
          tx.employe.findUnique({ where: { matricule } }),
          tx.utilisateur.findUnique({ where: { email: emailUtilisateur } }),
          tx.utilisateur.findUnique({ where: { nomUtilisateur: identifiant } }),
          tx.moduleMetier.findFirst({
            where: {
              id: dto.affectation.moduleMetierId,
              entrepriseId: contexte.entrepriseId,
              supprimeLe: null,
              actif: true,
            },
          }),
          tx.roleModule.findUnique({
            where: { id: dto.affectation.roleModuleId },
            include: { moduleMetier: true },
          }),
        ]);

      if (employeExistant?.supprimeLe === null || employeExistant) {
        throw new ConflictException('Le matricule est dÃ©jÃ  utilisÃ©.');
      }

      if (emailExistant?.supprimeLe === null || emailExistant) {
        throw new ConflictException("L'email utilisateur est dÃ©jÃ  utilisÃ©.");
      }

      if (identifiantExistant?.supprimeLe === null || identifiantExistant) {
        throw new ConflictException("L'identifiant utilisateur est dÃ©jÃ  utilisÃ©.");
      }

      if (!moduleMetier) {
        throw new BadRequestException('Le module selectionne est introuvable ou inactif.');
      }

      if (!configuration.modulesAutorises.includes(moduleMetier.codeModule)) {
        throw new BadRequestException('Le module selectionne ne peut pas etre provisionne depuis ce workflow.');
      }

      if (!roleModule || roleModule.moduleMetierId !== moduleMetier.id || !roleModule.actif) {
        throw new BadRequestException('Le role module selectionne est invalide.');
      }

      if (roleModule.moduleMetier.codeModule !== moduleMetier.codeModule) {
        throw new BadRequestException('Le role choisi ne correspond pas au module selectionne.');
      }

      let roleGlobal = null;
      if (dto.affectation.roleGlobalId) {
        roleGlobal = await tx.roleGlobal.findUnique({
          where: { id: dto.affectation.roleGlobalId },
        });

        if (!roleGlobal || !roleGlobal.actif) {
          throw new BadRequestException('Le role global selectionne est invalide.');
        }

        if (
          ['SUPER_ADMIN', 'ADMIN_IT'].includes(roleGlobal.code) &&
          !(contexte.roleGlobalCodes ?? []).includes('SUPER_ADMIN')
        ) {
          throw new BadRequestException('Seul un Super Admin peut attribuer un role global sensible.');
        }
      }

      const departement = await this.trouverOuCreerDepartement(tx, {
        entrepriseId: contexte.entrepriseId,
        nom: dto.employe.departement,
      });

      const utilisateur = await tx.utilisateur.create({
        data: {
          entrepriseId: contexte.entrepriseId,
          codeUtilisateur: await this.genererCodeUnique(tx, 'utilisateur', identifiant, 'USR'),
          email: emailUtilisateur,
          nomUtilisateur: identifiant,
          prenom: dto.employe.prenom.trim(),
          nom: dto.employe.nom.trim(),
          telephone: dto.employe.telephone?.trim() || undefined,
          actif: true,
          verrouille: false,
          changementMotDePasseObligatoire: true,
          motDePasseHash: await bcrypt.hash(dto.compte.motDePasseTemporaire, 10),
        },
      });

      const employe = await tx.employe.create({
        data: {
          entrepriseId: contexte.entrepriseId,
          utilisateurId: utilisateur.id,
          departementId: departement.id,
          code: await this.genererCodeUnique(tx, 'employe', matricule, 'EMP'),
          matricule,
          emailProfessionnel,
          telephone: dto.employe.telephone?.trim() || undefined,
          prenom: dto.employe.prenom.trim(),
          nom: dto.employe.nom.trim(),
          poste: dto.employe.poste.trim(),
          actif: true,
        },
        include: { departement: true },
      });

      const affectationModule = await tx.affectationModule.create({
        data: {
          utilisateurId: utilisateur.id,
          moduleMetierId: moduleMetier.id,
          roleModuleId: roleModule.id,
          actif: true,
        },
        include: { moduleMetier: true, roleModule: true },
      });

      const affectationRoleGlobal = roleGlobal
        ? await tx.affectationRoleGlobal.upsert({
            where: {
              utilisateurId_roleGlobalId: {
                utilisateurId: utilisateur.id,
                roleGlobalId: roleGlobal.id,
              },
            },
            update: { actif: true },
            create: {
              utilisateurId: utilisateur.id,
              roleGlobalId: roleGlobal.id,
              actif: true,
            },
            include: { roleGlobal: true },
          })
        : null;

      const audit = await tx.journalAudit.create({
        data: {
          utilisateurId: contexte.utilisateurConnecteId,
          action: configuration.actionAudit,
          ressource: configuration.ressourceAudit,
          ressourceId: utilisateur.id,
          details: {
            utilisateurCreeId: utilisateur.id,
            employeCreeId: employe.id,
            moduleMetierId: moduleMetier.id,
            codeModule: moduleMetier.codeModule,
            roleModuleId: roleModule.id,
            roleGlobalId: roleGlobal?.id ?? null,
            notificationDemandee: creerNotificationBienvenue,
          },
          adresseIp: contexte.adresseIp,
          agentUtilisateur: contexte.agentUtilisateur,
        },
      });

      return {
        employe: {
          id: employe.id,
          matricule: employe.matricule,
          prenom: employe.prenom,
          nom: employe.nom,
          poste: employe.poste,
          emailProfessionnel: employe.emailProfessionnel,
          telephone: employe.telephone,
          departement: employe.departement?.nom ?? dto.employe.departement.trim(),
        },
        utilisateur: {
          id: utilisateur.id,
          codeUtilisateur: utilisateur.codeUtilisateur,
          email: utilisateur.email,
          nomUtilisateur: utilisateur.nomUtilisateur,
          actif: utilisateur.actif,
        },
        affectationModule: {
          id: affectationModule.id,
          module: affectationModule.moduleMetier.nom,
          codeModule: affectationModule.moduleMetier.codeModule,
          role: affectationModule.roleModule?.nom ?? null,
          codeRole: affectationModule.roleModule?.code ?? null,
        },
        affectationRoleGlobal: affectationRoleGlobal
          ? {
              id: affectationRoleGlobal.id,
              role: affectationRoleGlobal.roleGlobal.nom,
              codeRole: affectationRoleGlobal.roleGlobal.code,
            }
          : null,
        notification: null,
        audit: { id: audit.id, action: audit.action, creeLe: audit.creeLe },
        acces: {
          identifiant: utilisateur.nomUtilisateur,
          email: utilisateur.email,
          motDePasseTemporaire: dto.compte.motDePasseTemporaire,
        },
      };
    });

    if (!creerNotificationBienvenue) {
      return resultatTransaction;
    }

    try {
      const notification = await this.notificationsService.createForUser({
        entrepriseId: contexte.entrepriseId,
        utilisateurId: resultatTransaction.utilisateur.id,
        titre: `Bienvenue dans le module ${resultatTransaction.affectationModule.module}`,
        message: messageBienvenue(resultatTransaction.affectationModule.module),
      });

      await Promise.all([
        this.notificationsService.createForRole({
          entrepriseId: contexte.entrepriseId,
          roleGlobalCode: 'ADMIN_IT',
          titre: 'Nouveau compte module cree',
          message: `${resultatTransaction.utilisateur.nomUtilisateur} a ete cree pour le module ${resultatTransaction.affectationModule.codeModule}.`,
          module: ModuleNotification.ADMIN_IT,
          niveau: NiveauNotification.SUCCESS,
          type: 'COMPTE_MODULE_CREE',
          lien: '/admin-it',
          donneesJson: {
            utilisateurId: resultatTransaction.utilisateur.id,
            codeModule: resultatTransaction.affectationModule.codeModule,
          },
        }),
        this.notificationsService.createSystem({
          entrepriseId: contexte.entrepriseId,
          titre: 'Compte avec mot de passe temporaire',
          message: `${resultatTransaction.utilisateur.nomUtilisateur} doit encore changer son mot de passe temporaire.`,
          module: ModuleNotification.ADMIN_IT,
          niveau: NiveauNotification.INFO,
          type: 'MOT_DE_PASSE_TEMPORAIRE',
          lien: '/utilisateurs',
          donneesJson: {
            utilisateurId: resultatTransaction.utilisateur.id,
          },
        }),
      ]);

      return {
        ...resultatTransaction,
        notification: {
          id: notification.id,
          titre: notification.titre,
          creeLe: notification.creeLe,
        },
      };
    } catch (error) {
      this.logger.error(
        `Notification de bienvenue non creee pour ${resultatTransaction.utilisateur.id}`,
        error instanceof Error ? error.stack : undefined,
      );

      return {
        ...resultatTransaction,
        avertissementNotification:
          'Le compte a ete cree, mais la notification de bienvenue n a pas pu etre enregistree.',
      };
    }
  }

  async detail(id: string, utilisateurCourant: any) {
    const utilisateur = await this.prisma.utilisateur.findUnique({
      where: { id },
      include: {
        affectationsRoleGlobal: { include: { roleGlobal: true } },
        affectationsModule: { include: { moduleMetier: true, roleModule: true } },
        sessionsConnexion: { orderBy: { creeLe: 'desc' } },
      },
    });

    if (!utilisateur || utilisateur.supprimeLe || !this.estUtilisateurVisible(utilisateur, utilisateurCourant)) {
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

  async sessions(id: string, utilisateurCourant: any) {
    await this.detail(id, utilisateurCourant);

    return this.prisma.sessionConnexion.findMany({
      where: { utilisateurId: id },
      orderBy: { creeLe: 'desc' },
    });
  }

  private async trouverOuCreerDepartement(
    tx: Prisma.TransactionClient,
    data: { entrepriseId: string; nom: string },
  ) {
    const nom = data.nom.trim();
    const existant = await tx.departement.findFirst({
      where: {
        entrepriseId: data.entrepriseId,
        nom: { equals: nom, mode: 'insensitive' },
      },
    });

    if (existant) {
      return existant;
    }

    return tx.departement.create({
      data: {
        entrepriseId: data.entrepriseId,
        code: await this.genererCodeUnique(tx, 'departement', nom, 'DEP'),
        nom,
        actif: true,
      },
    });
  }

  private async genererCodeUnique(
    tx: Prisma.TransactionClient,
    cible: 'utilisateur' | 'employe' | 'departement',
    valeurSource: string,
    prefixe: string,
  ) {
    const base = `${prefixe}-${this.normaliserCode(valeurSource)}`.slice(0, 40);
    let candidat = base;
    let iteration = 1;

    while (await this.codeExiste(tx, cible, candidat)) {
      iteration += 1;
      candidat = `${base.slice(0, 35)}-${iteration}`;
    }

    return candidat;
  }

  private async codeExiste(
    tx: Prisma.TransactionClient,
    cible: 'utilisateur' | 'employe' | 'departement',
    code: string,
  ) {
    if (cible === 'utilisateur') {
      return Boolean(await tx.utilisateur.findUnique({ where: { codeUtilisateur: code } }));
    }

    if (cible === 'employe') {
      return Boolean(await tx.employe.findUnique({ where: { code } }));
    }

    return Boolean(await tx.departement.findUnique({ where: { code } }));
  }

  private normaliserCode(valeur: string) {
    return valeur
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toUpperCase()
      .slice(0, 24);
  }

  private construireVisibiliteUtilisateurs(utilisateurCourant: any): Prisma.UtilisateurWhereInput {
    if (this.estSuperAdmin(utilisateurCourant)) {
      return {};
    }

    if (this.estRh(utilisateurCourant)) {
      return {
        NOT: {
          affectationsRoleGlobal: {
            some: {
              actif: true,
              roleGlobal: {
                code: { in: ['SUPER_ADMIN', 'ADMIN_IT'] },
              },
            },
          },
        },
      };
    }

    return {};
  }

  private estUtilisateurVisible(utilisateur: any, utilisateurCourant: any) {
    if (this.estSuperAdmin(utilisateurCourant)) {
      return true;
    }

    if (this.estRh(utilisateurCourant)) {
      const codes = (utilisateur.affectationsRoleGlobal ?? [])
        .filter((item: any) => item?.actif)
        .map((item: any) => item.roleGlobal?.code);

      return !codes.some((code: string | undefined) => ['SUPER_ADMIN', 'ADMIN_IT'].includes(code ?? ''));
    }

    return true;
  }

  private estSuperAdmin(utilisateurCourant: any) {
    return (utilisateurCourant?.roleGlobalCodes ?? []).includes('SUPER_ADMIN');
  }

  private estRh(utilisateurCourant: any) {
    return !this.estSuperAdmin(utilisateurCourant)
      && (utilisateurCourant?.rolesModules ?? []).some((item: any) => item?.module === 'RH');
  }
}

