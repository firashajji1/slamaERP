import { Injectable, Logger } from '@nestjs/common';
import { StatutAbsence, StatutBonCommandeAchat, StatutBonReceptionAchat } from '@prisma/client';

import { PrismaService } from '../../commun/prisma/prisma.service';

type ProfilConnecte = {
  sub: string;
  entrepriseId: string;
  permissions?: string[];
  roleGlobalCodes?: string[];
  rolesModules?: Array<{ module?: string; codeRole?: string }>;
};

@Injectable()
export class MesTachesService {
  private readonly logger = new Logger(MesTachesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async lister(profil: ProfilConnecte) {
    const taches: Array<Record<string, unknown>> = [];

    if (this.estSuperAdmin(profil) || this.aPermission(profil, 'stock.lecture') || this.aModule(profil, 'STOCK')) {
      await this.executerBloc('stock', async () => {
        const [matieresAlerte, ruptures, recettesPsfManquantes, recettesPfManquantes, mouvementsRecents] =
          await this.prisma.$transaction([
          this.prisma.matierePremiere.findMany({
            where: {
              seuilAlerte: { not: null },
              stockQuantite: { lte: 0 },
            },
            take: 5,
            orderBy: { modifieLe: 'desc' },
          }),
          this.prisma.matierePremiere.count({
            where: {
              stockQuantite: { lte: 0 },
            },
          }),
          this.prisma.produitSemiFini.findMany({
            where: { recettes: { none: {} }, actif: true },
            take: 5,
            orderBy: { modifieLe: 'desc' },
          }),
          this.prisma.produitFini.findMany({
            where: { recettes: { none: {} }, actif: true },
            take: 5,
            orderBy: { modifieLe: 'desc' },
          }),
          this.prisma.mouvementStock.findMany({
            take: 5,
            orderBy: { creeLe: 'desc' },
          }),
        ]);

        if (ruptures > 0) {
          taches.push({
            id: 'stock-ruptures',
            titre: `${ruptures} rupture(s) de stock a verifier`,
            description: 'Des matieres premieres sont a zero ou negatives.',
            module: 'STOCK',
            priorite: 'HAUTE',
            lien: '/stock/matieres',
            statut: 'A_TRAITER',
            date: new Date(),
          });
        }

        if (matieresAlerte.length > 0) {
          taches.push({
            id: 'stock-sous-seuil',
            titre: `${matieresAlerte.length} matiere(s) en alerte`,
            description: 'Verifier les seuils et les prochains approvisionnements.',
            module: 'STOCK',
            priorite: 'MOYENNE',
            lien: '/stock/matieres',
            statut: 'A_TRAITER',
            date: matieresAlerte[0].modifieLe,
          });
        }

        if (recettesPsfManquantes.length + recettesPfManquantes.length > 0) {
          taches.push({
            id: 'stock-recettes-manquantes',
            titre: 'Recettes de production a configurer',
            description: `${recettesPsfManquantes.length} PSF et ${recettesPfManquantes.length} PF sans recette active.`,
            module: 'STOCK',
            priorite: 'MOYENNE',
            lien: '/stock/recettes',
            statut: 'A_TRAITER',
            date: new Date(),
          });
        }

        if (mouvementsRecents.length > 0) {
          taches.push({
            id: 'stock-mouvements-recents',
            titre: 'Verifier les mouvements recents',
            description: `${mouvementsRecents.length} mouvement(s) recents detectes sur le stock.`,
            module: 'STOCK',
            priorite: 'BASSE',
            lien: '/stock/mouvements',
            statut: 'A_VERIFIER',
            date: mouvementsRecents[0].creeLe,
          });
        }
      });
    }

    if (this.estSuperAdmin(profil) || this.aPermission(profil, 'achats.lecture') || this.aModule(profil, 'ACHATS')) {
      await this.executerBloc('achats', async () => {
        const [commandesBrouillon, commandesAReceptionner, receptionsBrouillon, fournisseurs] =
          await this.prisma.$transaction([
          this.prisma.bonCommandeAchat.count({ where: { statut: StatutBonCommandeAchat.BROUILLON } }),
          this.prisma.bonCommandeAchat.count({
            where: { statut: { in: [StatutBonCommandeAchat.VALIDEE, StatutBonCommandeAchat.PARTIELLEMENT_RECEPTIONNEE] } },
          }),
          this.prisma.bonReceptionAchat.count({ where: { statut: StatutBonReceptionAchat.BROUILLON } }),
          this.prisma.fournisseur.findMany({
            select: { actif: true, soldeCourant: true, plafondCredit: true },
          }),
        ]);
        const fournisseursRisque = fournisseurs.filter(
          (item) => !item.actif || item.soldeCourant.greaterThan(item.plafondCredit),
        ).length;

        if (commandesBrouillon > 0) {
          taches.push({
            id: 'achats-commandes-brouillon',
            titre: `${commandesBrouillon} commande(s) brouillon`,
            description: 'Valider ou finaliser les bons de commande en attente.',
            module: 'ACHATS',
            priorite: 'MOYENNE',
            lien: '/achats/commandes',
            statut: 'A_TRAITER',
            date: new Date(),
          });
        }

        if (commandesAReceptionner > 0) {
          taches.push({
            id: 'achats-commandes-reception',
            titre: `${commandesAReceptionner} commande(s) a receptionner`,
            description: 'Des commandes valides attendent une reception fournisseur.',
            module: 'ACHATS',
            priorite: 'HAUTE',
            lien: '/achats/receptions',
            statut: 'A_TRAITER',
            date: new Date(),
          });
        }

        if (receptionsBrouillon > 0) {
          taches.push({
            id: 'achats-receptions-brouillon',
            titre: `${receptionsBrouillon} reception(s) brouillon`,
            description: 'Finaliser ou annuler les receptions non validees.',
            module: 'ACHATS',
            priorite: 'MOYENNE',
            lien: '/achats/receptions',
            statut: 'A_VERIFIER',
            date: new Date(),
          });
        }

        if (fournisseursRisque > 0) {
          taches.push({
            id: 'achats-fournisseurs-risque',
            titre: `${fournisseursRisque} fournisseur(s) a surveiller`,
            description: 'Fournisseurs inactifs ou depassant leur plafond.',
            module: 'ACHATS',
            priorite: 'MOYENNE',
            lien: '/achats/fournisseurs',
            statut: 'A_VERIFIER',
            date: new Date(),
          });
        }
      });
    }

    if (this.estSuperAdmin(profil) || this.aPermission(profil, 'absences.lecture') || this.aModule(profil, 'RH')) {
      await this.executerBloc('rh', async () => {
        const [absencesAttente, employesIncomplets] = await this.prisma.$transaction([
        this.prisma.absence.count({ where: { entrepriseId: profil.entrepriseId, statut: StatutAbsence.EN_ATTENTE } }),
        this.prisma.employe.count({
          where: {
            entrepriseId: profil.entrepriseId,
            actif: true,
            OR: [{ emailProfessionnel: null }, { telephone: null }, { poste: '' }],
          },
        }),
      ]);

        if (absencesAttente > 0) {
          taches.push({
            id: 'rh-absences-attente',
            titre: `${absencesAttente} absence(s) a valider`,
            description: 'Des demandes RH attendent une decision.',
            module: 'RH',
            priorite: 'HAUTE',
            lien: '/rh/absences',
            statut: 'A_TRAITER',
            date: new Date(),
          });
        }

        if (employesIncomplets > 0) {
          taches.push({
            id: 'rh-employes-incomplets',
            titre: `${employesIncomplets} employe(s) incomplet(s)`,
            description: 'Verifier les fiches RH avec informations manquantes.',
            module: 'RH',
            priorite: 'MOYENNE',
            lien: '/rh/employes',
            statut: 'A_VERIFIER',
            date: new Date(),
          });
        }
      });
    }

    if (this.estSuperAdmin(profil) || this.estAdminIt(profil)) {
      await this.executerBloc('admin-it', async () => {
        const [utilisateursRecents, motDePasseObligatoire, importsErreur] = await this.prisma.$transaction([
        this.prisma.utilisateur.count({
          where: {
            entrepriseId: profil.entrepriseId,
            creeLe: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
          },
        }),
        this.prisma.utilisateur.count({
          where: {
            entrepriseId: profil.entrepriseId,
            changementMotDePasseObligatoire: true,
            actif: true,
          },
        }),
        this.prisma.importExecution.count({
          where: {
            entrepriseId: profil.entrepriseId,
            statutGlobal: { in: ['PARTIEL', 'ECHEC'] },
          },
        }),
      ]);

        if (utilisateursRecents > 0) {
          taches.push({
            id: 'admin-utilisateurs-recents',
            titre: `${utilisateursRecents} utilisateur(s) recents`,
            description: 'Verifier les comptes crees recemment et leurs affectations.',
            module: 'ADMIN_IT',
            priorite: 'BASSE',
            lien: '/utilisateurs',
            statut: 'A_VERIFIER',
            date: new Date(),
          });
        }

        if (motDePasseObligatoire > 0) {
          taches.push({
            id: 'admin-mot-de-passe',
            titre: `${motDePasseObligatoire} compte(s) avec changement de mot de passe obligatoire`,
            description: 'Des utilisateurs n ont pas finalise leur premiere connexion.',
            module: 'ADMIN_IT',
            priorite: 'HAUTE',
            lien: '/utilisateurs',
            statut: 'A_TRAITER',
            date: new Date(),
          });
        }

        if (importsErreur > 0) {
          taches.push({
            id: 'admin-imports-erreur',
            titre: `${importsErreur} import(s) avec erreur`,
            description: 'Consulter les derniers imports partiels ou echoues.',
            module: 'ADMIN_IT',
            priorite: 'MOYENNE',
            lien: '/action-center',
            statut: 'A_VERIFIER',
            date: new Date(),
          });
        }
      });
    }

    const items = taches.sort((a, b) => this.ordrePriorite(String(b.priorite)) - this.ordrePriorite(String(a.priorite)));
    return { items, total: items.length };
  }

  private aPermission(profil: ProfilConnecte, permission: string) {
    return (profil.permissions ?? []).includes(permission);
  }

  private aModule(profil: ProfilConnecte, codeModule: string) {
    return (profil.rolesModules ?? []).some((item) => item?.module === codeModule);
  }

  private estSuperAdmin(profil: ProfilConnecte) {
    return (profil.roleGlobalCodes ?? []).includes('SUPER_ADMIN');
  }

  private estAdminIt(profil: ProfilConnecte) {
    return (profil.roleGlobalCodes ?? []).includes('ADMIN_IT');
  }

  private ordrePriorite(priorite: string) {
    if (priorite === 'HAUTE') {
      return 3;
    }
    if (priorite === 'MOYENNE') {
      return 2;
    }
    return 1;
  }

  private async executerBloc(nomBloc: string, operation: () => Promise<void>) {
    try {
      await operation();
    } catch (error) {
      this.logger.error(
        `Bloc ${nomBloc} ignore dans mes-taches`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }
}
