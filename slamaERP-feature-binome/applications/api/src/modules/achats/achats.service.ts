import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  Article,
  BonCommandeAchat,
  BonReceptionAchat,
  LigneBonCommandeAchat,
  LigneBonReceptionAchat,
  ModuleNotification,
  NiveauNotification,
  Prisma,
  StatutBonCommandeAchat,
  StatutBonReceptionAchat,
  TauxTvaArticle,
  TypeElementStock,
  TypeMouvementStock,
  TypeStockSource,
  UniteStock,
} from '@prisma/client';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreerBonCommandeAchatDto } from './dto/creer-bon-commande-achat.dto';
import { CreerFournisseurDto } from './dto/creer-fournisseur.dto';
import { LigneBonCommandeAchatDto } from './dto/ligne-bon-commande-achat.dto';
import { LigneBonReceptionAchatDto } from './dto/ligne-bon-reception-achat.dto';
import { ListerBonsCommandeAchatDto } from './dto/lister-bons-commande-achat.dto';
import { CreerBonReceptionAchatDto } from './dto/creer-bon-reception-achat.dto';
import { ListerFournisseursDto } from './dto/lister-fournisseurs.dto';
import { ListerBonsReceptionAchatDto } from './dto/lister-bons-reception-achat.dto';
import { ModifierBonCommandeAchatDto } from './dto/modifier-bon-commande-achat.dto';
import { ModifierFournisseurDto } from './dto/modifier-fournisseur.dto';
import { ModifierBonReceptionAchatDto } from './dto/modifier-bon-reception-achat.dto';

const TAUX_TVA_PAR_ENUM: Record<TauxTvaArticle, number> = {
  TVA_0: 0,
  TVA_7: 7,
  TVA_12: 12,
  TVA_19: 19,
};

type LigneCommandeCalculee = {
  articleCode: string;
  designation: string;
  quantite: Prisma.Decimal;
  prixUnitaireHt: Prisma.Decimal;
  tauxTva: TauxTvaArticle;
  totalHt: Prisma.Decimal;
  totalTva: Prisma.Decimal;
  totalTtc: Prisma.Decimal;
  ordre: number | null;
};

type SourceStockArticle =
  | {
      typeStockSource: TypeStockSource;
      codeStockSource: string;
      unite: UniteStock;
    }
  | null;

type LigneReceptionCalculee = {
  articleCode: string;
  designation: string;
  quantiteCommandee: Prisma.Decimal | null;
  quantiteDejaRecue: Prisma.Decimal;
  quantiteRecue: Prisma.Decimal;
  prixUnitaireHt: Prisma.Decimal | null;
  tauxTva: TauxTvaArticle | null;
  typeStockSource: TypeStockSource | null;
  codeStockSource: string | null;
  ordre: number | null;
  ligneCommandeId: string | null;
};

@Injectable()
export class AchatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async dashboard() {
    const [
      actifs,
      inactifs,
      agregats,
      commandesTotal,
      commandesBrouillon,
      commandesValidees,
      totalTtcValidees,
      receptionsBrouillon,
      receptionsValidees,
      commandesPartiellementReceptionnees,
      commandesEnAttenteReception,
      fournisseursRecents,
      derniersBonsCommande,
      derniersBonsReception,
    ] = await this.prisma.$transaction([
      this.prisma.fournisseur.count({ where: { actif: true } }),
      this.prisma.fournisseur.count({ where: { actif: false } }),
      this.prisma.fournisseur.aggregate({
        _sum: {
          plafondCredit: true,
          soldeCourant: true,
        },
      }),
      this.prisma.bonCommandeAchat.count(),
      this.prisma.bonCommandeAchat.count({ where: { statut: StatutBonCommandeAchat.BROUILLON } }),
      this.prisma.bonCommandeAchat.count({ where: { statut: StatutBonCommandeAchat.VALIDEE } }),
      this.prisma.bonCommandeAchat.aggregate({
        where: { statut: StatutBonCommandeAchat.VALIDEE },
        _sum: { totalTtc: true },
      }),
      this.prisma.bonReceptionAchat.count({ where: { statut: StatutBonReceptionAchat.BROUILLON } }),
      this.prisma.bonReceptionAchat.count({ where: { statut: StatutBonReceptionAchat.VALIDEE } }),
      this.prisma.bonCommandeAchat.count({
        where: { statut: StatutBonCommandeAchat.PARTIELLEMENT_RECEPTIONNEE },
      }),
      this.prisma.bonCommandeAchat.count({
        where: { statut: StatutBonCommandeAchat.VALIDEE },
      }),
      this.prisma.fournisseur.findMany({
        orderBy: { creeLe: 'desc' },
        take: 5,
      }),
      this.prisma.bonCommandeAchat.findMany({
        orderBy: { creeLe: 'desc' },
        take: 5,
        include: {
          fournisseur: true,
          _count: { select: { lignes: true } },
        },
      }),
      this.prisma.bonReceptionAchat.findMany({
        orderBy: { creeLe: 'desc' },
        take: 5,
        include: {
          fournisseur: true,
          bonCommande: true,
          _count: { select: { lignes: true } },
        },
      }),
    ]);

    return {
      fournisseursActifs: actifs,
      fournisseursInactifs: inactifs,
      plafondCreditTotal: agregats._sum.plafondCredit ?? new Prisma.Decimal(0),
      soldeCourantTotal: agregats._sum.soldeCourant ?? new Prisma.Decimal(0),
      fournisseursRecents,
      bonsCommandeTotal: commandesTotal,
      bonsCommandeBrouillon: commandesBrouillon,
      bonsCommandeValidees: commandesValidees,
      totalTtcCommandesValidees: totalTtcValidees._sum.totalTtc ?? new Prisma.Decimal(0),
      derniersBonsCommande,
      bonsReceptionBrouillon: receptionsBrouillon,
      bonsReceptionValidees: receptionsValidees,
      commandesPartiellementReceptionnees,
      commandesEnAttenteReception,
      derniersBonsReception,
    };
  }

  async listerFournisseurs(query: ListerFournisseursDto) {
    const where: Prisma.FournisseurWhereInput = {
      ...(query.recherche
        ? {
            OR: [
              { codeFournisseur: { contains: query.recherche, mode: 'insensitive' } },
              { nom: { contains: query.recherche, mode: 'insensitive' } },
              { nomEntreprise: { contains: query.recherche, mode: 'insensitive' } },
              { matriculeFiscal: { contains: query.recherche, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.ville ? { ville: { contains: query.ville, mode: 'insensitive' } } : {}),
      ...(query.actif !== undefined ? { actif: query.actif === 'true' } : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.fournisseur.findMany({
        where,
        orderBy: [{ actif: 'desc' }, { codeFournisseur: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.fournisseur.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailFournisseur(code: string) {
    const fournisseur = await this.trouverFournisseurParCode(code);
    return fournisseur;
  }

  async creerFournisseur(dto: CreerFournisseurDto) {
    const codeFournisseur = dto.codeFournisseur.trim();
    await this.verifierCodeDisponible(codeFournisseur);
    await this.verifierChampsUniques(undefined, dto.matriculeFiscal, dto.rib);

    return this.prisma.fournisseur.create({
      data: this.formaterDonneesCreation(dto),
    });
  }

  async modifierFournisseur(code: string, dto: ModifierFournisseurDto) {
    await this.trouverFournisseurParCode(code);
    await this.verifierChampsUniques(code, dto.matriculeFiscal, dto.rib);

    return this.prisma.fournisseur.update({
      where: { codeFournisseur: code },
      data: this.formaterDonneesModification(dto),
    });
  }

  async supprimerFournisseur(code: string) {
    await this.trouverFournisseurParCode(code);

    return this.prisma.fournisseur.update({
      where: { codeFournisseur: code },
      data: { actif: false },
    });
  }

  async listerBonsCommande(query: ListerBonsCommandeAchatDto) {
    const where: Prisma.BonCommandeAchatWhereInput = {
      ...(query.recherche
        ? {
            OR: [
              { numero: { contains: query.recherche, mode: 'insensitive' } },
              {
                fournisseur: {
                  is: {
                    OR: [
                      { codeFournisseur: { contains: query.recherche, mode: 'insensitive' } },
                      { nom: { contains: query.recherche, mode: 'insensitive' } },
                      { nomEntreprise: { contains: query.recherche, mode: 'insensitive' } },
                    ],
                  },
                },
              },
            ],
          }
        : {}),
      ...(query.fournisseurCode ? { fournisseurCode: query.fournisseurCode } : {}),
      ...(query.statut ? { statut: query.statut } : {}),
      ...(query.dateDebut || query.dateFin
        ? {
            dateCommande: {
              ...(query.dateDebut ? { gte: query.dateDebut } : {}),
              ...(query.dateFin ? { lte: query.dateFin } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.bonCommandeAchat.findMany({
        where,
        include: {
          fournisseur: true,
          _count: { select: { lignes: true } },
        },
        orderBy: [{ dateCommande: 'desc' }, { creeLe: 'desc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.bonCommandeAchat.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailBonCommande(numero: string) {
    const bonCommande = await this.prisma.bonCommandeAchat.findUnique({
      where: { numero },
      include: {
        fournisseur: true,
        lignes: {
          include: { article: true },
          orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
        },
        creePar: {
          select: { id: true, prenom: true, nom: true, email: true },
        },
      },
    });

    if (!bonCommande) {
      throw new NotFoundException(`Bon de commande ${numero} introuvable`);
    }

    return bonCommande;
  }

  async creerBonCommande(dto: CreerBonCommandeAchatDto, utilisateurId?: string) {
    const bonCommande = await this.prisma.$transaction(async (transaction) => {
      const numero = dto.numero?.trim() || (await this.genererNumeroCommande(transaction, dto.dateCommande));
      const bonCommandeExistant = await transaction.bonCommandeAchat.findUnique({ where: { numero } });
      if (bonCommandeExistant) {
        throw new BadRequestException(`Le numero ${numero} existe deja`);
      }

      const fournisseur = await transaction.fournisseur.findUnique({
        where: { codeFournisseur: dto.fournisseurCode.trim() },
      });
      if (!fournisseur) {
        throw new NotFoundException(`Fournisseur ${dto.fournisseurCode} introuvable`);
      }

      const lignes = await this.preparerLignesCommande(transaction, dto.lignes);
      const totaux = this.calculerTotauxCommande(lignes);

      const bonCommande = await transaction.bonCommandeAchat.create({
        data: {
          numero,
          fournisseurCode: fournisseur.codeFournisseur,
          dateCommande: dto.dateCommande,
          dateLivraisonPrevue: dto.dateLivraisonPrevue ?? null,
          commentaire: dto.commentaire?.trim(),
          creeParId: utilisateurId ?? null,
          totalHt: totaux.totalHt,
          totalTva: totaux.totalTva,
          totalTtc: totaux.totalTtc,
        },
      });

      await transaction.ligneBonCommandeAchat.createMany({
        data: lignes.map((ligne) => ({
          bonCommandeNumero: bonCommande.numero,
          articleCode: ligne.articleCode,
          designation: ligne.designation,
          quantite: ligne.quantite,
          prixUnitaireHt: ligne.prixUnitaireHt,
          tauxTva: ligne.tauxTva,
          totalHt: ligne.totalHt,
          totalTva: ligne.totalTva,
          totalTtc: ligne.totalTtc,
          ordre: ligne.ordre,
        })),
      });

      return this.detailBonCommande(numero);
    });

    const entreprise = await this.prisma.entreprise.findFirst({ select: { id: true } });
    if (entreprise?.id) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'achats.lecture',
        codeModule: 'ACHATS',
        titre: 'Commande achat creee',
        message: `Le bon de commande ${bonCommande.numero} a ete cree.`,
        module: ModuleNotification.ACHATS,
        type: 'COMMANDE_ACHAT_CREEE',
        niveau: NiveauNotification.INFO,
        lienCible: `/achats/commandes/${encodeURIComponent(bonCommande.numero)}`,
        donneesJson: { numero: bonCommande.numero },
      });
    }

    return bonCommande;
  }

  async modifierBonCommande(numero: string, dto: ModifierBonCommandeAchatDto) {
    return this.prisma.$transaction(async (transaction) => {
      const bonCommande = await transaction.bonCommandeAchat.findUnique({
        where: { numero },
        include: { lignes: true },
      });

      if (!bonCommande) {
        throw new NotFoundException(`Bon de commande ${numero} introuvable`);
      }

      this.verifierCommandeEditable(bonCommande.statut);

      const fournisseurCode = dto.fournisseurCode?.trim() ?? bonCommande.fournisseurCode;
      const fournisseur = await transaction.fournisseur.findUnique({ where: { codeFournisseur: fournisseurCode } });
      if (!fournisseur) {
        throw new NotFoundException(`Fournisseur ${fournisseurCode} introuvable`);
      }

      let lignesCalculees: LigneCommandeCalculee[] = bonCommande.lignes.map((ligne) => ({
        articleCode: ligne.articleCode,
        designation: ligne.designation,
        quantite: ligne.quantite,
        prixUnitaireHt: ligne.prixUnitaireHt,
        tauxTva: ligne.tauxTva,
        totalHt: ligne.totalHt,
        totalTva: ligne.totalTva,
        totalTtc: ligne.totalTtc,
        ordre: ligne.ordre,
      }));
      if (dto.lignes) {
        lignesCalculees = await this.preparerLignesCommande(transaction, dto.lignes);
        if (lignesCalculees.length === 0) {
          throw new BadRequestException('Au moins une ligne est requise');
        }
      } else if (lignesCalculees.length === 0) {
        throw new BadRequestException('Au moins une ligne est requise');
      }

      const totaux = this.calculerTotauxCommande(lignesCalculees);

      await transaction.bonCommandeAchat.update({
        where: { numero },
        data: {
          fournisseurCode: fournisseur.codeFournisseur,
          dateCommande: dto.dateCommande ?? bonCommande.dateCommande,
          dateLivraisonPrevue:
            dto.dateLivraisonPrevue === undefined ? bonCommande.dateLivraisonPrevue : dto.dateLivraisonPrevue,
          commentaire: dto.commentaire === undefined ? bonCommande.commentaire : dto.commentaire?.trim() || null,
          totalHt: totaux.totalHt,
          totalTva: totaux.totalTva,
          totalTtc: totaux.totalTtc,
        },
      });

      if (dto.lignes) {
        await transaction.ligneBonCommandeAchat.deleteMany({ where: { bonCommandeNumero: numero } });
        await transaction.ligneBonCommandeAchat.createMany({
          data: lignesCalculees.map((ligne) => ({
            bonCommandeNumero: numero,
            articleCode: ligne.articleCode,
            designation: ligne.designation,
            quantite: ligne.quantite,
            prixUnitaireHt: ligne.prixUnitaireHt,
            tauxTva: ligne.tauxTva,
            totalHt: ligne.totalHt,
            totalTva: ligne.totalTva,
            totalTtc: ligne.totalTtc,
            ordre: ligne.ordre,
          })),
        });
      }

      return this.detailBonCommande(numero);
    });
  }

  async validerBonCommande(numero: string) {
    const resultat = await this.prisma.$transaction(async (transaction) => {
      const bonCommande = await transaction.bonCommandeAchat.findUnique({
        where: { numero },
        include: { lignes: true },
      });

      if (!bonCommande) {
        throw new NotFoundException(`Bon de commande ${numero} introuvable`);
      }

      if (bonCommande.statut !== StatutBonCommandeAchat.BROUILLON) {
        throw new BadRequestException('Seul un bon de commande brouillon peut etre valide');
      }

      if (bonCommande.lignes.length === 0) {
        throw new BadRequestException('Au moins une ligne est requise pour valider');
      }

      const totalHt = bonCommande.lignes.reduce((somme, ligne) => somme.add(ligne.totalHt), new Prisma.Decimal(0));
      const totalTva = bonCommande.lignes.reduce((somme, ligne) => somme.add(ligne.totalTva), new Prisma.Decimal(0));
      const totalTtc = bonCommande.lignes.reduce((somme, ligne) => somme.add(ligne.totalTtc), new Prisma.Decimal(0));

      return transaction.bonCommandeAchat.update({
        where: { numero },
        data: {
          statut: StatutBonCommandeAchat.VALIDEE,
          totalHt,
          totalTva,
          totalTtc,
        },
        include: {
          fournisseur: true,
          lignes: {
            include: { article: true },
            orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
          },
        },
      });
    });

    const entreprise = await this.prisma.entreprise.findFirst({ select: { id: true } });
    if (entreprise?.id) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'achats.lecture',
        codeModule: 'ACHATS',
        titre: 'Commande achat validee',
        message: `Le bon de commande ${numero} a ete valide.`,
        module: ModuleNotification.ACHATS,
        type: 'COMMANDE_ACHAT_VALIDEE',
        niveau: NiveauNotification.SUCCESS,
        lienCible: `/achats/commandes/${encodeURIComponent(numero)}`,
        donneesJson: { numero },
      });
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'achats.reception',
        codeModule: 'ACHATS',
        titre: 'Commande a receptionner',
        message: `Le bon de commande ${numero} est pret pour reception.`,
        module: ModuleNotification.ACHATS,
        type: 'COMMANDE_A_RECEPTIONNER',
        niveau: NiveauNotification.WARNING,
        lienCible: `/achats/receptions`,
        donneesJson: { numero },
      });
    }

    return resultat;
  }

  async annulerBonCommande(numero: string) {
    return this.prisma.$transaction(async (transaction) => {
      const bonCommande = await transaction.bonCommandeAchat.findUnique({ where: { numero } });
      if (!bonCommande) {
        throw new NotFoundException(`Bon de commande ${numero} introuvable`);
      }

      if (
        bonCommande.statut === StatutBonCommandeAchat.PARTIELLEMENT_RECEPTIONNEE ||
        bonCommande.statut === StatutBonCommandeAchat.RECEPTIONNEE
      ) {
        throw new BadRequestException('Un bon deja receptionne ne peut pas etre annule ici');
      }

      if (bonCommande.statut === StatutBonCommandeAchat.ANNULEE) {
        throw new BadRequestException('Le bon de commande est deja annule');
      }

      return transaction.bonCommandeAchat.update({
        where: { numero },
        data: { statut: StatutBonCommandeAchat.ANNULEE },
        include: {
          fournisseur: true,
          lignes: {
            include: { article: true },
            orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
          },
        },
      });
    });
  }

  async listerBonsReception(query: ListerBonsReceptionAchatDto) {
    const where: Prisma.BonReceptionAchatWhereInput = {
      ...(query.recherche
        ? {
            OR: [
              { numero: { contains: query.recherche, mode: 'insensitive' } },
              {
                fournisseur: {
                  is: {
                    OR: [
                      { codeFournisseur: { contains: query.recherche, mode: 'insensitive' } },
                      { nom: { contains: query.recherche, mode: 'insensitive' } },
                      { nomEntreprise: { contains: query.recherche, mode: 'insensitive' } },
                    ],
                  },
                },
              },
              {
                bonCommande: {
                  is: {
                    OR: [
                      { numero: { contains: query.recherche, mode: 'insensitive' } },
                      { commentaire: { contains: query.recherche, mode: 'insensitive' } },
                    ],
                  },
                },
              },
            ],
          }
        : {}),
      ...(query.fournisseurCode ? { fournisseurCode: query.fournisseurCode } : {}),
      ...(query.bonCommandeNumero ? { bonCommandeNumero: query.bonCommandeNumero } : {}),
      ...(query.statut ? { statut: query.statut } : {}),
      ...(query.dateDebut || query.dateFin
        ? {
            dateReception: {
              ...(query.dateDebut ? { gte: query.dateDebut } : {}),
              ...(query.dateFin ? { lte: query.dateFin } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.bonReceptionAchat.findMany({
        where,
        include: {
          fournisseur: true,
          bonCommande: true,
          _count: { select: { lignes: true } },
        },
        orderBy: [{ dateReception: 'desc' }, { creeLe: 'desc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.bonReceptionAchat.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailBonReception(numero: string) {
    const bonReception = await this.prisma.bonReceptionAchat.findUnique({
      where: { numero },
      include: {
        fournisseur: true,
        bonCommande: {
          include: {
            lignes: {
              orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
            },
          },
        },
        creePar: {
          select: { id: true, prenom: true, nom: true, email: true },
        },
        validePar: {
          select: { id: true, prenom: true, nom: true, email: true },
        },
        lignes: {
          include: {
            article: true,
            ligneCommande: {
              select: {
                id: true,
                articleCode: true,
                designation: true,
                quantite: true,
              },
            },
          },
          orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
        },
      },
    });

    if (!bonReception) {
      throw new NotFoundException(`Bon de reception ${numero} introuvable`);
    }

    return bonReception;
  }

  async creerBonReception(dto: CreerBonReceptionAchatDto, utilisateurId?: string) {
    const reception = await this.prisma.$transaction(async (transaction) => {
      const numero = dto.numero?.trim() || (await this.genererNumeroReception(transaction, dto.dateReception));
      if (await transaction.bonReceptionAchat.findUnique({ where: { numero } })) {
        throw new BadRequestException(`Le numero ${numero} existe deja`);
      }

      const fournisseur = await transaction.fournisseur.findUnique({
        where: { codeFournisseur: dto.fournisseurCode.trim() },
      });
      if (!fournisseur) {
        throw new NotFoundException(`Fournisseur ${dto.fournisseurCode} introuvable`);
      }

      const bonCommande = dto.bonCommandeNumero
        ? await transaction.bonCommandeAchat.findUnique({
            where: { numero: dto.bonCommandeNumero.trim() },
            include: {
              lignes: {
                orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
              },
            },
          })
        : null;

      if (bonCommande) {
        await this.verifierCommandePourReception(transaction, bonCommande);
      }

      const lignes = await this.preparerLignesReception(transaction, dto.lignes, bonCommande);
      if (lignes.length === 0) {
        throw new BadRequestException('Au moins une ligne est requise');
      }

      const reception = await transaction.bonReceptionAchat.create({
        data: {
          numero,
          bonCommandeNumero: bonCommande?.numero ?? dto.bonCommandeNumero?.trim() ?? null,
          fournisseurCode: fournisseur.codeFournisseur,
          dateReception: dto.dateReception,
          commentaire: dto.commentaire?.trim() || null,
          creeParId: utilisateurId ?? null,
          statut: StatutBonReceptionAchat.BROUILLON,
        },
      });

      await transaction.ligneBonReceptionAchat.createMany({
        data: lignes.map((ligne) => ({
          bonReceptionNumero: reception.numero,
          bonCommandeNumero: ligne.ligneCommandeId ? bonCommande?.numero ?? dto.bonCommandeNumero?.trim() ?? null : null,
          ligneCommandeId: ligne.ligneCommandeId,
          articleCode: ligne.articleCode,
          designation: ligne.designation,
          quantiteCommandee: ligne.quantiteCommandee,
          quantiteDejaRecue: ligne.quantiteDejaRecue,
          quantiteRecue: ligne.quantiteRecue,
          prixUnitaireHt: ligne.prixUnitaireHt,
          tauxTva: ligne.tauxTva,
          typeStockSource: ligne.typeStockSource,
          codeStockSource: ligne.codeStockSource,
          ordre: ligne.ordre,
        })),
      });

      return this.detailBonReception(numero);
    });

    const entreprise = await this.prisma.entreprise.findFirst({ select: { id: true } });
    if (entreprise?.id) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'achats.reception',
        codeModule: 'ACHATS',
        titre: 'Reception a traiter',
        message: `Le bon de reception ${reception.numero} a ete cree.`,
        module: ModuleNotification.ACHATS,
        type: 'RECEPTION_A_TRAITER',
        niveau: NiveauNotification.INFO,
        lienCible: `/achats/receptions/${encodeURIComponent(reception.numero)}`,
        donneesJson: { numero: reception.numero },
      });
    }

    return reception;
  }

  async modifierBonReception(numero: string, dto: ModifierBonReceptionAchatDto) {
    return this.prisma.$transaction(async (transaction) => {
      const bonReception = await transaction.bonReceptionAchat.findUnique({
        where: { numero },
        include: {
          lignes: true,
        },
      });

      if (!bonReception) {
        throw new NotFoundException(`Bon de reception ${numero} introuvable`);
      }

      if (bonReception.statut !== StatutBonReceptionAchat.BROUILLON) {
        throw new BadRequestException('Seul un bon de reception brouillon peut etre modifie');
      }

      const fournisseurCode = dto.fournisseurCode?.trim() ?? bonReception.fournisseurCode;
      const fournisseur = await transaction.fournisseur.findUnique({
        where: { codeFournisseur: fournisseurCode },
      });
      if (!fournisseur) {
        throw new NotFoundException(`Fournisseur ${fournisseurCode} introuvable`);
      }

      const bonCommandeNumero = dto.bonCommandeNumero?.trim() ?? bonReception.bonCommandeNumero ?? undefined;
      const bonCommande = bonCommandeNumero
        ? await transaction.bonCommandeAchat.findUnique({
            where: { numero: bonCommandeNumero },
            include: { lignes: { orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }] } },
          })
        : null;

      if (bonCommande) {
        await this.verifierCommandePourReception(transaction, bonCommande);
      }

      let lignesCalculees: LigneReceptionCalculee[] = bonReception.lignes.map((ligne) => ({
        articleCode: ligne.articleCode,
        designation: ligne.designation,
        quantiteCommandee: ligne.quantiteCommandee,
        quantiteDejaRecue: ligne.quantiteDejaRecue,
        quantiteRecue: ligne.quantiteRecue,
        prixUnitaireHt: ligne.prixUnitaireHt,
        tauxTva: ligne.tauxTva,
        typeStockSource: ligne.typeStockSource,
        codeStockSource: ligne.codeStockSource,
        ordre: ligne.ordre,
        ligneCommandeId: ligne.ligneCommandeId,
      }));

      if (dto.lignes) {
        lignesCalculees = await this.preparerLignesReception(transaction, dto.lignes, bonCommande);
        if (lignesCalculees.length === 0) {
          throw new BadRequestException('Au moins une ligne est requise');
        }
      } else if (lignesCalculees.length === 0) {
        throw new BadRequestException('Au moins une ligne est requise');
      }

      await transaction.bonReceptionAchat.update({
        where: { numero },
        data: {
          fournisseurCode: fournisseur.codeFournisseur,
          bonCommandeNumero: bonCommande?.numero ?? (dto.bonCommandeNumero === undefined ? bonReception.bonCommandeNumero : dto.bonCommandeNumero?.trim() || null),
          dateReception: dto.dateReception ?? bonReception.dateReception,
          commentaire: dto.commentaire === undefined ? bonReception.commentaire : dto.commentaire?.trim() || null,
        },
      });

      if (dto.lignes) {
        await transaction.ligneBonReceptionAchat.deleteMany({ where: { bonReceptionNumero: numero } });
        await transaction.ligneBonReceptionAchat.createMany({
          data: lignesCalculees.map((ligne) => ({
            bonReceptionNumero: numero,
            bonCommandeNumero: ligne.ligneCommandeId ? bonCommande?.numero ?? bonReception.bonCommandeNumero : null,
            ligneCommandeId: ligne.ligneCommandeId,
            articleCode: ligne.articleCode,
            designation: ligne.designation,
            quantiteCommandee: ligne.quantiteCommandee,
            quantiteDejaRecue: ligne.quantiteDejaRecue,
            quantiteRecue: ligne.quantiteRecue,
            prixUnitaireHt: ligne.prixUnitaireHt,
            tauxTva: ligne.tauxTva,
            typeStockSource: ligne.typeStockSource,
            codeStockSource: ligne.codeStockSource,
            ordre: ligne.ordre,
          })),
        });
      }

      return this.detailBonReception(numero);
    });
  }

  async validerBonReception(numero: string, utilisateurId?: string) {
    const resultat = await this.prisma.$transaction(async (transaction) => {
      const bonReception = await transaction.bonReceptionAchat.findUnique({
        where: { numero },
        include: {
          lignes: {
            include: {
              article: true,
              ligneCommande: true,
            },
            orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
          },
        },
      });

      if (!bonReception) {
        throw new NotFoundException(`Bon de reception ${numero} introuvable`);
      }

      if (bonReception.statut !== StatutBonReceptionAchat.BROUILLON) {
        throw new BadRequestException('Seul un bon de reception brouillon peut etre valide');
      }

      if (bonReception.lignes.length === 0) {
        throw new BadRequestException('Au moins une ligne est requise pour valider');
      }

      if (bonReception.bonCommandeNumero) {
        const commande = await transaction.bonCommandeAchat.findUnique({
          where: { numero: bonReception.bonCommandeNumero },
          include: { lignes: true },
        });
        if (!commande) {
          throw new NotFoundException(`Bon de commande ${bonReception.bonCommandeNumero} introuvable`);
        }
        await this.verifierCommandePourReception(transaction, commande);
      }

      const lignesStockables = await Promise.all(
        bonReception.lignes.map(async (ligne) => {
          if (!ligne.typeStockSource || !ligne.codeStockSource) {
            return null;
          }

          const source = await this.resoudreSourceStockParLigne(transaction, ligne.typeStockSource, ligne.codeStockSource);

          return {
            ligne,
            source,
          };
        }),
      );

      for (const ligneStockable of lignesStockables) {
        if (!ligneStockable) {
          continue;
        }

        const { ligne, source } = ligneStockable;
        const quantiteRecue = ligne.quantiteRecue;

        await this.appliquerImpactStockReception(transaction, source.typeElement, source.codeElement, source.unite, quantiteRecue, utilisateurId, numero);
      }

      await transaction.bonReceptionAchat.update({
        where: { numero },
        data: {
          statut: StatutBonReceptionAchat.VALIDEE,
          valideParId: utilisateurId ?? null,
          valideLe: new Date(),
        },
      });

      if (bonReception.bonCommandeNumero) {
        await this.recalculerStatutBonCommandeApresReception(transaction, bonReception.bonCommandeNumero);
      }

      return this.detailBonReception(numero);
    });

    const entreprise = await this.prisma.entreprise.findFirst({ select: { id: true } });
    if (entreprise?.id) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'achats.lecture',
        codeModule: 'ACHATS',
        titre: 'Reception achat validee',
        message: `Le bon de reception ${numero} a ete valide.`,
        module: ModuleNotification.ACHATS,
        type: 'RECEPTION_ACHAT_VALIDEE',
        niveau: NiveauNotification.SUCCESS,
        lienCible: `/achats/receptions/${encodeURIComponent(numero)}`,
        donneesJson: { numero },
      });
    }

    return resultat;
  }

  async annulerBonReception(numero: string) {
    return this.prisma.$transaction(async (transaction) => {
      const bonReception = await transaction.bonReceptionAchat.findUnique({
        where: { numero },
      });

      if (!bonReception) {
        throw new NotFoundException(`Bon de reception ${numero} introuvable`);
      }

      if (bonReception.statut !== StatutBonReceptionAchat.BROUILLON) {
        throw new BadRequestException('Seul un bon de reception brouillon peut etre annule');
      }

      return transaction.bonReceptionAchat.update({
        where: { numero },
        data: { statut: StatutBonReceptionAchat.ANNULEE },
        include: {
          fournisseur: true,
          bonCommande: true,
          lignes: {
            include: { article: true, ligneCommande: true },
            orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
          },
        },
      });
    });
  }

  async creerReceptionDepuisCommande(numeroCommande: string, utilisateurId?: string) {
    return this.prisma.$transaction(async (transaction) => {
      const bonCommande = await transaction.bonCommandeAchat.findUnique({
        where: { numero: numeroCommande },
        include: {
          fournisseur: true,
          lignes: {
            orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }],
          },
        },
      });

      if (!bonCommande) {
        throw new NotFoundException(`Bon de commande ${numeroCommande} introuvable`);
      }

      await this.verifierCommandePourReception(transaction, bonCommande);

      const lignesPrefill = await this.preparerLignesReceptionDepuisCommande(transaction, bonCommande);
      if (lignesPrefill.length === 0) {
        throw new BadRequestException('Aucune quantite restante a receptionner');
      }

      const numeroReception = await this.genererNumeroReception(transaction, new Date());
      const reception = await transaction.bonReceptionAchat.create({
        data: {
          numero: numeroReception,
          bonCommandeNumero: bonCommande.numero,
          fournisseurCode: bonCommande.fournisseurCode,
          dateReception: new Date(),
          commentaire: `Reception pre-remplie depuis ${bonCommande.numero}`,
          creeParId: utilisateurId ?? null,
          statut: StatutBonReceptionAchat.BROUILLON,
        },
      });

      await transaction.ligneBonReceptionAchat.createMany({
        data: lignesPrefill.map((ligne, index) => ({
          bonReceptionNumero: reception.numero,
          bonCommandeNumero: bonCommande.numero,
          ligneCommandeId: ligne.ligneCommandeId,
          articleCode: ligne.articleCode,
          designation: ligne.designation,
          quantiteCommandee: ligne.quantiteCommandee,
          quantiteDejaRecue: ligne.quantiteDejaRecue,
          quantiteRecue: ligne.quantiteRecue,
          prixUnitaireHt: ligne.prixUnitaireHt,
          tauxTva: ligne.tauxTva,
          typeStockSource: ligne.typeStockSource,
          codeStockSource: ligne.codeStockSource,
          ordre: ligne.ordre ?? index + 1,
        })),
      });

      return this.detailBonReception(numeroReception);
    });
  }

  private async preparerLignesReception(
    transaction: Prisma.TransactionClient,
    lignes: LigneBonReceptionAchatDto[],
    bonCommande: (BonCommandeAchat & { lignes: LigneBonCommandeAchat[] }) | null,
  ): Promise<LigneReceptionCalculee[]> {
    if (!lignes.length) {
      throw new BadRequestException('Au moins une ligne est requise');
    }

    const lignesCommandeParId = new Map<string, LigneBonCommandeAchat>();
    const lignesCommandeParArticle = new Map<string, LigneBonCommandeAchat>();

    if (bonCommande) {
      for (const ligneCommande of bonCommande.lignes) {
        lignesCommandeParId.set(ligneCommande.id, ligneCommande);
        if (!lignesCommandeParArticle.has(ligneCommande.articleCode)) {
          lignesCommandeParArticle.set(ligneCommande.articleCode, ligneCommande);
        }
      }
    }

    const resultats: LigneReceptionCalculee[] = [];

    for (const [index, ligne] of lignes.entries()) {
      const articleCode = ligne.articleCode?.trim();
      if (!articleCode) {
        throw new BadRequestException(`Ligne ${index + 1}: articleCode obligatoire`);
      }

      const article = await transaction.article.findUnique({
        where: { codeArticle: articleCode },
      });
      if (!article) {
        throw new NotFoundException(`Article ${articleCode} introuvable`);
      }

      const quantiteRecue = this.decimalStrictementPositive(
        ligne.quantiteRecue ?? '0',
        `Ligne ${index + 1}: quantiteRecue doit etre strictement positive`,
      );
      const prixUnitaireHt = this.decimalNonNegative(
        ligne.prixUnitaireHt ?? article.prixAchatHt,
        `Ligne ${index + 1}: prixUnitaireHt`,
      );
      const tauxTva = ligne.tauxTva ?? article.tauxTva;

      if (bonCommande) {
        const ligneCommande =
          (ligne.ligneCommandeId ? lignesCommandeParId.get(ligne.ligneCommandeId) : null) ??
          lignesCommandeParArticle.get(articleCode);

        if (!ligneCommande) {
          throw new BadRequestException(
            `Ligne ${index + 1}: aucune ligne de commande correspondante trouvee pour ${articleCode}`,
          );
        }

        const dejaRecueValidee = await this.quantiteDejaRecuePourLigneCommande(transaction, ligneCommande.id);
        const quantiteRestante = ligneCommande.quantite.sub(dejaRecueValidee);

        if (quantiteRecue.greaterThan(quantiteRestante)) {
          throw new BadRequestException(
            `Ligne ${index + 1}: quantite recue ${quantiteRecue.toString()} superieure au reste a receptionner ${quantiteRestante.toString()}`,
          );
        }

        resultats.push({
          articleCode: article.codeArticle,
          designation: article.designation,
          quantiteCommandee: ligneCommande.quantite,
          quantiteDejaRecue: dejaRecueValidee,
          quantiteRecue,
          prixUnitaireHt,
          tauxTva,
          typeStockSource: article.typeStockSource ?? null,
          codeStockSource: article.codeStockSource ?? null,
          ordre: ligne.ordre ? Number(ligne.ordre) : index + 1,
          ligneCommandeId: ligneCommande.id,
        });
        continue;
      }

      resultats.push({
        articleCode: article.codeArticle,
        designation: article.designation,
        quantiteCommandee: null,
        quantiteDejaRecue: new Prisma.Decimal(0),
        quantiteRecue,
        prixUnitaireHt,
        tauxTva,
        typeStockSource: article.typeStockSource ?? null,
        codeStockSource: article.codeStockSource ?? null,
        ordre: ligne.ordre ? Number(ligne.ordre) : index + 1,
        ligneCommandeId: null,
      });
    }

    return resultats;
  }

  private async preparerLignesReceptionDepuisCommande(
    transaction: Prisma.TransactionClient,
    bonCommande: BonCommandeAchat & { lignes: LigneBonCommandeAchat[] },
  ) {
    const resultats: LigneReceptionCalculee[] = [];

    for (const [index, ligneCommande] of bonCommande.lignes.entries()) {
      const dejaRecue = await this.quantiteDejaRecuePourLigneCommande(transaction, ligneCommande.id);
      const quantiteRestante = ligneCommande.quantite.sub(dejaRecue);

      if (quantiteRestante.lte(0)) {
        continue;
      }

      const article = await transaction.article.findUnique({
        where: { codeArticle: ligneCommande.articleCode },
      });
      if (!article) {
        throw new NotFoundException(`Article ${ligneCommande.articleCode} introuvable`);
      }

      resultats.push({
        articleCode: article.codeArticle,
        designation: article.designation,
        quantiteCommandee: ligneCommande.quantite,
        quantiteDejaRecue: dejaRecue,
        quantiteRecue: quantiteRestante,
        prixUnitaireHt: ligneCommande.prixUnitaireHt,
        tauxTva: ligneCommande.tauxTva,
        typeStockSource: article.typeStockSource ?? null,
        codeStockSource: article.codeStockSource ?? null,
        ordre: ligneCommande.ordre ?? index + 1,
        ligneCommandeId: ligneCommande.id,
      });
    }

    return resultats;
  }

  private async quantiteDejaRecuePourLigneCommande(
    transaction: Prisma.TransactionClient,
    ligneCommandeId: string,
  ) {
    const lignes = await transaction.ligneBonReceptionAchat.findMany({
      where: {
        ligneCommandeId,
      },
      select: {
        quantiteRecue: true,
        bonReception: {
          select: {
            statut: true,
          },
        },
      },
    });

    return lignes.reduce(
      (somme, ligne) =>
        ligne.bonReception.statut === StatutBonReceptionAchat.VALIDEE
          ? somme.add(ligne.quantiteRecue)
          : somme,
      new Prisma.Decimal(0),
    );
  }

  private async appliquerImpactStockReception(
    transaction: Prisma.TransactionClient,
    typeElement: TypeElementStock,
    codeElement: string,
    unite: UniteStock,
    quantite: Prisma.Decimal,
    utilisateurId?: string,
    reference?: string,
  ) {
    if (typeElement === TypeElementStock.MATIERE_PREMIERE) {
      await transaction.matierePremiere.update({
        where: { code: codeElement },
        data: { stockQuantite: { increment: quantite } },
      });
    } else if (typeElement === TypeElementStock.PSF) {
      await transaction.produitSemiFini.update({
        where: { code: codeElement },
        data: { stockQuantite: { increment: quantite } },
      });
    } else {
      await transaction.produitFini.update({
        where: { code: codeElement },
        data: { stockQuantite: { increment: quantite } },
      });
    }

    await transaction.mouvementStock.create({
      data: {
        typeElement,
        codeElement,
        typeMouvement: TypeMouvementStock.ENTREE,
        quantite,
        unite,
        motif: 'Reception achat',
        reference,
        utilisateurId,
      },
    });
  }

  private async recalculerStatutBonCommandeApresReception(
    transaction: Prisma.TransactionClient,
    numeroCommande: string,
  ) {
    const bonCommande = await transaction.bonCommandeAchat.findUnique({
      where: { numero: numeroCommande },
      include: { lignes: true },
    });

    if (!bonCommande) {
      return;
    }

    const recuParLigne = await Promise.all(
      bonCommande.lignes.map(async (ligneCommande) => {
        const dejaRecue = await this.quantiteDejaRecuePourLigneCommande(transaction, ligneCommande.id);
        return {
          commandee: ligneCommande.quantite,
          dejaRecue,
        };
      }),
    );

    const aReceptionPartielle = recuParLigne.some((ligne) => ligne.dejaRecue.greaterThan(0));
    const toutesCompletes = recuParLigne.every((ligne) => ligne.dejaRecue.greaterThanOrEqualTo(ligne.commandee));
    const statut = toutesCompletes
      ? StatutBonCommandeAchat.RECEPTIONNEE
      : aReceptionPartielle
        ? StatutBonCommandeAchat.PARTIELLEMENT_RECEPTIONNEE
        : StatutBonCommandeAchat.VALIDEE;

    await transaction.bonCommandeAchat.update({
      where: { numero: numeroCommande },
      data: { statut },
    });
  }

  private async verifierCommandePourReception(
    transaction: Prisma.TransactionClient,
    bonCommande: BonCommandeAchat & { lignes: LigneBonCommandeAchat[] },
  ) {
    if (bonCommande.statut === StatutBonCommandeAchat.ANNULEE) {
      throw new BadRequestException('Une commande annulee ne peut pas etre receptionnee');
    }

    if (
      bonCommande.statut !== StatutBonCommandeAchat.VALIDEE &&
      bonCommande.statut !== StatutBonCommandeAchat.PARTIELLEMENT_RECEPTIONNEE
    ) {
      throw new BadRequestException(
        'La commande doit etre validee ou partiellement receptionnee pour creer une reception',
      );
    }

    const lignes = bonCommande.lignes.length
      ? bonCommande.lignes
      : await transaction.ligneBonCommandeAchat.findMany({ where: { bonCommandeNumero: bonCommande.numero } });

    if (lignes.length === 0) {
      throw new BadRequestException('La commande ne contient aucune ligne');
    }

    const quantitesRecues = await Promise.all(
      lignes.map(async (ligneCommande) => this.quantiteDejaRecuePourLigneCommande(transaction, ligneCommande.id)),
    );
    const toutesCompletes = quantitesRecues.every((quantite, index) => quantite.greaterThanOrEqualTo(lignes[index].quantite));

    if (toutesCompletes) {
      throw new BadRequestException('Cette commande est deja totalement receptionnee');
    }
  }

  private async resoudreSourceStockParLigne(
    transaction: Prisma.TransactionClient,
    typeStockSource: TypeStockSource,
    codeStockSource: string,
  ) {
    switch (typeStockSource) {
      case TypeStockSource.MATIERE_PREMIERE: {
        const matiere = await transaction.matierePremiere.findUnique({ where: { code: codeStockSource } });
        if (!matiere) {
          throw new NotFoundException(`Matiere premiere ${codeStockSource} introuvable`);
        }
        return { typeElement: TypeElementStock.MATIERE_PREMIERE, codeElement: matiere.code, unite: matiere.unite };
      }
      case TypeStockSource.PSF: {
        const psf = await transaction.produitSemiFini.findUnique({ where: { code: codeStockSource } });
        if (!psf) {
          throw new NotFoundException(`PSF ${codeStockSource} introuvable`);
        }
        return { typeElement: TypeElementStock.PSF, codeElement: psf.code, unite: psf.uniteStock };
      }
      case TypeStockSource.PF: {
        const pf = await transaction.produitFini.findUnique({ where: { code: codeStockSource } });
        if (!pf) {
          throw new NotFoundException(`PF ${codeStockSource} introuvable`);
        }
        return { typeElement: TypeElementStock.PF, codeElement: pf.code, unite: pf.uniteStock };
      }
      default:
        throw new BadRequestException(`Type de stock source non supporte: ${String(typeStockSource)}`);
    }
  }

  private async preparerLignesCommande(
    transaction: Prisma.TransactionClient,
    lignes: LigneBonCommandeAchatDto[],
  ): Promise<LigneCommandeCalculee[]> {
    if (!lignes.length) {
      throw new BadRequestException('Au moins une ligne est requise');
    }

    const resultats: LigneCommandeCalculee[] = [];

    for (const [index, ligne] of lignes.entries()) {
      if (!ligne.articleCode?.trim()) {
        throw new BadRequestException(`Ligne ${index + 1}: articleCode obligatoire`);
      }

      const article = await transaction.article.findUnique({
        where: { codeArticle: ligne.articleCode.trim() },
      });

      if (!article) {
        throw new NotFoundException(`Article ${ligne.articleCode} introuvable`);
      }

      const quantite = this.decimalStrictementPositive(ligne.quantite, `Ligne ${index + 1}: quantite`);
      const prixUnitaireHt = this.decimalNonNegative(ligne.prixUnitaireHt ?? article.prixAchatHt, `Ligne ${index + 1}: prixUnitaireHt`);
      const tauxTva = ligne.tauxTva ?? article.tauxTva;
      const totalHt = quantite.mul(prixUnitaireHt);
      const totalTva = totalHt.mul(new Prisma.Decimal(this.tauxTvaVersPourcentage(tauxTva)).div(100));
      const totalTtc = totalHt.add(totalTva);
      const ordre = ligne.ordre !== undefined ? Number(ligne.ordre) : index + 1;

      resultats.push({
        articleCode: article.codeArticle,
        designation: article.designation,
        quantite,
        prixUnitaireHt,
        tauxTva,
        totalHt,
        totalTva,
        totalTtc,
        ordre: Number.isFinite(ordre) ? ordre : index + 1,
      });
    }

    return resultats;
  }

  private calculerTotauxCommande(lignes: LigneCommandeCalculee[]) {
    return lignes.reduce(
      (accumulateur, ligne) => ({
        totalHt: accumulateur.totalHt.add(ligne.totalHt),
        totalTva: accumulateur.totalTva.add(ligne.totalTva),
        totalTtc: accumulateur.totalTtc.add(ligne.totalTtc),
      }),
      {
        totalHt: new Prisma.Decimal(0),
        totalTva: new Prisma.Decimal(0),
        totalTtc: new Prisma.Decimal(0),
      },
    );
  }

  private tauxTvaVersPourcentage(tauxTva: TauxTvaArticle) {
    return TAUX_TVA_PAR_ENUM[tauxTva] ?? 0;
  }

  private verifierCommandeEditable(statut: StatutBonCommandeAchat) {
    if (statut !== StatutBonCommandeAchat.BROUILLON) {
      throw new BadRequestException('La commande ne peut etre modifiee que lorsqu elle est en brouillon');
    }
  }

  private async genererNumeroCommande(transaction: Prisma.TransactionClient, dateCommande: Date) {
    const annee = dateCommande.getFullYear();
    const prefixe = `BCA-${annee}-`;
    const total = await transaction.bonCommandeAchat.count({
      where: { numero: { startsWith: prefixe } },
    });
    return `${prefixe}${String(total + 1).padStart(6, '0')}`;
  }

  private async trouverFournisseurParCode(code: string) {
    const fournisseur = await this.prisma.fournisseur.findUnique({ where: { codeFournisseur: code } });
    if (!fournisseur) {
      throw new NotFoundException(`Fournisseur ${code} introuvable`);
    }
    return fournisseur;
  }

  private async verifierCodeDisponible(codeFournisseur: string) {
    const existant = await this.prisma.fournisseur.findUnique({ where: { codeFournisseur } });
    if (existant) {
      throw new BadRequestException(`Le code fournisseur ${codeFournisseur} existe deja`);
    }
  }

  private async verifierChampsUniques(
    codeExclu: string | undefined,
    matriculeFiscal?: string | null,
    rib?: string | null,
  ) {
    const conditions = [] as Array<{ champ: 'matriculeFiscal' | 'rib'; valeur: string }>;

    if (matriculeFiscal?.trim()) {
      conditions.push({ champ: 'matriculeFiscal', valeur: matriculeFiscal.trim() });
    }

    if (rib?.trim()) {
      conditions.push({ champ: 'rib', valeur: rib.trim() });
    }

    for (const condition of conditions) {
      const existant = await this.prisma.fournisseur.findFirst({
        where: {
          [condition.champ]: condition.valeur,
          ...(codeExclu ? { NOT: { codeFournisseur: codeExclu } } : {}),
        },
        select: { codeFournisseur: true },
      });

      if (existant) {
        throw new BadRequestException(
          `${condition.champ === 'matriculeFiscal' ? 'Le matricule fiscal' : 'Le RIB'} est deja utilise`,
        );
      }
    }
  }

  private formaterDonneesCreation(dto: CreerFournisseurDto): Prisma.FournisseurCreateInput {
    const plafondCredit = dto.plafondCredit !== undefined ? this.decimalNonNegative(dto.plafondCredit, 'plafondCredit') : undefined;
    const soldeCourant = dto.soldeCourant !== undefined ? this.decimalNonNegative(dto.soldeCourant, 'soldeCourant') : undefined;

    return {
      codeFournisseur: dto.codeFournisseur.trim(),
      nom: dto.nom.trim(),
      nomEntreprise: this.nettoyerOptionnel(dto.nomEntreprise),
      matriculeFiscal: this.nettoyerOptionnel(dto.matriculeFiscal),
      rib: this.nettoyerOptionnel(dto.rib),
      telephone: dto.telephone.trim(),
      email: dto.email.trim(),
      adresse: dto.adresse.trim(),
      ville: dto.ville.trim(),
      pays: dto.pays.trim(),
      plafondCredit: plafondCredit ?? new Prisma.Decimal(0),
      ...(soldeCourant !== undefined ? { soldeCourant } : {}),
      actif: dto.actif ?? true,
      notes: this.nettoyerOptionnel(dto.notes),
    };
  }

  private formaterDonneesModification(dto: ModifierFournisseurDto): Prisma.FournisseurUpdateInput {
    const plafondCredit = dto.plafondCredit !== undefined ? this.decimalNonNegative(dto.plafondCredit, 'plafondCredit') : undefined;
    const soldeCourant = dto.soldeCourant !== undefined ? this.decimalNonNegative(dto.soldeCourant, 'soldeCourant') : undefined;

    return {
      nom: dto.nom?.trim(),
      nomEntreprise: this.nettoyerOptionnel(dto.nomEntreprise),
      matriculeFiscal: this.nettoyerOptionnel(dto.matriculeFiscal),
      rib: this.nettoyerOptionnel(dto.rib),
      telephone: dto.telephone?.trim(),
      email: dto.email?.trim(),
      adresse: dto.adresse?.trim(),
      ville: dto.ville?.trim(),
      pays: dto.pays?.trim(),
      ...(plafondCredit !== undefined ? { plafondCredit } : {}),
      ...(soldeCourant !== undefined ? { soldeCourant } : {}),
      actif: dto.actif,
      notes: this.nettoyerOptionnel(dto.notes),
    };
  }

  private decimalNonNegative(valeur: string | number | Prisma.Decimal, champ: string) {
    const decimal = new Prisma.Decimal(valeur);
    if (decimal.lt(0)) {
      throw new BadRequestException(`${champ} doit etre superieur ou egal a 0`);
    }
    return decimal;
  }

  private async genererNumeroReception(transaction: Prisma.TransactionClient, dateReception: Date) {
    const annee = dateReception.getFullYear();
    const prefixe = `BRA-${annee}-`;
    const total = await transaction.bonReceptionAchat.count({
      where: { numero: { startsWith: prefixe } },
    });
    return `${prefixe}${String(total + 1).padStart(6, '0')}`;
  }

  private decimalStrictementPositive(valeur: string | number | Prisma.Decimal | undefined, champ: string) {
    if (valeur === undefined || valeur === null || valeur === '') {
      throw new BadRequestException(`${champ} est obligatoire`);
    }

    const decimal = new Prisma.Decimal(valeur);
    if (decimal.lte(0)) {
      throw new BadRequestException(`${champ} doit etre strictement superieur a 0`);
    }
    return decimal;
  }

  private nettoyerOptionnel(valeur?: string | null) {
    const nettoye = valeur?.trim();
    return nettoye ? nettoye : null;
  }

  private formaterPagination<T>(items: T[], total: number, page: number, limite: number) {
    return {
      items,
      total,
      page,
      limite,
      totalPages: Math.max(1, Math.ceil(total / limite)),
    };
  }
}
