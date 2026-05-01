import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  Article,
  MatierePremiere,
  ModuleNotification,
  NiveauNotification,
  Prisma,
  ProduitFini,
  ProduitSemiFini,
  TypeElementStock,
  TypeMouvementStock,
  TypeTransformationStock,
  UniteStock,
} from '@prisma/client';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreerMatierePremiereDto } from './dto/creer-matiere-premiere.dto';
import { CreerRecettePfDto } from './dto/creer-recette-pf.dto';
import { CreerRecettePsfDto } from './dto/creer-recette-psf.dto';
import { CreerProduitFiniDto } from './dto/creer-produit-fini.dto';
import { CreerProduitSemiFiniDto } from './dto/creer-produit-semi-fini.dto';
import { EnregistrerMouvementStockDto } from './dto/enregistrer-mouvement-stock.dto';
import { ListerMouvementsStockDto, ListerRecettesPfDto, ListerRecettesPsfDto, ListerStockDto } from './dto/lister-stock.dto';
import { ModifierMatierePremiereDto } from './dto/modifier-matiere-premiere.dto';
import { ModifierRecettePfDto } from './dto/modifier-recette-pf.dto';
import { ModifierRecettePsfDto } from './dto/modifier-recette-psf.dto';
import { ModifierProduitFiniDto } from './dto/modifier-produit-fini.dto';
import { ModifierProduitSemiFiniDto } from './dto/modifier-produit-semi-fini.dto';
import { TransformerVersPfDto } from './dto/transformer-vers-pf.dto';
import { TransformerVersPsfDto } from './dto/transformer-vers-psf.dto';

type PrismaTransaction = Prisma.TransactionClient;

@Injectable()
export class StockService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async dashboard() {
    const debutJour = new Date();
    debutJour.setHours(0, 0, 0, 0);
    const finJour = new Date();
    finJour.setHours(23, 59, 59, 999);

    const [
      matieres,
      psf,
      pf,
      articles,
      mouvementsDuJour,
      derniersMouvements,
      dernieresTransformations,
    ] = await Promise.all([
      this.prisma.matierePremiere.findMany({
        orderBy: [{ stockQuantite: 'asc' }, { code: 'asc' }],
      }),
      this.prisma.produitSemiFini.findMany({
        include: {
          _count: { select: { recettes: true, produitsFinis: true } },
        },
        orderBy: [{ stockQuantite: 'asc' }, { code: 'asc' }],
      }),
      this.prisma.produitFini.findMany({
        include: {
          recettes: true,
        },
        orderBy: [{ stockQuantite: 'asc' }, { code: 'asc' }],
      }),
      this.prisma.article.findMany({
        where: {
          actif: true,
          typeArticle: { in: ['MATIERE_PREMIERE', 'PSF', 'PF'] },
        },
        orderBy: { codeArticle: 'asc' },
      }),
      this.prisma.mouvementStock.count({
        where: {
          creeLe: {
            gte: debutJour,
            lte: finJour,
          },
        },
      }),
      this.prisma.mouvementStock.findMany({
        include: {
          utilisateur: {
            select: { prenom: true, nom: true, email: true },
          },
        },
        orderBy: { creeLe: 'desc' },
        take: 8,
      }),
      this.prisma.transformationStock.findMany({
        include: {
          utilisateur: {
            select: { prenom: true, nom: true, email: true },
          },
        },
        orderBy: { creeLe: 'desc' },
        take: 6,
      }),
    ]);

    const articleParStock = new Map<string, Article>();
    for (const article of articles) {
      if (!article.typeStockSource || !article.codeStockSource) {
        continue;
      }
      articleParStock.set(`${article.typeStockSource}:${article.codeStockSource}`, article);
    }

    const matieresSousSeuil = matieres.filter(
      (item) =>
        this.toNumber(item.seuilAlerte) > 0 &&
        this.toNumber(item.stockQuantite) <= this.toNumber(item.seuilAlerte),
    );
    const rupturesMatieres = matieres.filter((item) => this.toNumber(item.stockQuantite) <= 0);

    const psfSousSeuil = psf.filter((item) => {
      const article = articleParStock.get(`PSF:${item.code}`);
      return this.toNumber(article?.seuilAlerte) > 0 && this.toNumber(item.stockQuantite) <= this.toNumber(article?.seuilAlerte);
    });
    const pfSousSeuil = pf.filter((item) => {
      const article = articleParStock.get(`PF:${item.code}`);
      return this.toNumber(article?.seuilAlerte) > 0 && this.toNumber(item.stockQuantite) <= this.toNumber(article?.seuilAlerte);
    });

    const rupturesPsf = psf.filter((item) => this.toNumber(item.stockQuantite) <= 0);
    const rupturesPf = pf.filter((item) => this.toNumber(item.stockQuantite) <= 0);
    const psfSansRecette = psf.filter((item) => (item._count?.recettes ?? 0) === 0);
    const pfSansRecette = pf.filter((item) => (item.recettes?.length ?? 0) === 0);
    const articlesSansPrixOuLienStock = articles.filter((article) => {
      const sansLien = !article.typeStockSource || !article.codeStockSource;
      const sansPrix = this.toNumber(article.prixAchatHt) <= 0 && this.toNumber(article.prixVenteHt) <= 0;
      return sansLien || sansPrix;
    });

    const valorisation = this.calculerValorisationStock({
      matieres,
      psf,
      pf,
      articleParStock,
    });

    return {
      resume: {
        matieresTotal: matieres.length,
        psfTotal: psf.length,
        pfTotal: pf.length,
        valeurStock: valorisation,
        matieresSousSeuil: matieresSousSeuil.length,
        psfSousSeuil: psfSousSeuil.length,
        pfSousSeuil: pfSousSeuil.length,
        ruptures: rupturesMatieres.length + rupturesPsf.length + rupturesPf.length,
        mouvementsDuJour,
        transformationsRecentes: dernieresTransformations.length,
      },
      alertes: {
        matieresSousSeuil: matieresSousSeuil.slice(0, 8),
        psfSousSeuil: psfSousSeuil.slice(0, 8),
        pfSousSeuil: pfSousSeuil.slice(0, 8),
        rupturesPsf: rupturesPsf.slice(0, 8),
        rupturesPf: rupturesPf.slice(0, 8),
        psfSansRecette: psfSansRecette.slice(0, 8),
        pfSansRecette: pfSansRecette.slice(0, 8),
        articlesSansPrixOuLienStock: articlesSansPrixOuLienStock.slice(0, 8),
        compteurs: {
          matieresSousSeuil: matieresSousSeuil.length,
          psfSousSeuil: psfSousSeuil.length,
          pfSousSeuil: pfSousSeuil.length,
          rupturesPsf: rupturesPsf.length,
          rupturesPf: rupturesPf.length,
          psfSansRecette: psfSansRecette.length,
          pfSansRecette: pfSansRecette.length,
          articlesSansPrixOuLienStock: articlesSansPrixOuLienStock.length,
        },
      },
      derniersMouvements,
      dernieresTransformations,
    };
  }

  async listerMatieres(query: ListerStockDto) {
    const where = {
      ...(query.recherche
        ? {
            OR: [
              { code: { contains: query.recherche, mode: 'insensitive' as const } },
              { nom: { contains: query.recherche, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.matierePremiere.findMany({
        where,
        orderBy: [{ stockQuantite: 'asc' }, { code: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.matierePremiere.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async listerPsf(query: ListerStockDto) {
    const where = {
      ...(query.recherche
        ? {
            OR: [
              { code: { contains: query.recherche, mode: 'insensitive' as const } },
              { designation: { contains: query.recherche, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.produitSemiFini.findMany({
        where,
        include: {
          _count: { select: { produitsFinis: true, recettes: true } },
        },
        orderBy: [{ stockQuantite: 'asc' }, { code: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.produitSemiFini.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailPsf(code: string) {
    const psf = await this.prisma.produitSemiFini.findUnique({
      where: { code },
      include: {
        produitsFinis: { orderBy: { code: 'asc' } },
        recettes: {
          include: { matiere: true },
          orderBy: { codeMatiere: 'asc' },
        },
      },
    });

    if (!psf) {
      throw new NotFoundException(`PSF ${code} introuvable`);
    }

    return psf;
  }

  async listerPf(query: ListerStockDto) {
    const where = {
      ...(query.codePsf ? { codePsf: query.codePsf } : {}),
      ...(query.recherche
        ? {
            OR: [
              { code: { contains: query.recherche, mode: 'insensitive' as const } },
              { designation: { contains: query.recherche, mode: 'insensitive' as const } },
              { codePsf: { contains: query.recherche, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.produitFini.findMany({
        where,
        include: {
          psf: true,
          recettes: true,
        },
        orderBy: [{ stockQuantite: 'asc' }, { code: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.produitFini.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailPf(code: string) {
    const pf = await this.prisma.produitFini.findUnique({
      where: { code },
      include: {
        psf: true,
        recettes: true,
      },
    });

    if (!pf) {
      throw new NotFoundException(`PF ${code} introuvable`);
    }

    return pf;
  }

  async listerPfParPsf(codePsf: string) {
    await this.verifierPsfExistant(codePsf);

    return this.prisma.produitFini.findMany({
      where: { codePsf },
      orderBy: { code: 'asc' },
    });
  }

  async listerRecettesPsf(query: ListerRecettesPsfDto) {
    const where: Prisma.RecettePsfWhereInput = {
      ...(query.codePsf ? { codePsf: query.codePsf.trim() } : {}),
      ...(query.codeMatiere ? { codeMatiere: query.codeMatiere.trim() } : {}),
      ...(query.recherche
        ? {
            OR: [
              { codePsf: { contains: query.recherche, mode: 'insensitive' } },
              { codeMatiere: { contains: query.recherche, mode: 'insensitive' } },
              { psf: { is: { designation: { contains: query.recherche, mode: 'insensitive' } } } },
              { matiere: { is: { nom: { contains: query.recherche, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.recettePsf.findMany({
        where,
        include: {
          psf: true,
          matiere: true,
        },
        orderBy: [{ codePsf: 'asc' }, { codeMatiere: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.recettePsf.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailRecettePsf(codePsf: string) {
    const psf = await this.prisma.produitSemiFini.findUnique({
      where: { code: codePsf.trim() },
      include: {
        _count: { select: { recettes: true, produitsFinis: true } },
        recettes: {
          include: { matiere: true },
          orderBy: { codeMatiere: 'asc' },
        },
      },
    });

    if (!psf) {
      throw new NotFoundException(`PSF ${codePsf} introuvable`);
    }

    return {
      codePsf: psf.code,
      psf: {
        code: psf.code,
        designation: psf.designation,
        uniteStock: psf.uniteStock,
        actif: psf.actif,
        stockQuantite: psf.stockQuantite,
      },
      recetteConfiguree: psf.recettes.length > 0,
      matieresCount: psf.recettes.length,
      pfLiesCount: psf._count.produitsFinis,
      lignes: psf.recettes,
      message: psf.recettes.length > 0 ? null : 'Recette non configuree',
    };
  }

  async creerRecettePsf(dto: CreerRecettePsfDto) {
    const codePsf = dto.codePsf.trim();
    const codeMatiere = dto.codeMatiere.trim();
    const quantiteMatiereParUnitePsf = this.decimalPositive(
      dto.quantiteMatiereParUnitePsf,
      'La quantite matiere par unite de PSF doit etre strictement positive',
    );
    const matiere = await this.verifierMatiereExistante(codeMatiere);
    await this.verifierPsfExistant(codePsf);
    this.verifierUniteRecettePsf(dto.unite, matiere.unite, codeMatiere);
    await this.verifierDoublonRecettePsf(codePsf, codeMatiere);

    return this.prisma.recettePsf.create({
      data: {
        codePsf,
        codeMatiere,
        quantiteMatiereParUnitePsf,
        unite: dto.unite,
      },
      include: {
        psf: true,
        matiere: true,
      },
    });
  }

  async modifierRecettePsf(id: string, dto: ModifierRecettePsfDto) {
    const recette = await this.prisma.recettePsf.findUnique({ where: { id } });

    if (!recette) {
      throw new NotFoundException(`Recette PSF ${id} introuvable`);
    }

    const codePsf = dto.codePsf?.trim() ?? recette.codePsf;
    const codeMatiere = dto.codeMatiere?.trim() ?? recette.codeMatiere;
    const quantiteMatiereParUnitePsf =
      dto.quantiteMatiereParUnitePsf !== undefined
        ? this.decimalPositive(
            dto.quantiteMatiereParUnitePsf,
            'La quantite matiere par unite de PSF doit etre strictement positive',
          )
        : recette.quantiteMatiereParUnitePsf;
    const unite = dto.unite ?? recette.unite;
    const matiere = await this.verifierMatiereExistante(codeMatiere);
    await this.verifierPsfExistant(codePsf);
    this.verifierUniteRecettePsf(unite, matiere.unite, codeMatiere);
    await this.verifierDoublonRecettePsf(codePsf, codeMatiere, id);

    return this.prisma.recettePsf.update({
      where: { id },
      data: {
        codePsf,
        codeMatiere,
        quantiteMatiereParUnitePsf,
        unite,
      },
      include: {
        psf: true,
        matiere: true,
      },
    });
  }

  async supprimerRecettePsf(id: string) {
    const recette = await this.prisma.recettePsf.findUnique({ where: { id } });

    if (!recette) {
      throw new NotFoundException(`Recette PSF ${id} introuvable`);
    }

    await this.prisma.recettePsf.delete({ where: { id } });

    return {
      message: `Ligne recette PSF ${id} supprimee`,
    };
  }

  async listerRecettesPf(query: ListerRecettesPfDto) {
    const where: Prisma.RecettePfWhereInput = {
      ...(query.codePf ? { codePf: query.codePf.trim() } : {}),
      ...(query.codePsf ? { codePsf: query.codePsf.trim() } : {}),
      ...(query.recherche
        ? {
            OR: [
              { codePf: { contains: query.recherche, mode: 'insensitive' } },
              { codePsf: { contains: query.recherche, mode: 'insensitive' } },
              { pf: { is: { designation: { contains: query.recherche, mode: 'insensitive' } } } },
              { psf: { is: { designation: { contains: query.recherche, mode: 'insensitive' } } } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.recettePf.findMany({
        where,
        include: {
          pf: true,
          psf: true,
        },
        orderBy: [{ codePf: 'asc' }, { codePsf: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.recettePf.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailRecettePf(codePf: string) {
    const pf = await this.prisma.produitFini.findUnique({
      where: { code: codePf.trim() },
      include: {
        psf: true,
        recettes: {
          include: { psf: true },
          orderBy: { codePsf: 'asc' },
        },
      },
    });

    if (!pf) {
      throw new NotFoundException(`PF ${codePf} introuvable`);
    }

    const recettePrincipale = pf.recettes.find((recette) => recette.codePsf === pf.codePsf) ?? null;

    return {
      codePf: pf.code,
      codePsf: pf.codePsf,
      pf: {
        code: pf.code,
        designation: pf.designation,
        uniteStock: pf.uniteStock,
        actif: pf.actif,
        stockQuantite: pf.stockQuantite,
      },
      psfParent: pf.psf,
      recetteConfiguree: Boolean(recettePrincipale),
      lignes: pf.recettes,
      recettePrincipale,
      message: recettePrincipale ? null : 'Recette non configuree',
    };
  }

  async creerRecettePf(dto: CreerRecettePfDto) {
    const codePf = dto.codePf.trim();
    const codePsf = dto.codePsf.trim();
    const quantitePsfParUnitePf = this.decimalPositive(
      dto.quantitePsfParUnitePf,
      'La quantite de PSF par unite de PF doit etre strictement positive',
    );
    const pf = await this.verifierPfExistant(codePf);
    await this.verifierPsfExistant(codePsf);
    await this.verifierRecettePfCompatibleAvecPf(pf, codePsf);
    await this.verifierDoublonRecettePf(codePf, codePsf);

    return this.prisma.recettePf.create({
      data: {
        codePf,
        codePsf,
        quantitePsfParUnitePf,
      },
      include: {
        pf: true,
        psf: true,
      },
    });
  }

  async modifierRecettePf(id: string, dto: ModifierRecettePfDto) {
    const recette = await this.prisma.recettePf.findUnique({ where: { id } });

    if (!recette) {
      throw new NotFoundException(`Recette PF ${id} introuvable`);
    }

    const codePf = dto.codePf?.trim() ?? recette.codePf;
    const codePsf = dto.codePsf?.trim() ?? recette.codePsf;
    const quantitePsfParUnitePf =
      dto.quantitePsfParUnitePf !== undefined
        ? this.decimalPositive(
            dto.quantitePsfParUnitePf,
            'La quantite de PSF par unite de PF doit etre strictement positive',
          )
        : recette.quantitePsfParUnitePf;
    const pf = await this.verifierPfExistant(codePf);
    await this.verifierPsfExistant(codePsf);
    await this.verifierRecettePfCompatibleAvecPf(pf, codePsf);
    await this.verifierDoublonRecettePf(codePf, codePsf, id);

    return this.prisma.recettePf.update({
      where: { id },
      data: {
        codePf,
        codePsf,
        quantitePsfParUnitePf,
      },
      include: {
        pf: true,
        psf: true,
      },
    });
  }

  async supprimerRecettePf(id: string) {
    const recette = await this.prisma.recettePf.findUnique({ where: { id } });

    if (!recette) {
      throw new NotFoundException(`Recette PF ${id} introuvable`);
    }

    await this.prisma.recettePf.delete({ where: { id } });

    return {
      message: `Recette PF ${id} supprimee`,
    };
  }

  async creerMatiere(dto: CreerMatierePremiereDto) {
    return this.prisma.matierePremiere.create({
      data: {
        code: dto.code.trim(),
        nom: dto.nom.trim(),
        unite: dto.unite,
        stockQuantite: this.decimal(dto.stockQuantite ?? '0'),
        seuilAlerte: dto.seuilAlerte ? this.decimal(dto.seuilAlerte) : null,
        actif: dto.actif ?? true,
      },
    });
  }

  async modifierMatiere(code: string, dto: ModifierMatierePremiereDto) {
    await this.verifierMatiereExistante(code);

    return this.prisma.matierePremiere.update({
      where: { code },
      data: {
        nom: dto.nom?.trim(),
        unite: dto.unite,
        seuilAlerte: dto.seuilAlerte === undefined ? undefined : dto.seuilAlerte ? this.decimal(dto.seuilAlerte) : null,
        actif: dto.actif,
      },
    });
  }

  async creerPsf(dto: CreerProduitSemiFiniDto) {
    return this.prisma.produitSemiFini.create({
      data: {
        code: dto.code.trim(),
        designation: dto.designation.trim(),
        prix: dto.prix ? this.decimal(dto.prix) : null,
        uniteStock: dto.uniteStock ?? UniteStock.PIECE,
        actif: dto.actif ?? true,
      },
    });
  }

  async modifierPsf(code: string, dto: ModifierProduitSemiFiniDto) {
    await this.verifierPsfExistant(code);

    return this.prisma.produitSemiFini.update({
      where: { code },
      data: {
        designation: dto.designation?.trim(),
        prix: dto.prix === undefined ? undefined : dto.prix ? this.decimal(dto.prix) : null,
        uniteStock: dto.uniteStock,
        actif: dto.actif,
      },
    });
  }

  async creerPf(dto: CreerProduitFiniDto) {
    const codePsf = await this.resoudreCodePsfParent(dto.code.trim());

    return this.prisma.produitFini.create({
      data: {
        code: dto.code.trim(),
        designation: dto.designation.trim(),
        prix: dto.prix ? this.decimal(dto.prix) : null,
        uniteStock: dto.uniteStock ?? UniteStock.PIECE,
        codePsf,
        actif: dto.actif ?? true,
      },
      include: { psf: true },
    });
  }

  async modifierPf(code: string, dto: ModifierProduitFiniDto) {
    const pfExistant = await this.prisma.produitFini.findUnique({ where: { code } });

    if (!pfExistant) {
      throw new NotFoundException(`PF ${code} introuvable`);
    }

    const codePsf = await this.resoudreCodePsfParent(code);
    if (pfExistant.codePsf !== codePsf) {
      throw new BadRequestException(
        `Le PF ${code} est rattache au PSF ${pfExistant.codePsf} mais le prefixe valide est ${codePsf}`,
      );
    }

    return this.prisma.produitFini.update({
      where: { code },
      data: {
        designation: dto.designation?.trim(),
        prix: dto.prix === undefined ? undefined : dto.prix ? this.decimal(dto.prix) : null,
        uniteStock: dto.uniteStock,
        actif: dto.actif,
      },
      include: { psf: true },
    });
  }

  async creerEntree(dto: EnregistrerMouvementStockDto, utilisateurId?: string) {
    const quantite = this.decimalPositive(dto.quantite, 'La quantite d entree doit etre strictement positive');
    const element = await this.resoudreElementExact(dto.typeElement, dto.codeElement.trim());

    const resultat = await this.prisma.$transaction(async (transaction) => {
      await this.mettreAJourStockElement(transaction, dto.typeElement, dto.codeElement.trim(), quantite, 'increment');

      const mouvement = await transaction.mouvementStock.create({
        data: {
          typeElement: dto.typeElement,
          codeElement: dto.codeElement.trim(),
          typeMouvement: TypeMouvementStock.ENTREE,
          quantite,
          unite: element.unite,
          motif: dto.motif?.trim(),
          reference: dto.reference?.trim(),
          utilisateurId,
        },
      });

      return { message: 'Entree de stock enregistree', mouvement };
    });
    await this.notifierAlerteStock(dto.typeElement, dto.codeElement.trim());
    return resultat;
  }

  async creerSortie(dto: EnregistrerMouvementStockDto, utilisateurId?: string) {
    const quantite = this.decimalPositive(dto.quantite, 'La quantite de sortie doit etre strictement positive');
    const element = await this.resoudreElementExact(dto.typeElement, dto.codeElement.trim());

    this.verifierStockDisponible(element.stockQuantite, quantite, dto.codeElement.trim());

    const resultat = await this.prisma.$transaction(async (transaction) => {
      await this.mettreAJourStockElement(transaction, dto.typeElement, dto.codeElement.trim(), quantite, 'decrement');

      const mouvement = await transaction.mouvementStock.create({
        data: {
          typeElement: dto.typeElement,
          codeElement: dto.codeElement.trim(),
          typeMouvement: TypeMouvementStock.SORTIE,
          quantite,
          unite: element.unite,
          motif: dto.motif?.trim(),
          reference: dto.reference?.trim(),
          utilisateurId,
        },
      });

      return { message: 'Sortie de stock enregistree', mouvement };
    });
    await this.notifierAlerteStock(dto.typeElement, dto.codeElement.trim());
    return resultat;
  }

  async listerMouvements(query: ListerMouvementsStockDto) {
    const where: Prisma.MouvementStockWhereInput = {
      ...(query.typeElement ? { typeElement: query.typeElement } : {}),
      ...(query.codeElement
        ? { codeElement: { contains: query.codeElement, mode: 'insensitive' } }
        : query.recherche
          ? {
              OR: [
                { codeElement: { contains: query.recherche, mode: 'insensitive' } },
                { motif: { contains: query.recherche, mode: 'insensitive' } },
                { reference: { contains: query.recherche, mode: 'insensitive' } },
              ],
            }
          : {}),
      ...(query.dateDebut || query.dateFin
        ? {
            creeLe: {
              ...(query.dateDebut ? { gte: query.dateDebut } : {}),
              ...(query.dateFin ? { lte: query.dateFin } : {}),
            },
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.mouvementStock.findMany({
        where,
        include: {
          utilisateur: {
            select: { id: true, prenom: true, nom: true, email: true },
          },
        },
        orderBy: { creeLe: 'desc' },
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.mouvementStock.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async resoudreCode(code: string) {
    const codeNettoye = code.trim();
    const matiere = await this.prisma.matierePremiere.findUnique({
      where: { code: codeNettoye },
    });

    if (matiere) {
      return {
        type: 'MATIERE_PREMIERE',
        code: codeNettoye,
        element: matiere,
      };
    }

    const psf = await this.prisma.produitSemiFini.findUnique({
      where: { code: codeNettoye },
      include: { produitsFinis: { orderBy: { code: 'asc' } } },
    });

    if (psf) {
      return {
        type: 'PSF',
        code: codeNettoye,
        element: psf,
        pfLies: psf.produitsFinis,
      };
    }

    const pf = await this.prisma.produitFini.findUnique({
      where: { code: codeNettoye },
      include: { psf: true },
    });

    if (pf) {
      return {
        type: 'PF',
        code: codeNettoye,
        element: pf,
        psfParent: pf.psf,
      };
    }

    const prefixe = codeNettoye.includes('-') ? codeNettoye.split('-')[0] : codeNettoye;
    const psfParent = await this.prisma.produitSemiFini.findUnique({
      where: { code: prefixe },
      include: { produitsFinis: { orderBy: { code: 'asc' } } },
    });

    if (psfParent) {
      return {
        type: 'PF_PREFIXE',
        code: codeNettoye,
        message: `Code PF inconnu, mais prefixe PSF ${prefixe} reconnu`,
        psfParent,
        pfLies: psfParent.produitsFinis,
      };
    }

    throw new NotFoundException(`Aucun PSF parent trouve pour le code ${codeNettoye}`);
  }

  async transformerVersPsf(dto: TransformerVersPsfDto, utilisateurId?: string) {
    const codePsf = dto.codePsf.trim();
    const quantiteProduite = this.decimalPositive(
      dto.quantitePsfProduite,
      'La quantite de PSF produite doit etre strictement positive',
    );

    const psf = await this.prisma.produitSemiFini.findUnique({
      where: { code: codePsf },
      include: {
        recettes: {
          include: { matiere: true },
          orderBy: { codeMatiere: 'asc' },
        },
      },
    });

    if (!psf) {
      throw new NotFoundException(`PSF ${codePsf} introuvable`);
    }

    if (psf.recettes.length === 0) {
      const entreprise = await this.prisma.entreprise.findFirst({ select: { id: true } });
      if (entreprise?.id) {
        await this.notificationsService.notifierParPermissionOuModule({
          entrepriseId: entreprise.id,
          permission: 'stock.lecture',
          codeModule: 'STOCK',
          titre: 'Recette manquante',
          message: `La recette du PSF ${codePsf} est manquante.`,
          module: ModuleNotification.STOCK,
          type: 'RECETTE_MANQUANTE',
          niveau: NiveauNotification.WARNING,
          lienCible: `/stock/recettes?recherche=${encodeURIComponent(codePsf)}`,
          donneesJson: { codePsf },
        });
      }
      throw new BadRequestException('Recette PSF non configuree');
    }

    const consommations = psf.recettes.map((recette) => {
      if (recette.unite !== recette.matiere.unite) {
        throw new BadRequestException(
          `Incoherence d unite pour la matiere ${recette.codeMatiere}: recette ${recette.unite}, stock ${recette.matiere.unite}`,
        );
      }

      const quantiteNecessaire = recette.quantiteMatiereParUnitePsf.mul(quantiteProduite);
      this.verifierStockDisponible(recette.matiere.stockQuantite, quantiteNecessaire, recette.codeMatiere);

      return {
        codeMatiere: recette.codeMatiere,
        unite: recette.unite,
        quantiteNecessaire,
      };
    });

    const resultat = await this.prisma.$transaction(async (transaction) => {
      for (const consommation of consommations) {
        await transaction.matierePremiere.update({
          where: { code: consommation.codeMatiere },
          data: { stockQuantite: { decrement: consommation.quantiteNecessaire } },
        });

        await transaction.mouvementStock.create({
          data: {
            typeElement: TypeElementStock.MATIERE_PREMIERE,
            codeElement: consommation.codeMatiere,
            typeMouvement: TypeMouvementStock.TRANSFORMATION_SORTIE,
            quantite: consommation.quantiteNecessaire,
            unite: consommation.unite,
            motif: dto.commentaire?.trim() || `Transformation vers PSF ${codePsf}`,
            reference: dto.reference?.trim(),
            utilisateurId,
          },
        });
      }

      await transaction.produitSemiFini.update({
        where: { code: codePsf },
        data: { stockQuantite: { increment: quantiteProduite } },
      });

      await transaction.mouvementStock.create({
        data: {
          typeElement: TypeElementStock.PSF,
          codeElement: codePsf,
          typeMouvement: TypeMouvementStock.TRANSFORMATION_ENTREE,
          quantite: quantiteProduite,
          unite: psf.uniteStock,
          motif: dto.commentaire?.trim() || 'Transformation matieres vers PSF',
          reference: dto.reference?.trim(),
          utilisateurId,
        },
      });

      const transformation = await transaction.transformationStock.create({
        data: {
          typeTransformation: TypeTransformationStock.MATIERES_VERS_PSF,
          codeDestination: codePsf,
          quantiteProduite,
          detailsJson: {
            consommations: consommations.map((item) => ({
              codeMatiere: item.codeMatiere,
              quantiteNecessaire: item.quantiteNecessaire.toString(),
              unite: item.unite,
            })),
          },
          reference: dto.reference?.trim(),
          commentaire: dto.commentaire?.trim(),
          utilisateurId,
        },
      });

      return { message: 'Transformation matieres -> PSF enregistree', transformation };
    });

    const entreprise = await this.prisma.entreprise.findFirst({ select: { id: true } });
    if (entreprise?.id) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'stock.lecture',
        codeModule: 'STOCK',
        titre: 'Transformation reussie',
        message: `${codePsf} a ete produit via une transformation stock.`,
        module: ModuleNotification.STOCK,
        type: 'TRANSFORMATION_REUSSIE',
        niveau: NiveauNotification.SUCCESS,
        lienCible: `/stock/transformations`,
        donneesJson: { codePsf, quantiteProduite: quantiteProduite.toString() },
      });
    }

    return resultat;
  }

  async transformerVersPf(dto: TransformerVersPfDto, utilisateurId?: string) {
    const codePf = dto.codePf.trim();
    const quantiteProduite = this.decimalPositive(
      dto.quantitePfProduite,
      'La quantite de PF produite doit etre strictement positive',
    );

    const pf = await this.prisma.produitFini.findUnique({
      where: { code: codePf },
      include: {
        psf: true,
        recettes: true,
      },
    });

    if (!pf) {
      throw new NotFoundException(`PF ${codePf} introuvable`);
    }

    const recettePf = pf.recettes.find((recette) => recette.codePsf === pf.codePsf);

    if (!recettePf) {
      const entreprise = await this.prisma.entreprise.findFirst({ select: { id: true } });
      if (entreprise?.id) {
        await this.notificationsService.notifierParPermissionOuModule({
          entrepriseId: entreprise.id,
          permission: 'stock.lecture',
          codeModule: 'STOCK',
          titre: 'Recette manquante',
          message: `La recette du PF ${codePf} est manquante.`,
          module: ModuleNotification.STOCK,
          type: 'RECETTE_MANQUANTE',
          niveau: NiveauNotification.WARNING,
          lienCible: `/stock/recettes?recherche=${encodeURIComponent(codePf)}`,
          donneesJson: { codePf },
        });
      }
      throw new BadRequestException('Recette PF non configuree');
    }

    const quantitePsfParUnitePf = recettePf.quantitePsfParUnitePf;
    const quantitePsfNecessaire = quantitePsfParUnitePf.mul(quantiteProduite);

    this.verifierStockDisponible(pf.psf.stockQuantite, quantitePsfNecessaire, pf.codePsf);

    const resultat = await this.prisma.$transaction(async (transaction) => {
      await transaction.produitSemiFini.update({
        where: { code: pf.codePsf },
        data: { stockQuantite: { decrement: quantitePsfNecessaire } },
      });

      await transaction.mouvementStock.create({
        data: {
          typeElement: TypeElementStock.PSF,
          codeElement: pf.codePsf,
          typeMouvement: TypeMouvementStock.TRANSFORMATION_SORTIE,
          quantite: quantitePsfNecessaire,
          unite: pf.psf.uniteStock,
          motif: dto.commentaire?.trim() || `Transformation vers PF ${codePf}`,
          reference: dto.reference?.trim(),
          utilisateurId,
        },
      });

      await transaction.produitFini.update({
        where: { code: codePf },
        data: { stockQuantite: { increment: quantiteProduite } },
      });

      await transaction.mouvementStock.create({
        data: {
          typeElement: TypeElementStock.PF,
          codeElement: codePf,
          typeMouvement: TypeMouvementStock.TRANSFORMATION_ENTREE,
          quantite: quantiteProduite,
          unite: pf.uniteStock,
          motif: dto.commentaire?.trim() || 'Transformation PSF vers PF',
          reference: dto.reference?.trim(),
          utilisateurId,
        },
      });

      const transformation = await transaction.transformationStock.create({
        data: {
          typeTransformation: TypeTransformationStock.PSF_VERS_PF,
          codeSource: pf.codePsf,
          codeDestination: codePf,
          quantiteProduite,
          detailsJson: {
            codePsf: pf.codePsf,
            quantitePsfParUnitePf: quantitePsfParUnitePf.toString(),
            quantitePsfNecessaire: quantitePsfNecessaire.toString(),
          },
          reference: dto.reference?.trim(),
          commentaire: dto.commentaire?.trim(),
          utilisateurId,
        },
      });

      return { message: 'Transformation PSF -> PF enregistree', transformation };
    });

    const entreprise = await this.prisma.entreprise.findFirst({ select: { id: true } });
    if (entreprise?.id) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'stock.lecture',
        codeModule: 'STOCK',
        titre: 'Transformation reussie',
        message: `${codePf} a ete produit via une transformation stock.`,
        module: ModuleNotification.STOCK,
        type: 'TRANSFORMATION_REUSSIE',
        niveau: NiveauNotification.SUCCESS,
        lienCible: `/stock/transformations`,
        donneesJson: { codePf, quantiteProduite: quantiteProduite.toString() },
      });
    }

    return resultat;
  }

  async capacitePsf(codePsf: string) {
    const psf = await this.prisma.produitSemiFini.findUnique({
      where: { code: codePsf },
      include: {
        recettes: {
          include: { matiere: true },
          orderBy: { codeMatiere: 'asc' },
        },
      },
    });

    if (!psf) {
      throw new NotFoundException(`PSF ${codePsf} introuvable`);
    }

    if (psf.recettes.length === 0) {
      return {
        codePsf,
        recetteConfiguree: false,
        message: 'Recette non configuree',
      };
    }

    const details = psf.recettes.map((recette) => {
      const capacite = recette.matiere.stockQuantite.div(recette.quantiteMatiereParUnitePsf);
      return {
        codeMatiere: recette.codeMatiere,
        unite: recette.unite,
        stockDisponible: recette.matiere.stockQuantite,
        quantiteParUnitePsf: recette.quantiteMatiereParUnitePsf,
        capaciteTheorique: capacite,
      };
    });

    const capaciteMax = details.reduce((minimum, detail) =>
      minimum === null || detail.capaciteTheorique.lessThan(minimum) ? detail.capaciteTheorique : minimum,
      null as Prisma.Decimal | null,
    );

    return {
      codePsf,
      recetteConfiguree: true,
      capaciteMaximale: capaciteMax?.toDecimalPlaces(3, Prisma.Decimal.ROUND_FLOOR) ?? new Prisma.Decimal(0),
      details,
    };
  }

  async capacitePf(codePf: string) {
    const pf = await this.prisma.produitFini.findUnique({
      where: { code: codePf },
      include: {
        psf: true,
        recettes: true,
      },
    });

    if (!pf) {
      throw new NotFoundException(`PF ${codePf} introuvable`);
    }

    const recettePf = pf.recettes.find((recette) => recette.codePsf === pf.codePsf);

    if (!recettePf) {
      return {
        codePf,
        codePsf: pf.codePsf,
        recetteConfiguree: false,
        message: 'Recette non configuree',
      };
    }

    const quantitePsfParUnitePf = recettePf.quantitePsfParUnitePf;
    const capaciteMaximale = pf.psf.stockQuantite.div(quantitePsfParUnitePf).toDecimalPlaces(
      3,
      Prisma.Decimal.ROUND_FLOOR,
    );

    return {
      codePf,
      codePsf: pf.codePsf,
      recetteConfiguree: true,
      message: null,
      stockPsfDisponible: pf.psf.stockQuantite,
      quantitePsfParUnitePf,
      capaciteMaximale,
      details: [
        {
          codePsf: pf.codePsf,
          designationPsf: pf.psf.designation,
          quantiteParUnitePf: quantitePsfParUnitePf,
          unite: pf.psf.uniteStock,
          stockDisponible: pf.psf.stockQuantite,
          capaciteTheorique: capaciteMaximale,
        },
      ],
    };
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

  private decimal(valeur: string | number | Prisma.Decimal) {
    return new Prisma.Decimal(valeur);
  }

  private decimalPositive(valeur: string, message: string) {
    const decimal = this.decimal(valeur);
    if (decimal.lte(0)) {
      throw new BadRequestException(message);
    }
    return decimal;
  }

  private async verifierPsfExistant(code: string) {
    const psf = await this.prisma.produitSemiFini.findUnique({ where: { code } });
    if (!psf) {
      throw new NotFoundException(`PSF ${code} introuvable`);
    }
    return psf;
  }

  private async verifierPfExistant(code: string) {
    const pf = await this.prisma.produitFini.findUnique({
      where: { code },
      include: { psf: true },
    });
    if (!pf) {
      throw new NotFoundException(`PF ${code} introuvable`);
    }
    return pf;
  }

  private async verifierMatiereExistante(code: string) {
    const matiere = await this.prisma.matierePremiere.findUnique({ where: { code } });
    if (!matiere) {
      throw new NotFoundException(`Matiere premiere ${code} introuvable`);
    }
    return matiere;
  }

  private verifierUniteRecettePsf(uniteRecette: UniteStock, uniteMatiere: UniteStock, codeMatiere: string) {
    if (uniteRecette !== uniteMatiere) {
      throw new BadRequestException(
        `L unite de la recette pour ${codeMatiere} doit correspondre a l unite de stock ${uniteMatiere}`,
      );
    }
  }

  private async verifierDoublonRecettePsf(codePsf: string, codeMatiere: string, excludeId?: string) {
    const doublon = await this.prisma.recettePsf.findFirst({
      where: {
        codePsf,
        codeMatiere,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (doublon) {
      throw new BadRequestException(`La recette PSF ${codePsf} contient deja la matiere ${codeMatiere}`);
    }
  }

  private async verifierDoublonRecettePf(codePf: string, codePsf: string, excludeId?: string) {
    const doublon = await this.prisma.recettePf.findFirst({
      where: {
        codePf,
        codePsf,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (doublon) {
      throw new BadRequestException(`Le PF ${codePf} contient deja une recette vers le PSF ${codePsf}`);
    }
  }

  private async verifierRecettePfCompatibleAvecPf(
    pf: ProduitFini & { psf: ProduitSemiFini },
    codePsf: string,
  ) {
    const codePsfDerive = await this.resoudreCodePsfParent(pf.code);

    if (codePsfDerive !== codePsf) {
      throw new BadRequestException(
        `Le code PF ${pf.code} doit logiquement commencer par le code PSF ${codePsf}; parent attendu ${codePsfDerive}`,
      );
    }

    if (pf.codePsf !== codePsf) {
      throw new BadRequestException(
        `Le PF ${pf.code} est rattache au PSF ${pf.codePsf}; la recette PF doit utiliser ce meme PSF parent`,
      );
    }
  }

  private async resoudreCodePsfParent(codePf: string) {
    const indexSeparateur = codePf.indexOf('-');
    const prefixeDirect = indexSeparateur > 0 ? codePf.slice(0, indexSeparateur) : codePf;

    const psfDirect = await this.prisma.produitSemiFini.findUnique({
      where: { code: prefixeDirect },
      select: { code: true },
    });

    if (psfDirect && codePf.startsWith(psfDirect.code)) {
      return psfDirect.code;
    }

    const candidats = await this.prisma.produitSemiFini.findMany({
      select: { code: true },
      orderBy: { code: 'desc' },
    });

    const parent = candidats
      .map((item) => item.code)
      .filter((codePsf) => codePf.startsWith(codePsf))
      .sort((a, b) => b.length - a.length)[0];

    if (!parent) {
      throw new BadRequestException(`Le code PF ${codePf} ne correspond a aucun PSF existant`);
    }

    return parent;
  }

  private async resoudreElementExact(typeElement: TypeElementStock, codeElement: string) {
    switch (typeElement) {
      case TypeElementStock.MATIERE_PREMIERE: {
        const matiere = await this.verifierMatiereExistante(codeElement);
        return { unite: matiere.unite, stockQuantite: matiere.stockQuantite };
      }
      case TypeElementStock.PSF: {
        const psf = await this.verifierPsfExistant(codeElement);
        return { unite: psf.uniteStock, stockQuantite: psf.stockQuantite };
      }
      case TypeElementStock.PF: {
        const pf = await this.prisma.produitFini.findUnique({ where: { code: codeElement } });
        if (!pf) {
          throw new NotFoundException(`PF ${codeElement} introuvable`);
        }
        return { unite: pf.uniteStock, stockQuantite: pf.stockQuantite };
      }
      default:
        throw new BadRequestException(`Type d element non supporte: ${String(typeElement)}`);
    }
  }

  private async mettreAJourStockElement(
    transaction: PrismaTransaction,
    typeElement: TypeElementStock,
    codeElement: string,
    quantite: Prisma.Decimal,
    operation: 'increment' | 'decrement',
  ) {
    if (typeElement === TypeElementStock.MATIERE_PREMIERE) {
      await transaction.matierePremiere.update({
        where: { code: codeElement },
        data: { stockQuantite: { [operation]: quantite } },
      });
      return;
    }

    if (typeElement === TypeElementStock.PSF) {
      await transaction.produitSemiFini.update({
        where: { code: codeElement },
        data: { stockQuantite: { [operation]: quantite } },
      });
      return;
    }

    await transaction.produitFini.update({
      where: { code: codeElement },
      data: { stockQuantite: { [operation]: quantite } },
    });
  }

  private verifierStockDisponible(
    stockDisponible: Prisma.Decimal,
    quantiteNecessaire: Prisma.Decimal,
    codeElement: string,
  ) {
    if (stockDisponible.lessThan(quantiteNecessaire)) {
      throw new BadRequestException(
        `Stock insuffisant pour ${codeElement}: disponible ${stockDisponible.toString()}, necessaire ${quantiteNecessaire.toString()}`,
      );
    }
  }

  private calculerValorisationStock(data: {
    matieres: MatierePremiere[];
    psf: (ProduitSemiFini & { _count?: { recettes?: number; produitsFinis?: number } })[];
    pf: (ProduitFini & { recettes?: any[] })[];
    articleParStock: Map<string, Article>;
  }) {
    let valeurTotale = 0;
    let elementsValorises = 0;
    let elementsSansPrix = 0;

    const calculerLigne = (
      typeStockSource: 'MATIERE_PREMIERE' | 'PSF' | 'PF',
      code: string,
      quantite: Prisma.Decimal,
      prixFallback?: Prisma.Decimal | null,
    ) => {
      const quantiteNumerique = this.toNumber(quantite);
      if (quantiteNumerique <= 0) {
        return;
      }

      const article = data.articleParStock.get(`${typeStockSource}:${code}`);
      const prixArticle = this.toNumber(article?.prixAchatHt);
      const prixInterne = this.toNumber(prixFallback);
      const prix = prixArticle > 0 ? prixArticle : prixInterne > 0 ? prixInterne : null;

      if (prix === null) {
        elementsSansPrix += 1;
        return;
      }

      valeurTotale += quantiteNumerique * prix;
      elementsValorises += 1;
    };

    data.matieres.forEach((item) =>
      calculerLigne('MATIERE_PREMIERE', item.code, item.stockQuantite),
    );
    data.psf.forEach((item) =>
      calculerLigne('PSF', item.code, item.stockQuantite, item.prix),
    );
    data.pf.forEach((item) =>
      calculerLigne('PF', item.code, item.stockQuantite, item.prix),
    );

    return {
      calculable: elementsSansPrix === 0,
      valeurTotale: new Prisma.Decimal(valeurTotale).toDecimalPlaces(3),
      elementsValorises,
      elementsSansPrix,
      message:
        elementsSansPrix === 0
          ? null
          : 'Certaines references de stock ne disposent pas encore d un prix exploitable.',
    };
  }

  private toNumber(value: Prisma.Decimal | string | number | null | undefined) {
    const number = Number(value ?? 0);
    return Number.isFinite(number) ? number : 0;
  }

  private async notifierAlerteStock(typeElement: TypeElementStock, codeElement: string) {
    if (typeElement !== TypeElementStock.MATIERE_PREMIERE) {
      return;
    }

    const [matiere, entreprise] = await Promise.all([
      this.prisma.matierePremiere.findUnique({ where: { code: codeElement } }),
      this.prisma.entreprise.findFirst({ select: { id: true } }),
    ]);

    if (!matiere || !matiere.seuilAlerte || !entreprise?.id) {
      return;
    }

    if (matiere.stockQuantite.lte(0)) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'stock.lecture',
        codeModule: 'STOCK',
        titre: 'Rupture stock',
        message: `${matiere.code} est en rupture de stock.`,
        module: ModuleNotification.STOCK,
        type: 'RUPTURE_STOCK',
        niveau: NiveauNotification.ERROR,
        lienCible: `/stock/matieres?recherche=${encodeURIComponent(matiere.code)}`,
        donneesJson: { code: matiere.code },
      });
      return;
    }

    if (matiere.stockQuantite.lte(matiere.seuilAlerte)) {
      await this.notificationsService.notifierParPermissionOuModule({
        entrepriseId: entreprise.id,
        permission: 'stock.lecture',
        codeModule: 'STOCK',
        titre: 'Stock sous seuil',
        message: `${matiere.code} est passe sous son seuil d'alerte.`,
        module: ModuleNotification.STOCK,
        type: 'STOCK_SOUS_SEUIL',
        niveau: NiveauNotification.WARNING,
        lienCible: `/stock/matieres?recherche=${encodeURIComponent(matiere.code)}`,
        donneesJson: { code: matiere.code },
      });
    }
  }
}
