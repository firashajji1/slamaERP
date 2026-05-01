import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AvoirVente,
  BonLivraisonVente,
  Client,
  CommandeVente,
  DevisVente,
  FactureVente,
  LigneAvoirVente,
  LigneBonLivraisonVente,
  LigneCommandeVente,
  LigneDevisVente,
  LigneFactureVente,
  ModeEncaissementClient,
  ModuleNotification,
  NiveauNotification,
  Prisma,
  StatutAvoirVente,
  StatutBonLivraisonVente,
  StatutCommandeVente,
  StatutDevisVente,
  StatutFactureVente,
  TauxTvaArticle,
  TypeArticle,
  TypeElementStock,
  TypeMouvementStock,
  TypeStockSource,
} from '@prisma/client';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreerClientVenteDto, ListerClientsVenteDto, ModifierClientVenteDto } from './dto/client-vente.dto';
import {
  CreerAvoirVenteDto,
  CreerCommandeVenteDto,
  CreerDevisVenteDto,
  CreerEncaissementClientDto,
  CreerFactureVenteDto,
  CreerLivraisonVenteDto,
  ListerDocumentsVenteDto,
  ModifierCommandeVenteDto,
  ModifierDevisVenteDto,
  ModifierFactureVenteDto,
  ModifierLivraisonVenteDto,
} from './dto/document-vente.dto';
import { LigneDocumentVenteDto } from './dto/ligne-document-vente.dto';

const TAUX_TVA_PAR_ENUM: Record<TauxTvaArticle, number> = {
  TVA_0: 0,
  TVA_7: 7,
  TVA_12: 12,
  TVA_19: 19,
};

type LigneCalculee = {
  articleId: string | null;
  articleCode: string | null;
  designation: string;
  quantite: Prisma.Decimal;
  prixUnitaireHt: Prisma.Decimal;
  tauxTva: TauxTvaArticle;
  totalHt: Prisma.Decimal;
  totalTva: Prisma.Decimal;
  totalTtc: Prisma.Decimal;
  ordre: number;
  typeArticle: TypeArticle | null;
  typeStockSource: TypeStockSource | null;
  codeStockSource: string | null;
};

type LigneLivraisonCalculee = LigneCalculee & {
  ligneCommandeId: string | null;
  quantiteCommandee: Prisma.Decimal | null;
  quantiteDejaLivree: Prisma.Decimal;
};

@Injectable()
export class VentesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async dashboard(entrepriseId: string) {
    const debutMois = new Date();
    debutMois.setDate(1);
    debutMois.setHours(0, 0, 0, 0);

    const [
      clientsActifs,
      devisOuverts,
      commandesEnCours,
      livraisonsEnAttente,
      facturesImpayees,
      chiffreAffaires,
      encaissementsMois,
      clientsRecents,
      dernieresFactures,
    ] = await this.prisma.$transaction([
      this.prisma.client.count({ where: { entrepriseId, actif: true } }),
      this.prisma.devisVente.count({
        where: { entrepriseId, statut: { in: [StatutDevisVente.BROUILLON, StatutDevisVente.ENVOYE, StatutDevisVente.ACCEPTE] } },
      }),
      this.prisma.commandeVente.count({
        where: {
          entrepriseId,
          statut: {
            in: [StatutCommandeVente.BROUILLON, StatutCommandeVente.VALIDEE, StatutCommandeVente.PARTIELLEMENT_LIVREE],
          },
        },
      }),
      this.prisma.bonLivraisonVente.count({ where: { entrepriseId, statut: StatutBonLivraisonVente.BROUILLON } }),
      this.prisma.factureVente.count({
        where: { entrepriseId, statut: { in: [StatutFactureVente.VALIDEE, StatutFactureVente.PARTIELLEMENT_PAYEE] } },
      }),
      this.prisma.factureVente.aggregate({
        where: { entrepriseId, statut: { in: [StatutFactureVente.VALIDEE, StatutFactureVente.PARTIELLEMENT_PAYEE, StatutFactureVente.PAYEE] } },
        _sum: { totalTtc: true },
      }),
      this.prisma.encaissementClient.aggregate({
        where: { entrepriseId, dateEncaissement: { gte: debutMois } },
        _sum: { montant: true },
      }),
      this.prisma.client.findMany({ where: { entrepriseId }, orderBy: { creeLe: 'desc' }, take: 5 }),
      this.prisma.factureVente.findMany({
        where: { entrepriseId },
        include: { client: true },
        orderBy: [{ dateDocument: 'desc' }, { creeLe: 'desc' }],
        take: 5,
      }),
    ]);

    return {
      clientsActifs,
      devisOuverts,
      commandesEnCours,
      livraisonsEnAttente,
      facturesImpayees,
      chiffreAffairesPeriode: chiffreAffaires._sum.totalTtc ?? new Prisma.Decimal(0),
      encaissementsMois: encaissementsMois._sum.montant ?? new Prisma.Decimal(0),
      clientsRecents,
      dernieresFactures,
    };
  }

  async listerClients(entrepriseId: string, query: ListerClientsVenteDto) {
    const where: Prisma.ClientWhereInput = {
      entrepriseId,
      ...(query.recherche
        ? {
            OR: [
              { codeClient: { contains: query.recherche, mode: 'insensitive' } },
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
      this.prisma.client.findMany({
        where,
        orderBy: [{ actif: 'desc' }, { codeClient: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.client.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailClient(entrepriseId: string, codeClient: string) {
    const client = await this.trouverClientParCode(entrepriseId, codeClient);

    const [devis, commandes, factures, encaissements] = await this.prisma.$transaction([
      this.prisma.devisVente.findMany({ where: { clientId: client.id }, orderBy: { dateDocument: 'desc' }, take: 10 }),
      this.prisma.commandeVente.findMany({ where: { clientId: client.id }, orderBy: { dateDocument: 'desc' }, take: 10 }),
      this.prisma.factureVente.findMany({ where: { clientId: client.id }, orderBy: { dateDocument: 'desc' }, take: 10 }),
      this.prisma.encaissementClient.findMany({ where: { clientId: client.id }, orderBy: { dateEncaissement: 'desc' }, take: 10 }),
    ]);

    return {
      ...client,
      disponible: new Prisma.Decimal(client.plafondCredit).sub(client.soldeCourant),
      devis,
      commandes,
      factures,
      encaissements,
    };
  }

  async creerClient(entrepriseId: string, dto: CreerClientVenteDto) {
    await this.verifierClientUnique(entrepriseId, dto.codeClient.trim(), dto.matriculeFiscal);
    return this.prisma.client.create({ data: this.formaterClientCreate(entrepriseId, dto) });
  }

  async modifierClient(entrepriseId: string, codeClient: string, dto: ModifierClientVenteDto) {
    const client = await this.trouverClientParCode(entrepriseId, codeClient);
    await this.verifierClientUnique(entrepriseId, client.codeClient, dto.matriculeFiscal, client.codeClient);

    return this.prisma.client.update({
      where: { codeClient: client.codeClient },
      data: this.formaterClientUpdate(dto),
    });
  }

  async supprimerClient(entrepriseId: string, codeClient: string) {
    await this.trouverClientParCode(entrepriseId, codeClient);
    return this.prisma.client.update({
      where: { codeClient },
      data: { actif: false },
    });
  }

  async listerDevis(entrepriseId: string, query: ListerDocumentsVenteDto) {
    return this.listerDocuments(
      this.prisma.devisVente,
      entrepriseId,
      query,
      'devis',
      { client: true, _count: { select: { lignes: true, commandes: true } } },
    );
  }

  async detailDevis(entrepriseId: string, numero: string) {
    const devis = await this.prisma.devisVente.findFirst({
      where: { entrepriseId, numero },
      include: {
        client: true,
        lignes: { include: { article: true }, orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }] },
        commandes: true,
      },
    });
    if (!devis) {
      throw new NotFoundException(`Devis ${numero} introuvable`);
    }
    return {
      ...devis,
      disponibleCredit: new Prisma.Decimal(devis.client.plafondCredit).sub(devis.client.soldeCourant),
    };
  }

  async creerDevis(entrepriseId: string, dto: CreerDevisVenteDto) {
    const devis = await this.prisma.$transaction(async (tx) => {
      const client = await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode);
      const numero = dto.numero?.trim() || (await this.genererNumeroDocument(tx, 'DV', 'devisVente', dto.dateDocument));
      await this.verifierNumeroDisponible(tx.devisVente, numero);
      const lignes = await this.preparerLignes(tx, dto.lignes);
      const totaux = this.calculerTotaux(lignes);

      await tx.devisVente.create({
        data: {
          entrepriseId,
          numero,
          clientId: client.id,
          dateDocument: new Date(dto.dateDocument),
          statut: dto.statut ?? StatutDevisVente.BROUILLON,
          commentaire: this.nettoyer(dto.commentaire),
          ...totaux,
        },
      });

      await tx.ligneDevisVente.createMany({
        data: lignes.map((ligne) => ({
          devisNumero: numero,
          articleId: ligne.articleId,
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

      return this.detailDevis(entrepriseId, numero);
    });

    await this.notifierVentes({
      entrepriseId,
      titre: 'Nouveau devis cree',
      message: `Le devis ${devis.numero} a ete cree pour ${devis.client?.nomEntreprise || devis.client?.nom || devis.clientId}.`,
      type: 'DEVIS_CREE',
      niveau: NiveauNotification.INFO,
      lien: `/ventes/devis/${encodeURIComponent(devis.numero)}`,
      donneesJson: { numero: devis.numero, clientCode: devis.client?.codeClient ?? null },
    });

    return devis;
  }

  async modifierDevis(entrepriseId: string, numero: string, dto: ModifierDevisVenteDto) {
    return this.prisma.$transaction(async (tx) => {
      const devis = await tx.devisVente.findFirst({ where: { entrepriseId, numero }, include: { lignes: true } });
      if (!devis) {
        throw new NotFoundException(`Devis ${numero} introuvable`);
      }
      if (
        devis.statut !== StatutDevisVente.BROUILLON &&
        devis.statut !== StatutDevisVente.ENVOYE
      ) {
        throw new BadRequestException('Ce devis ne peut plus etre modifie');
      }

      const client = dto.clientCode ? await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode) : await tx.client.findUniqueOrThrow({ where: { id: devis.clientId } });
      const lignes = dto.lignes ? await this.preparerLignes(tx, dto.lignes) : devis.lignes.map((ligne) => this.mapperLigneExistante(ligne));
      const totaux = this.calculerTotaux(lignes);

      await tx.devisVente.update({
        where: { numero },
        data: {
          clientId: client.id,
          dateDocument: dto.dateDocument ? new Date(dto.dateDocument) : devis.dateDocument,
          commentaire: dto.commentaire === undefined ? devis.commentaire : this.nettoyer(dto.commentaire),
          statut: dto.statut ?? devis.statut,
          ...totaux,
        },
      });

      if (dto.lignes) {
        await tx.ligneDevisVente.deleteMany({ where: { devisNumero: numero } });
        await tx.ligneDevisVente.createMany({
          data: lignes.map((ligne) => ({
            devisNumero: numero,
            articleId: ligne.articleId,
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

      return this.detailDevis(entrepriseId, numero);
    });
  }

  async validerDevis(entrepriseId: string, numero: string) {
    const devis = await this.prisma.devisVente.findFirst({ where: { entrepriseId, numero }, include: { lignes: true } });
    if (!devis) {
      throw new NotFoundException(`Devis ${numero} introuvable`);
    }
    if (devis.statut !== StatutDevisVente.BROUILLON) {
      throw new BadRequestException('Seul un devis brouillon peut etre valide');
    }
    const resultat = await this.prisma.devisVente.update({ where: { numero }, data: { statut: StatutDevisVente.ACCEPTE } });

    await this.notifierVentes({
      entrepriseId,
      titre: 'Devis accepte',
      message: `Le devis ${numero} a ete accepte.`,
      type: 'DEVIS_ACCEPTE',
      niveau: NiveauNotification.SUCCESS,
      lien: `/ventes/devis/${encodeURIComponent(numero)}`,
      donneesJson: { numero },
    });

    return resultat;
  }

  async annulerDevis(entrepriseId: string, numero: string) {
    await this.exigerDocumentEntreprise('devisVente', entrepriseId, numero, 'Devis');
    return this.prisma.devisVente.update({ where: { numero }, data: { statut: StatutDevisVente.ANNULE } });
  }

  async listerCommandes(entrepriseId: string, query: ListerDocumentsVenteDto) {
    return this.listerDocuments(
      this.prisma.commandeVente,
      entrepriseId,
      query,
      'commandes',
      { client: true, devis: true, _count: { select: { lignes: true, livraisons: true, factures: true } } },
    );
  }

  async detailCommande(entrepriseId: string, numero: string) {
    const commande = await this.prisma.commandeVente.findFirst({
      where: { entrepriseId, numero },
      include: {
        client: true,
        devis: true,
        lignes: { include: { article: true }, orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }] },
        livraisons: true,
        factures: true,
      },
    });
    if (!commande) {
      throw new NotFoundException(`Commande ${numero} introuvable`);
    }
    return {
      ...commande,
      disponibleCredit: new Prisma.Decimal(commande.client.plafondCredit).sub(commande.client.soldeCourant),
      alertePlafond: new Prisma.Decimal(commande.client.soldeCourant).add(commande.totalTtc).gt(commande.client.plafondCredit),
    };
  }

  async creerCommande(entrepriseId: string, dto: CreerCommandeVenteDto) {
    const commande = await this.prisma.$transaction(async (tx) => {
      const client = await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode);
      const numero = dto.numero?.trim() || (await this.genererNumeroDocument(tx, 'BCV', 'commandeVente', dto.dateDocument));
      await this.verifierNumeroDisponible(tx.commandeVente, numero);

      if (dto.devisNumero) {
        const devis = await tx.devisVente.findFirst({ where: { entrepriseId, numero: dto.devisNumero } });
        if (!devis) {
          throw new NotFoundException(`Devis ${dto.devisNumero} introuvable`);
        }
        if (
          devis.statut !== StatutDevisVente.ACCEPTE &&
          devis.statut !== StatutDevisVente.TRANSFORME
        ) {
          throw new BadRequestException('Le devis doit etre accepte avant transformation');
        }
      }

      const lignes = await this.preparerLignes(tx, dto.lignes);
      const totaux = this.calculerTotaux(lignes);

      await tx.commandeVente.create({
        data: {
          entrepriseId,
          numero,
          clientId: client.id,
          devisNumero: this.nettoyer(dto.devisNumero),
          dateDocument: new Date(dto.dateDocument),
          statut: dto.statut ?? StatutCommandeVente.BROUILLON,
          commentaire: this.nettoyer(dto.commentaire),
          ...totaux,
        },
      });

      await tx.ligneCommandeVente.createMany({
        data: lignes.map((ligne) => ({
          commandeNumero: numero,
          articleId: ligne.articleId,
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

      if (dto.devisNumero) {
        await tx.devisVente.update({
          where: { numero: dto.devisNumero },
          data: { statut: StatutDevisVente.TRANSFORME },
        });
      }

      return this.detailCommande(entrepriseId, numero);
    });

    await this.notifierVentes({
      entrepriseId,
      titre: 'Commande vente creee',
      message: `La commande ${commande.numero} a ete creee.`,
      type: 'COMMANDE_VENTE_CREEE',
      niveau: NiveauNotification.INFO,
      lien: `/ventes/commandes/${encodeURIComponent(commande.numero)}`,
      donneesJson: { numero: commande.numero, clientCode: commande.client?.codeClient ?? null },
    });

    return commande;
  }

  async modifierCommande(entrepriseId: string, numero: string, dto: ModifierCommandeVenteDto) {
    return this.prisma.$transaction(async (tx) => {
      const commande = await tx.commandeVente.findFirst({ where: { entrepriseId, numero }, include: { lignes: true } });
      if (!commande) {
        throw new NotFoundException(`Commande ${numero} introuvable`);
      }
      if (commande.statut !== StatutCommandeVente.BROUILLON) {
        throw new BadRequestException('Seule une commande brouillon peut etre modifiee');
      }

      const client = dto.clientCode ? await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode) : await tx.client.findUniqueOrThrow({ where: { id: commande.clientId } });
      const lignes = dto.lignes ? await this.preparerLignes(tx, dto.lignes) : commande.lignes.map((ligne) => this.mapperLigneExistante(ligne));
      const totaux = this.calculerTotaux(lignes);

      await tx.commandeVente.update({
        where: { numero },
        data: {
          clientId: client.id,
          devisNumero: dto.devisNumero === undefined ? commande.devisNumero : this.nettoyer(dto.devisNumero),
          dateDocument: dto.dateDocument ? new Date(dto.dateDocument) : commande.dateDocument,
          commentaire: dto.commentaire === undefined ? commande.commentaire : this.nettoyer(dto.commentaire),
          ...totaux,
        },
      });

      if (dto.lignes) {
        await tx.ligneCommandeVente.deleteMany({ where: { commandeNumero: numero } });
        await tx.ligneCommandeVente.createMany({
          data: lignes.map((ligne) => ({
            commandeNumero: numero,
            articleId: ligne.articleId,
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

      return this.detailCommande(entrepriseId, numero);
    });
  }

  async validerCommande(entrepriseId: string, numero: string) {
    const commande = await this.prisma.commandeVente.findFirst({ where: { entrepriseId, numero }, include: { client: true } });
    if (!commande) {
      throw new NotFoundException(`Commande ${numero} introuvable`);
    }
    if (commande.statut !== StatutCommandeVente.BROUILLON) {
      throw new BadRequestException('Seule une commande brouillon peut etre validee');
    }
    const resultat = await this.prisma.commandeVente.update({ where: { numero }, data: { statut: StatutCommandeVente.VALIDEE } });

    await this.notifierVentes({
      entrepriseId,
      titre: 'Commande vente validee',
      message: `La commande ${numero} a ete validee.`,
      type: 'COMMANDE_VENTE_VALIDEE',
      niveau: NiveauNotification.SUCCESS,
      lien: `/ventes/commandes/${encodeURIComponent(numero)}`,
      donneesJson: { numero },
    });

    return resultat;
  }

  async annulerCommande(entrepriseId: string, numero: string) {
    await this.exigerDocumentEntreprise('commandeVente', entrepriseId, numero, 'Commande');
    return this.prisma.commandeVente.update({ where: { numero }, data: { statut: StatutCommandeVente.ANNULEE } });
  }

  async listerLivraisons(entrepriseId: string, query: ListerDocumentsVenteDto) {
    return this.listerDocuments(
      this.prisma.bonLivraisonVente,
      entrepriseId,
      query,
      'livraisons',
      { client: true, commande: true, _count: { select: { lignes: true, factures: true } } },
    );
  }

  async detailLivraison(entrepriseId: string, numero: string) {
    const livraison = await this.prisma.bonLivraisonVente.findFirst({
      where: { entrepriseId, numero },
      include: {
        client: true,
        commande: true,
        lignes: { include: { article: true, ligneCommande: true }, orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }] },
        factures: true,
      },
    });
    if (!livraison) {
      throw new NotFoundException(`Livraison ${numero} introuvable`);
    }
    return livraison;
  }

  async creerLivraison(entrepriseId: string, dto: CreerLivraisonVenteDto) {
    const livraison = await this.prisma.$transaction(async (tx) => {
      const client = await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode);
      const numero = dto.numero?.trim() || (await this.genererNumeroDocument(tx, 'BLV', 'bonLivraisonVente', dto.dateDocument));
      await this.verifierNumeroDisponible(tx.bonLivraisonVente, numero);
      const commande = dto.commandeNumero
        ? await tx.commandeVente.findFirst({ where: { entrepriseId, numero: dto.commandeNumero }, include: { lignes: true } })
        : null;

      if (dto.commandeNumero && !commande) {
        throw new NotFoundException(`Commande ${dto.commandeNumero} introuvable`);
      }
      if (
        commande &&
        commande.statut !== StatutCommandeVente.VALIDEE &&
        commande.statut !== StatutCommandeVente.PARTIELLEMENT_LIVREE
      ) {
        throw new BadRequestException('La commande doit etre validee avant livraison');
      }

      const lignes = await this.preparerLignesLivraison(tx, dto.lignes, commande);
      const totaux = this.calculerTotaux(lignes);

      await tx.bonLivraisonVente.create({
        data: {
          entrepriseId,
          numero,
          clientId: client.id,
          commandeNumero: this.nettoyer(dto.commandeNumero),
          dateDocument: new Date(dto.dateDocument),
          statut: dto.statut ?? StatutBonLivraisonVente.BROUILLON,
          commentaire: this.nettoyer(dto.commentaire),
          ...totaux,
        },
      });

      await tx.ligneBonLivraisonVente.createMany({
        data: lignes.map((ligne) => ({
          livraisonNumero: numero,
          commandeNumero: this.nettoyer(dto.commandeNumero),
          ligneCommandeId: ligne.ligneCommandeId,
          articleId: ligne.articleId,
          articleCode: ligne.articleCode,
          designation: ligne.designation,
          quantiteCommandee: ligne.quantiteCommandee,
          quantiteDejaLivree: ligne.quantiteDejaLivree,
          quantiteLivree: ligne.quantite,
          prixUnitaireHt: ligne.prixUnitaireHt,
          tauxTva: ligne.tauxTva,
          totalHt: ligne.totalHt,
          totalTva: ligne.totalTva,
          totalTtc: ligne.totalTtc,
          ordre: ligne.ordre,
        })),
      });

      return this.detailLivraison(entrepriseId, numero);
    });

    await this.notifierVentes({
      entrepriseId,
      titre: 'Livraison a preparer',
      message: `Le bon de livraison ${livraison.numero} a ete cree.`,
      type: 'LIVRAISON_A_PREPARER',
      niveau: NiveauNotification.WARNING,
      lien: `/ventes/livraisons/${encodeURIComponent(livraison.numero)}`,
      donneesJson: { numero: livraison.numero, commandeNumero: livraison.commandeNumero ?? null },
    });

    return livraison;
  }

  async modifierLivraison(entrepriseId: string, numero: string, dto: ModifierLivraisonVenteDto) {
    return this.prisma.$transaction(async (tx) => {
      const livraison = await tx.bonLivraisonVente.findFirst({ where: { entrepriseId, numero }, include: { lignes: true } });
      if (!livraison) {
        throw new NotFoundException(`Livraison ${numero} introuvable`);
      }
      if (livraison.statut !== StatutBonLivraisonVente.BROUILLON) {
        throw new BadRequestException('Seule une livraison brouillon peut etre modifiee');
      }

      const client = dto.clientCode ? await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode) : await tx.client.findUniqueOrThrow({ where: { id: livraison.clientId } });
      const commandeNumero = dto.commandeNumero === undefined ? livraison.commandeNumero : this.nettoyer(dto.commandeNumero);
      const commande = commandeNumero
        ? await tx.commandeVente.findFirst({ where: { entrepriseId, numero: commandeNumero }, include: { lignes: true } })
        : null;
      const lignes = dto.lignes
        ? await this.preparerLignesLivraison(tx, dto.lignes, commande)
        : livraison.lignes.map((ligne) => ({
            ...this.mapperLigneExistante(ligne, 'quantiteLivree'),
            ligneCommandeId: ligne.ligneCommandeId,
            quantiteCommandee: ligne.quantiteCommandee,
            quantiteDejaLivree: ligne.quantiteDejaLivree,
          }));
      const totaux = this.calculerTotaux(lignes);

      await tx.bonLivraisonVente.update({
        where: { numero },
        data: {
          clientId: client.id,
          commandeNumero,
          dateDocument: dto.dateDocument ? new Date(dto.dateDocument) : livraison.dateDocument,
          commentaire: dto.commentaire === undefined ? livraison.commentaire : this.nettoyer(dto.commentaire),
          ...totaux,
        },
      });

      if (dto.lignes) {
        await tx.ligneBonLivraisonVente.deleteMany({ where: { livraisonNumero: numero } });
        await tx.ligneBonLivraisonVente.createMany({
          data: lignes.map((ligne) => ({
            livraisonNumero: numero,
            commandeNumero,
            ligneCommandeId: ligne.ligneCommandeId,
            articleId: ligne.articleId,
            articleCode: ligne.articleCode,
            designation: ligne.designation,
            quantiteCommandee: ligne.quantiteCommandee,
            quantiteDejaLivree: ligne.quantiteDejaLivree,
            quantiteLivree: ligne.quantite,
            prixUnitaireHt: ligne.prixUnitaireHt,
            tauxTva: ligne.tauxTva,
            totalHt: ligne.totalHt,
            totalTva: ligne.totalTva,
            totalTtc: ligne.totalTtc,
            ordre: ligne.ordre,
          })),
        });
      }

      return this.detailLivraison(entrepriseId, numero);
    });
  }

  async validerLivraison(entrepriseId: string, numero: string, utilisateurId: string) {
    const livraison = await this.prisma.$transaction(async (tx) => {
      const livraison = await tx.bonLivraisonVente.findFirst({
        where: { entrepriseId, numero },
        include: { lignes: true, commande: { include: { lignes: true } } },
      });
      if (!livraison) {
        throw new NotFoundException(`Livraison ${numero} introuvable`);
      }
      if (livraison.statut !== StatutBonLivraisonVente.BROUILLON) {
        throw new BadRequestException('Seule une livraison brouillon peut etre validee');
      }

      for (const ligne of livraison.lignes) {
        await this.appliquerImpactStockLivraison(tx, ligne, utilisateurId, numero);
      }

      await tx.bonLivraisonVente.update({
        where: { numero },
        data: { statut: StatutBonLivraisonVente.VALIDEE },
      });

      if (livraison.commandeNumero) {
        await this.recalculerStatutCommande(tx, livraison.commandeNumero);
      }

      return this.detailLivraison(entrepriseId, numero);
    });

    await this.notifierVentes({
      entrepriseId,
      titre: 'Livraison validee',
      message: `Le bon de livraison ${numero} a ete valide.`,
      type: 'LIVRAISON_VALIDEE',
      niveau: NiveauNotification.SUCCESS,
      lien: `/ventes/livraisons/${encodeURIComponent(numero)}`,
      donneesJson: { numero, utilisateurId },
    });

    return livraison;
  }

  async listerFactures(entrepriseId: string, query: ListerDocumentsVenteDto) {
    return this.listerDocuments(
      this.prisma.factureVente,
      entrepriseId,
      query,
      'factures',
      { client: true, commande: true, livraison: true, _count: { select: { lignes: true, encaissements: true, avoirs: true } } },
    );
  }

  async detailFacture(entrepriseId: string, numero: string) {
    const facture = await this.prisma.factureVente.findFirst({
      where: { entrepriseId, numero },
      include: {
        client: true,
        commande: true,
        livraison: true,
        lignes: { include: { article: true }, orderBy: [{ ordre: 'asc' }, { creeLe: 'asc' }] },
        avoirs: true,
        encaissements: true,
      },
    });
    if (!facture) {
      throw new NotFoundException(`Facture ${numero} introuvable`);
    }
    return facture;
  }

  async creerFacture(entrepriseId: string, dto: CreerFactureVenteDto) {
    const facture = await this.prisma.$transaction(async (tx) => {
      const client = await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode);
      const numero = dto.numero?.trim() || (await this.genererNumeroDocument(tx, 'FV', 'factureVente', dto.dateDocument));
      await this.verifierNumeroDisponible(tx.factureVente, numero);

      const commande = dto.commandeNumero
        ? await tx.commandeVente.findFirst({ where: { entrepriseId, numero: dto.commandeNumero } })
        : null;
      const livraison = dto.livraisonNumero
        ? await tx.bonLivraisonVente.findFirst({ where: { entrepriseId, numero: dto.livraisonNumero } })
        : null;
      if (dto.commandeNumero && !commande) {
        throw new NotFoundException(`Commande ${dto.commandeNumero} introuvable`);
      }
      if (dto.livraisonNumero && !livraison) {
        throw new NotFoundException(`Livraison ${dto.livraisonNumero} introuvable`);
      }

      const lignes = await this.preparerLignes(tx, dto.lignes);
      const totaux = this.calculerTotaux(lignes);

      await tx.factureVente.create({
        data: {
          entrepriseId,
          numero,
          clientId: client.id,
          commandeNumero: this.nettoyer(dto.commandeNumero),
          livraisonNumero: this.nettoyer(dto.livraisonNumero),
          dateDocument: new Date(dto.dateDocument),
          statut: dto.statut ?? StatutFactureVente.BROUILLON,
          commentaire: this.nettoyer(dto.commentaire),
          ...totaux,
        },
      });

      await tx.ligneFactureVente.createMany({
        data: lignes.map((ligne) => ({
          factureNumero: numero,
          commandeNumero: this.nettoyer(dto.commandeNumero),
          livraisonNumero: this.nettoyer(dto.livraisonNumero),
          articleId: ligne.articleId,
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

      return this.detailFacture(entrepriseId, numero);
    });

    await this.notifierVentes({
      entrepriseId,
      titre: 'Facture vente creee',
      message: `La facture ${facture.numero} a ete creee.`,
      type: 'FACTURE_VENTE_CREEE',
      niveau: NiveauNotification.INFO,
      lien: `/ventes/factures/${encodeURIComponent(facture.numero)}`,
      donneesJson: { numero: facture.numero, clientCode: facture.client?.codeClient ?? null },
    });

    return facture;
  }

  async modifierFacture(entrepriseId: string, numero: string, dto: ModifierFactureVenteDto) {
    return this.prisma.$transaction(async (tx) => {
      const facture = await tx.factureVente.findFirst({ where: { entrepriseId, numero }, include: { lignes: true } });
      if (!facture) {
        throw new NotFoundException(`Facture ${numero} introuvable`);
      }
      if (facture.statut !== StatutFactureVente.BROUILLON) {
        throw new BadRequestException('Seule une facture brouillon peut etre modifiee');
      }

      const client = dto.clientCode ? await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode) : await tx.client.findUniqueOrThrow({ where: { id: facture.clientId } });
      const lignes = dto.lignes ? await this.preparerLignes(tx, dto.lignes) : facture.lignes.map((ligne) => this.mapperLigneExistante(ligne));
      const totaux = this.calculerTotaux(lignes);

      await tx.factureVente.update({
        where: { numero },
        data: {
          clientId: client.id,
          commandeNumero: dto.commandeNumero === undefined ? facture.commandeNumero : this.nettoyer(dto.commandeNumero),
          livraisonNumero: dto.livraisonNumero === undefined ? facture.livraisonNumero : this.nettoyer(dto.livraisonNumero),
          dateDocument: dto.dateDocument ? new Date(dto.dateDocument) : facture.dateDocument,
          commentaire: dto.commentaire === undefined ? facture.commentaire : this.nettoyer(dto.commentaire),
          ...totaux,
        },
      });

      if (dto.lignes) {
        await tx.ligneFactureVente.deleteMany({ where: { factureNumero: numero } });
        await tx.ligneFactureVente.createMany({
          data: lignes.map((ligne) => ({
            factureNumero: numero,
            commandeNumero: dto.commandeNumero === undefined ? facture.commandeNumero : this.nettoyer(dto.commandeNumero),
            livraisonNumero: dto.livraisonNumero === undefined ? facture.livraisonNumero : this.nettoyer(dto.livraisonNumero),
            articleId: ligne.articleId,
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

      return this.detailFacture(entrepriseId, numero);
    });
  }

  async validerFacture(entrepriseId: string, numero: string) {
    const facture = await this.prisma.$transaction(async (tx) => {
      const facture = await tx.factureVente.findFirst({ where: { entrepriseId, numero } });
      if (!facture) {
        throw new NotFoundException(`Facture ${numero} introuvable`);
      }
      if (facture.statut !== StatutFactureVente.BROUILLON) {
        throw new BadRequestException('Seule une facture brouillon peut etre validee');
      }

      await tx.factureVente.update({
        where: { numero },
        data: { statut: StatutFactureVente.VALIDEE },
      });

      await tx.client.update({
        where: { id: facture.clientId },
        data: { soldeCourant: { increment: facture.totalTtc } },
      });

      if (facture.commandeNumero) {
        await tx.commandeVente.update({
          where: { numero: facture.commandeNumero },
          data: { statut: StatutCommandeVente.FACTUREE },
        });
      }

      return this.detailFacture(entrepriseId, numero);
    });

    await this.notifierVentes({
      entrepriseId,
      titre: 'Facture a suivre',
      message: `La facture ${numero} a ete validee et reste a encaisser.`,
      type: 'FACTURE_IMPAYEE',
      niveau: NiveauNotification.WARNING,
      lien: `/ventes/factures/${encodeURIComponent(numero)}`,
      donneesJson: { numero, clientCode: facture.client?.codeClient ?? null },
    });

    const plafondCredit = Number(facture.client?.plafondCredit ?? 0);
    const soldeCourant = Number(facture.client?.soldeCourant ?? 0);
    const ratio = plafondCredit > 0 ? soldeCourant / plafondCredit : 0;
    if (plafondCredit > 0 && ratio >= 1) {
      await this.notifierVentes({
        entrepriseId,
        titre: 'Client depasse le plafond',
        message: `${facture.client?.codeClient ?? 'Client'} depasse son plafond de credit.`,
        type: 'CLIENT_PLAFOND_DEPASSE',
        niveau: NiveauNotification.ERROR,
        lien: `/ventes/clients/${encodeURIComponent(facture.client?.codeClient ?? '')}`,
        donneesJson: { numero, clientCode: facture.client?.codeClient ?? null },
      });
    } else if (plafondCredit > 0 && ratio >= 0.8) {
      await this.notifierVentes({
        entrepriseId,
        titre: 'Client proche du plafond',
        message: `${facture.client?.codeClient ?? 'Client'} approche son plafond de credit.`,
        type: 'CLIENT_PROCHE_PLAFOND',
        niveau: NiveauNotification.WARNING,
        lien: `/ventes/clients/${encodeURIComponent(facture.client?.codeClient ?? '')}`,
        donneesJson: { numero, clientCode: facture.client?.codeClient ?? null },
      });
    }

    return facture;
  }

  async annulerFacture(entrepriseId: string, numero: string) {
    return this.prisma.$transaction(async (tx) => {
      const facture = await tx.factureVente.findFirst({ where: { entrepriseId, numero } });
      if (!facture) {
        throw new NotFoundException(`Facture ${numero} introuvable`);
      }
      if (facture.statut === StatutFactureVente.ANNULEE) {
        throw new BadRequestException('La facture est deja annulee');
      }
      if (facture.statut === StatutFactureVente.VALIDEE || facture.statut === StatutFactureVente.PARTIELLEMENT_PAYEE || facture.statut === StatutFactureVente.PAYEE) {
        await tx.client.update({
          where: { id: facture.clientId },
          data: { soldeCourant: { decrement: facture.totalTtc } },
        });
      }
      await tx.factureVente.update({ where: { numero }, data: { statut: StatutFactureVente.ANNULEE } });
      return this.detailFacture(entrepriseId, numero);
    });
  }

  async listerAvoirs(entrepriseId: string, query: ListerDocumentsVenteDto) {
    return this.listerDocuments(
      this.prisma.avoirVente,
      entrepriseId,
      query,
      'avoirs',
      { client: true, facture: true, _count: { select: { lignes: true } } },
    );
  }

  async creerAvoir(entrepriseId: string, dto: CreerAvoirVenteDto) {
    return this.prisma.$transaction(async (tx) => {
      const client = await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode);
      const numero = dto.numero?.trim() || (await this.genererNumeroDocument(tx, 'AVV', 'avoirVente', dto.dateDocument));
      await this.verifierNumeroDisponible(tx.avoirVente, numero);
      const facture = dto.factureNumero
        ? await tx.factureVente.findFirst({ where: { entrepriseId, numero: dto.factureNumero } })
        : null;
      if (dto.factureNumero && !facture) {
        throw new NotFoundException(`Facture ${dto.factureNumero} introuvable`);
      }

      const lignes = await this.preparerLignes(tx, dto.lignes);
      const totaux = this.calculerTotaux(lignes);
      const statut = dto.statut ?? StatutAvoirVente.BROUILLON;

      await tx.avoirVente.create({
        data: {
          entrepriseId,
          numero,
          clientId: client.id,
          factureNumero: this.nettoyer(dto.factureNumero),
          dateDocument: new Date(dto.dateDocument),
          statut,
          commentaire: this.nettoyer(dto.commentaire),
          ...totaux,
        },
      });

      await tx.ligneAvoirVente.createMany({
        data: lignes.map((ligne) => ({
          avoirNumero: numero,
          articleId: ligne.articleId,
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

      if (statut === StatutAvoirVente.VALIDEE) {
        await tx.client.update({
          where: { id: client.id },
          data: { soldeCourant: { decrement: totaux.totalTtc } },
        });
      }

      return tx.avoirVente.findUnique({
        where: { numero },
        include: { client: true, facture: true, lignes: true },
      });
    });
  }

  async listerEncaissements(entrepriseId: string, query: ListerDocumentsVenteDto) {
    const where: Prisma.EncaissementClientWhereInput = {
      entrepriseId,
      ...(query.recherche
        ? {
            OR: [
              { referencePaiement: { contains: query.recherche, mode: 'insensitive' } },
              { commentaire: { contains: query.recherche, mode: 'insensitive' } },
              { client: { is: { codeClient: { contains: query.recherche, mode: 'insensitive' } } } },
            ],
          }
        : {}),
      ...(query.clientCode ? { client: { is: { codeClient: query.clientCode } } } : {}),
      ...(query.dateDebut || query.dateFin
        ? {
            dateEncaissement: {
              ...(query.dateDebut ? { gte: new Date(query.dateDebut) } : {}),
              ...(query.dateFin ? { lte: new Date(query.dateFin) } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.encaissementClient.findMany({
        where,
        include: { client: true, facture: true, creePar: { select: { prenom: true, nom: true } } },
        orderBy: [{ dateEncaissement: 'desc' }, { creeLe: 'desc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.encaissementClient.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async creerEncaissement(entrepriseId: string, utilisateurId: string, dto: CreerEncaissementClientDto) {
    return this.prisma.$transaction(async (tx) => {
      const client = await this.trouverClientParCodeTx(tx, entrepriseId, dto.clientCode);
      const montant = this.decimalStrictementPositive(dto.montant, 'montant');
      const facture = dto.factureNumero
        ? await tx.factureVente.findFirst({ where: { entrepriseId, numero: dto.factureNumero } })
        : null;
      if (dto.factureNumero && !facture) {
        throw new NotFoundException(`Facture ${dto.factureNumero} introuvable`);
      }

      const encaissement = await tx.encaissementClient.create({
        data: {
          entrepriseId,
          clientId: client.id,
          factureNumero: this.nettoyer(dto.factureNumero),
          modeEncaissement: dto.modeEncaissement,
          montant,
          dateEncaissement: new Date(dto.dateEncaissement),
          referencePaiement: this.nettoyer(dto.referencePaiement),
          commentaire: this.nettoyer(dto.commentaire),
          creeParId: utilisateurId,
        },
        include: { client: true, facture: true },
      });

      await tx.client.update({
        where: { id: client.id },
        data: { soldeCourant: { decrement: montant } },
      });

      if (facture) {
        const nouveauMontantPaye = new Prisma.Decimal(facture.montantPaye).add(montant);
        const nouveauStatut =
          nouveauMontantPaye.greaterThanOrEqualTo(facture.totalTtc)
            ? StatutFactureVente.PAYEE
            : nouveauMontantPaye.greaterThan(0)
              ? StatutFactureVente.PARTIELLEMENT_PAYEE
              : StatutFactureVente.VALIDEE;

        await tx.factureVente.update({
          where: { numero: facture.numero },
          data: {
            montantPaye: nouveauMontantPaye,
            statut: nouveauStatut,
          },
        });
      }

      return encaissement;
    });
  }

  private async notifierVentes(input: {
    entrepriseId: string;
    titre: string;
    message: string;
    type: string;
    niveau: NiveauNotification;
    lien: string;
    donneesJson?: Record<string, unknown>;
  }) {
    await this.notificationsService.createForModule({
      entrepriseId: input.entrepriseId,
      moduleMetierCode: 'VENTES',
      titre: input.titre,
      message: input.message,
      module: ModuleNotification.VENTES,
      niveau: input.niveau,
      type: input.type,
      lien: input.lien,
      donneesJson: input.donneesJson ?? null,
    });
  }

  private async listerDocuments(delegate: any, entrepriseId: string, query: ListerDocumentsVenteDto, typeRecherche: string, include: any) {
    const champDate =
      typeRecherche === 'encaissements' ? 'dateEncaissement' : 'dateDocument';

    const where: any = {
      entrepriseId,
      ...(query.recherche
        ? {
            OR: [
              { numero: { contains: query.recherche, mode: 'insensitive' } },
              { commentaire: { contains: query.recherche, mode: 'insensitive' } },
              { client: { is: { codeClient: { contains: query.recherche, mode: 'insensitive' } } } },
            ],
          }
        : {}),
      ...(query.clientCode ? { client: { is: { codeClient: query.clientCode } } } : {}),
      ...(query.statut ? { statut: query.statut } : {}),
      ...(query.dateDebut || query.dateFin
        ? {
            [champDate]: {
              ...(query.dateDebut ? { gte: new Date(query.dateDebut) } : {}),
              ...(query.dateFin ? { lte: new Date(query.dateFin) } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      delegate.findMany({
        where,
        include,
        orderBy: [{ [champDate]: 'desc' }, { creeLe: 'desc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      delegate.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  private async preparerLignes(tx: Prisma.TransactionClient, lignes: LigneDocumentVenteDto[]): Promise<LigneCalculee[]> {
    if (!lignes.length) {
      throw new BadRequestException('Au moins une ligne est requise');
    }

    const resultat: LigneCalculee[] = [];
    for (const [index, ligne] of lignes.entries()) {
      const articleCode = this.nettoyer(ligne.articleCode);
      const article = articleCode
        ? await tx.article.findUnique({ where: { codeArticle: articleCode } })
        : null;

      if (articleCode && !article) {
        throw new NotFoundException(`Article ${articleCode} introuvable`);
      }

      const quantite = this.decimalStrictementPositive(ligne.quantite, `Ligne ${index + 1}: quantite`);
      const prixUnitaireHt = this.decimalNonNegative(ligne.prixUnitaireHt, `Ligne ${index + 1}: prixUnitaireHt`);
      const designation = this.nettoyer(ligne.designation) ?? article?.designation;
      if (!designation) {
        throw new BadRequestException(`Ligne ${index + 1}: designation obligatoire`);
      }

      const totalHt = quantite.mul(prixUnitaireHt);
      const totalTva = totalHt.mul(new Prisma.Decimal(this.tauxTvaVersPourcentage(ligne.tauxTva)).div(100));
      const totalTtc = totalHt.add(totalTva);

      resultat.push({
        articleId: article?.id ?? null,
        articleCode: article?.codeArticle ?? articleCode ?? null,
        designation,
        quantite,
        prixUnitaireHt,
        tauxTva: ligne.tauxTva,
        totalHt,
        totalTva,
        totalTtc,
        ordre: ligne.ordre ?? index + 1,
        typeArticle: article?.typeArticle ?? null,
        typeStockSource: article?.typeStockSource ?? null,
        codeStockSource: article?.codeStockSource ?? null,
      });
    }
    return resultat;
  }

  private async preparerLignesLivraison(
    tx: Prisma.TransactionClient,
    lignes: LigneDocumentVenteDto[],
    commande: (CommandeVente & { lignes: LigneCommandeVente[] }) | null,
  ): Promise<LigneLivraisonCalculee[]> {
    const base = await this.preparerLignes(tx, lignes);
    const mapCommande = new Map((commande?.lignes ?? []).map((ligne) => [ligne.articleCode ?? '', ligne]));
    const resultat: LigneLivraisonCalculee[] = [];

    for (const ligne of base) {
      const ligneCommande = ligne.articleCode ? mapCommande.get(ligne.articleCode) : null;
      let quantiteCommandee: Prisma.Decimal | null = null;
      let quantiteDejaLivree = new Prisma.Decimal(0);

      if (commande && ligneCommande) {
        quantiteCommandee = ligneCommande.quantite;
        quantiteDejaLivree = await this.quantiteDejaLivreePourLigne(tx, ligneCommande.id);
        const restante = ligneCommande.quantite.sub(quantiteDejaLivree);
        if (ligne.quantite.gt(restante)) {
          throw new BadRequestException(
            `Quantite livree ${ligne.quantite.toString()} superieure au reste a livrer ${restante.toString()} pour ${ligne.designation}`,
          );
        }
      }

      resultat.push({
        ...ligne,
        ligneCommandeId: ligneCommande?.id ?? null,
        quantiteCommandee,
        quantiteDejaLivree,
      });
    }

    return resultat;
  }

  private async appliquerImpactStockLivraison(
    tx: Prisma.TransactionClient,
    ligne: LigneBonLivraisonVente,
    utilisateurId: string,
    reference: string,
  ) {
    if (!ligne.articleId) {
      return;
    }
    const article = await tx.article.findUnique({ where: { id: ligne.articleId } });
    if (!article) {
      return;
    }
    if (article.typeArticle === TypeArticle.SERVICE) {
      return;
    }
    if (!article.typeStockSource || !article.codeStockSource) {
      return;
    }
    if (article.typeStockSource === TypeStockSource.MATIERE_PREMIERE || article.typeStockSource === TypeStockSource.PSF) {
      throw new BadRequestException(
        `Livraison impossible pour ${article.codeArticle}: le type ${article.typeStockSource} ne peut pas etre sorti sans regle metier explicite`,
      );
    }

    const pf = await tx.produitFini.findUnique({ where: { code: article.codeStockSource } });
    if (!pf) {
      throw new NotFoundException(`Produit fini ${article.codeStockSource} introuvable`);
    }
    if (new Prisma.Decimal(pf.stockQuantite).lt(ligne.quantiteLivree)) {
      throw new BadRequestException(`Stock insuffisant pour ${pf.code}. Disponible ${pf.stockQuantite.toString()}`);
    }

    await tx.produitFini.update({
      where: { code: pf.code },
      data: { stockQuantite: { decrement: ligne.quantiteLivree } },
    });
    await tx.mouvementStock.create({
      data: {
        typeElement: TypeElementStock.PF,
        codeElement: pf.code,
        typeMouvement: TypeMouvementStock.SORTIE,
        quantite: ligne.quantiteLivree,
        unite: pf.uniteStock,
        motif: 'Livraison vente',
        reference,
        utilisateurId,
      },
    });
  }

  private async quantiteDejaLivreePourLigne(tx: Prisma.TransactionClient, ligneCommandeId: string) {
    const lignes = await tx.ligneBonLivraisonVente.findMany({
      where: { ligneCommandeId },
      select: {
        quantiteLivree: true,
        livraison: { select: { statut: true } },
      },
    });
    return lignes.reduce(
      (somme, item) =>
        item.livraison.statut === StatutBonLivraisonVente.VALIDEE ? somme.add(item.quantiteLivree) : somme,
      new Prisma.Decimal(0),
    );
  }

  private async recalculerStatutCommande(tx: Prisma.TransactionClient, numeroCommande: string) {
    const commande = await tx.commandeVente.findUnique({
      where: { numero: numeroCommande },
      include: { lignes: true },
    });
    if (!commande) {
      return;
    }

    const livreeParLigne = await Promise.all(
      commande.lignes.map(async (ligne) => ({
        commandee: ligne.quantite,
        livree: await this.quantiteDejaLivreePourLigne(tx, ligne.id),
      })),
    );

    const auMoinsUneLivree = livreeParLigne.some((ligne) => ligne.livree.gt(0));
    const toutesCompletes = livreeParLigne.every((ligne) => ligne.livree.gte(ligne.commandee));

    await tx.commandeVente.update({
      where: { numero: numeroCommande },
      data: {
        statut: toutesCompletes
          ? StatutCommandeVente.LIVREE
          : auMoinsUneLivree
            ? StatutCommandeVente.PARTIELLEMENT_LIVREE
            : StatutCommandeVente.VALIDEE,
      },
    });
  }

  private mapperLigneExistante(
    ligne:
      | LigneDevisVente
      | LigneCommandeVente
      | LigneFactureVente
      | LigneAvoirVente
      | LigneBonLivraisonVente,
    champQuantite: 'quantite' | 'quantiteLivree' = 'quantite',
  ): LigneCalculee {
    const quantite =
      champQuantite === 'quantite'
        ? new Prisma.Decimal((ligne as any).quantite)
        : new Prisma.Decimal((ligne as LigneBonLivraisonVente).quantiteLivree);

    return {
      articleId: (ligne as any).articleId ?? null,
      articleCode: (ligne as any).articleCode ?? null,
      designation: ligne.designation,
      quantite,
      prixUnitaireHt: new Prisma.Decimal(ligne.prixUnitaireHt),
      tauxTva: ligne.tauxTva,
      totalHt: new Prisma.Decimal(ligne.totalHt),
      totalTva: new Prisma.Decimal(ligne.totalTva),
      totalTtc: new Prisma.Decimal(ligne.totalTtc),
      ordre: ligne.ordre ?? 0,
      typeArticle: null,
      typeStockSource: null,
      codeStockSource: null,
    };
  }

  private calculerTotaux(lignes: Array<{ totalHt: Prisma.Decimal; totalTva: Prisma.Decimal; totalTtc: Prisma.Decimal }>) {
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

  private async trouverClientParCode(entrepriseId: string, codeClient: string) {
    const client = await this.prisma.client.findFirst({ where: { entrepriseId, codeClient } });
    if (!client) {
      throw new NotFoundException(`Client ${codeClient} introuvable`);
    }
    return client;
  }

  private async trouverClientParCodeTx(tx: Prisma.TransactionClient, entrepriseId: string, codeClient: string) {
    const client = await tx.client.findFirst({ where: { entrepriseId, codeClient: codeClient.trim() } });
    if (!client) {
      throw new NotFoundException(`Client ${codeClient} introuvable`);
    }
    return client;
  }

  private async verifierClientUnique(entrepriseId: string, codeClient: string, matriculeFiscal?: string | null, codeExclu?: string) {
    const clientExistant = await this.prisma.client.findFirst({
      where: {
        entrepriseId,
        codeClient,
        ...(codeExclu ? { NOT: { codeClient: codeExclu } } : {}),
      },
    });
    if (clientExistant) {
      throw new BadRequestException(`Le code client ${codeClient} existe deja`);
    }

    const matricule = this.nettoyer(matriculeFiscal);
    if (matricule) {
      const existant = await this.prisma.client.findFirst({
        where: {
          entrepriseId,
          matriculeFiscal: matricule,
          ...(codeExclu ? { NOT: { codeClient: codeExclu } } : {}),
        },
      });
      if (existant) {
        throw new BadRequestException('Le matricule fiscal est deja utilise');
      }
    }
  }

  private formaterClientCreate(entrepriseId: string, dto: CreerClientVenteDto): Prisma.ClientUncheckedCreateInput {
    return {
      entrepriseId,
      codeClient: dto.codeClient.trim(),
      nom: dto.nom.trim(),
      nomEntreprise: this.nettoyer(dto.nomEntreprise),
      matriculeFiscal: this.nettoyer(dto.matriculeFiscal),
      telephone: dto.telephone.trim(),
      email: dto.email.trim(),
      adresse: dto.adresse.trim(),
      ville: dto.ville.trim(),
      pays: dto.pays.trim(),
      plafondCredit: dto.plafondCredit ?? 0,
      soldeCourant: dto.soldeCourant ?? 0,
      actif: dto.actif ?? true,
      notes: this.nettoyer(dto.notes),
    };
  }

  private formaterClientUpdate(dto: ModifierClientVenteDto): Prisma.ClientUncheckedUpdateInput {
    return {
      ...(dto.nom !== undefined ? { nom: dto.nom.trim() } : {}),
      ...(dto.nomEntreprise !== undefined ? { nomEntreprise: this.nettoyer(dto.nomEntreprise) } : {}),
      ...(dto.matriculeFiscal !== undefined ? { matriculeFiscal: this.nettoyer(dto.matriculeFiscal) } : {}),
      ...(dto.telephone !== undefined ? { telephone: dto.telephone.trim() } : {}),
      ...(dto.email !== undefined ? { email: dto.email.trim() } : {}),
      ...(dto.adresse !== undefined ? { adresse: dto.adresse.trim() } : {}),
      ...(dto.ville !== undefined ? { ville: dto.ville.trim() } : {}),
      ...(dto.pays !== undefined ? { pays: dto.pays.trim() } : {}),
      ...(dto.plafondCredit !== undefined ? { plafondCredit: dto.plafondCredit } : {}),
      ...(dto.soldeCourant !== undefined ? { soldeCourant: dto.soldeCourant } : {}),
      ...(dto.actif !== undefined ? { actif: dto.actif } : {}),
      ...(dto.notes !== undefined ? { notes: this.nettoyer(dto.notes) } : {}),
    };
  }

  private async exigerDocumentEntreprise(delegateName: string, entrepriseId: string, numero: string, label: string) {
    const delegate = (this.prisma as any)[delegateName];
    const document = await delegate.findFirst({ where: { entrepriseId, numero } });
    if (!document) {
      throw new NotFoundException(`${label} ${numero} introuvable`);
    }
    return document;
  }

  private async verifierNumeroDisponible(delegate: any, numero: string) {
    const existant = await delegate.findUnique({ where: { numero } });
    if (existant) {
      throw new BadRequestException(`Le numero ${numero} existe deja`);
    }
  }

  private async genererNumeroDocument(tx: Prisma.TransactionClient, codeDocument: string, delegateName: string, dateDocument: string) {
    const date = new Date(dateDocument);
    const annee = date.getFullYear();
    const prefixe = `${codeDocument}-${annee}-`;
    const count = await (tx as any)[delegateName].count({
      where: { numero: { startsWith: prefixe } },
    });
    return `${prefixe}${String(count + 1).padStart(6, '0')}`;
  }

  private tauxTvaVersPourcentage(tauxTva: TauxTvaArticle) {
    return TAUX_TVA_PAR_ENUM[tauxTva] ?? 0;
  }

  private decimalStrictementPositive(valeur: string | number | Prisma.Decimal, champ: string) {
    const decimal = new Prisma.Decimal(valeur);
    if (decimal.lte(0)) {
      throw new BadRequestException(`${champ} doit etre strictement superieur a 0`);
    }
    return decimal;
  }

  private decimalNonNegative(valeur: string | number | Prisma.Decimal, champ: string) {
    const decimal = new Prisma.Decimal(valeur);
    if (decimal.lt(0)) {
      throw new BadRequestException(`${champ} doit etre superieur ou egal a 0`);
    }
    return decimal;
  }

  private nettoyer(valeur?: string | null) {
    const nettoyee = valeur?.trim();
    return nettoyee ? nettoyee : null;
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
