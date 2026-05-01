import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  Prisma,
  ProduitFini,
  ProduitSemiFini,
  TypeArticle,
  TypeStockSource,
  TauxTvaArticle,
  UniteStock,
} from '@prisma/client';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { CreerArticleDto } from './dto/creer-article.dto';
import { CreerFamilleArticleDto } from './dto/creer-famille-article.dto';
import { ListerArticlesDto } from './dto/lister-articles.dto';
import { ModifierArticleDto } from './dto/modifier-article.dto';
import { ModifierFamilleArticleDto } from './dto/modifier-famille-article.dto';

const TAUX_TVA_PAR_ENUM: Record<TauxTvaArticle, number> = {
  TVA_0: 0,
  TVA_7: 7,
  TVA_12: 12,
  TVA_19: 19,
};

const TYPE_ARTICLE = {
  MATIERE_PREMIERE: 'MATIERE_PREMIERE',
  PSF: 'PSF',
  PF: 'PF',
  SERVICE: 'SERVICE',
  AUTRE: 'AUTRE',
} as const satisfies Record<TypeArticle, TypeArticle>;

const TYPE_STOCK_SOURCE = {
  MATIERE_PREMIERE: 'MATIERE_PREMIERE',
  PSF: 'PSF',
  PF: 'PF',
} as const satisfies Record<TypeStockSource, TypeStockSource>;

const UNITE_STOCK = {
  PIECE: 'PIECE',
  KG: 'KG',
  G: 'G',
  L: 'L',
} as const satisfies Record<UniteStock, UniteStock>;

type FormulaireArticle = {
  codeArticle?: string | null;
  designation?: string | null;
  familleArticleCode?: string | null;
  typeArticle?: TypeArticle | null;
  typeStockSource?: TypeStockSource | null;
  codeStockSource?: string | null;
  prixAchatHt?: string | number | Prisma.Decimal | null;
  prixVenteHt?: string | number | Prisma.Decimal | null;
  tauxTva?: TauxTvaArticle | null;
  unite?: string | null;
  seuilAlerte?: string | number | Prisma.Decimal | null;
  actif?: boolean | null;
  disponible?: boolean | null;
  description?: string | null;
};

type ArticleStockSource =
  | { typeStockSource: typeof TYPE_STOCK_SOURCE.MATIERE_PREMIERE; codeStockSource: string; element: { code: string; nom: string; unite: UniteStock } }
  | { typeStockSource: typeof TYPE_STOCK_SOURCE.PSF; codeStockSource: string; element: ProduitSemiFini }
  | { typeStockSource: typeof TYPE_STOCK_SOURCE.PF; codeStockSource: string; element: ProduitFini };

@Injectable()
export class ArticlesService {
  constructor(private readonly prisma: PrismaService) {}

  async listerFamilles(query: ListerArticlesDto) {
    const where = {
      ...(query.recherche
        ? {
            OR: [
              { code: { contains: query.recherche, mode: 'insensitive' as const } },
              { nom: { contains: query.recherche, mode: 'insensitive' as const } },
              { description: { contains: query.recherche, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.familleArticle.findMany({
        where,
        include: { _count: { select: { articles: true } } },
        orderBy: [{ nom: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.familleArticle.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailFamille(code: string) {
    const famille = await this.prisma.familleArticle.findUnique({
      where: { code },
      include: { articles: { orderBy: { codeArticle: 'asc' } } },
    });

    if (!famille) {
      throw new NotFoundException(`Famille article ${code} introuvable`);
    }

    return famille;
  }

  async creerFamille(dto: CreerFamilleArticleDto) {
    return this.prisma.familleArticle.create({
      data: {
        code: dto.code.trim(),
        nom: dto.nom.trim(),
        description: dto.description?.trim(),
        actif: dto.actif ?? true,
      },
    });
  }

  async modifierFamille(code: string, dto: ModifierFamilleArticleDto) {
    await this.verifierFamilleExistante(code);

    return this.prisma.familleArticle.update({
      where: { code },
      data: {
        nom: dto.nom?.trim(),
        description: dto.description?.trim(),
        actif: dto.actif,
      },
    });
  }

  async supprimerFamille(code: string) {
    await this.verifierFamilleExistante(code);

    const articles = await this.prisma.article.count({
      where: { familleArticleCode: code, actif: true },
    });

    if (articles > 0) {
      throw new BadRequestException(`La famille ${code} contient encore ${articles} article(s) actifs`);
    }

    return this.prisma.familleArticle.update({
      where: { code },
      data: { actif: false },
    });
  }

  async listerArticles(query: ListerArticlesDto) {
    const where = {
      ...(query.recherche
        ? {
            OR: [
              { codeArticle: { contains: query.recherche, mode: 'insensitive' as const } },
              { designation: { contains: query.recherche, mode: 'insensitive' as const } },
              { codeStockSource: { contains: query.recherche, mode: 'insensitive' as const } },
            ],
          }
        : {}),
      ...(query.familleArticleCode ? { familleArticleCode: query.familleArticleCode } : {}),
      ...(query.typeArticle ? { typeArticle: query.typeArticle } : {}),
      ...(query.tauxTva ? { tauxTva: query.tauxTva } : {}),
      ...(query.actif !== undefined ? { actif: query.actif === 'true' } : {}),
      ...(query.disponible !== undefined ? { disponible: query.disponible === 'true' } : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.article.findMany({
        where,
        include: {
          familleArticle: true,
        },
        orderBy: [{ codeArticle: 'asc' }],
        skip: (query.page - 1) * query.limite,
        take: query.limite,
      }),
      this.prisma.article.count({ where }),
    ]);

    return this.formaterPagination(items, total, query.page, query.limite);
  }

  async detailArticle(codeArticle: string) {
    const article = await this.prisma.article.findUnique({
      where: { codeArticle },
      include: { familleArticle: true },
    });

    if (!article) {
      throw new NotFoundException(`Article ${codeArticle} introuvable`);
    }

    return article;
  }

  async creerArticle(dto: CreerArticleDto) {
    const stockSource = await this.resoudreStockSourceOptionnel(dto.typeArticle, dto.typeStockSource, dto.codeStockSource);
    const famille = dto.familleArticleCode ? await this.verifierFamilleExistante(dto.familleArticleCode) : null;

    return this.prisma.article.create({
      data: this.formaterDonneesArticle(dto, stockSource, famille?.code),
      include: { familleArticle: true },
    });
  }

  async modifierArticle(codeArticle: string, dto: ModifierArticleDto) {
    const articleExistant = await this.detailArticle(codeArticle);
    const stockSource = await this.resoudreStockSourceOptionnel(
      dto.typeArticle ?? articleExistant.typeArticle,
      dto.typeStockSource ?? articleExistant.typeStockSource ?? undefined,
      dto.codeStockSource ?? articleExistant.codeStockSource ?? undefined,
    );
    const familleCode = dto.familleArticleCode !== undefined ? dto.familleArticleCode || null : articleExistant.familleArticleCode;
    if (familleCode) {
      await this.verifierFamilleExistante(familleCode);
    }

    const donnees = this.formaterDonneesArticle(
      {
        ...articleExistant,
        ...dto,
        codeArticle,
        typeArticle: dto.typeArticle ?? articleExistant.typeArticle,
        typeStockSource: dto.typeStockSource ?? articleExistant.typeStockSource ?? undefined,
        codeStockSource: dto.codeStockSource ?? articleExistant.codeStockSource ?? undefined,
        familleArticleCode: familleCode ?? undefined,
        prixAchatHt: dto.prixAchatHt ?? articleExistant.prixAchatHt.toString(),
        prixVenteHt: dto.prixVenteHt ?? articleExistant.prixVenteHt.toString(),
        tauxTva: dto.tauxTva ?? articleExistant.tauxTva,
        unite: dto.unite ?? articleExistant.unite,
        seuilAlerte: dto.seuilAlerte ?? articleExistant.seuilAlerte?.toString(),
      },
      stockSource,
      familleCode,
    );
    delete (donnees as Record<string, unknown>).codeArticle;

    return this.prisma.article.update({
      where: { codeArticle },
      data: donnees,
      include: { familleArticle: true },
    });
  }

  async supprimerArticle(codeArticle: string) {
    await this.detailArticle(codeArticle);

    return this.prisma.article.update({
      where: { codeArticle },
      data: { actif: false, disponible: false },
    });
  }

  async resoudreStockSource(typeStockSource: string, codeStockSource: string) {
    return this.resoudreStockSourceStrict(
      this.validerTypeStockSource(typeStockSource),
      codeStockSource.trim(),
    );
  }

  private async verifierFamilleExistante(code: string) {
    const famille = await this.prisma.familleArticle.findUnique({ where: { code } });
    if (!famille) {
      throw new NotFoundException(`Famille article ${code} introuvable`);
    }
    return famille;
  }

  private formaterDonneesArticle(
    dto: FormulaireArticle,
    stockSource: ArticleStockSource | null,
    familleArticleCode?: string | null,
  ) {
    const prixAchatHt = this.decimal(dto.prixAchatHt ?? '0');
    const prixVenteHt = this.decimal(dto.prixVenteHt ?? '0');
    const tauxTva = dto.tauxTva ?? TauxTvaArticle.TVA_0;
    const prixVenteTtc = this.calculerPrixTtc(prixVenteHt, tauxTva);
    const margeVente = prixVenteHt.sub(prixAchatHt);
    const typeArticle = dto.typeArticle ?? TYPE_ARTICLE.AUTRE;
    const typeStockSource = stockSource?.typeStockSource ?? dto.typeStockSource ?? null;
    const codeStockSource = stockSource?.codeStockSource ?? dto.codeStockSource ?? null;

    return {
      codeArticle: (dto.codeArticle ?? '').trim(),
      designation: (dto.designation ?? '').trim(),
      familleArticleCode: familleArticleCode ?? dto.familleArticleCode ?? null,
      typeArticle,
      typeStockSource,
      codeStockSource,
      prixAchatHt,
      prixVenteHt,
      prixVenteTtc,
      margeVente,
      tauxTva,
      unite: (dto.unite ?? UNITE_STOCK.PIECE) as UniteStock,
      seuilAlerte: dto.seuilAlerte !== undefined ? this.decimal(dto.seuilAlerte) : undefined,
      actif: dto.actif ?? true,
      disponible: dto.disponible ?? true,
      description: dto.description?.trim(),
    };
  }

  private async resoudreStockSourceOptionnel(
    typeArticle: TypeArticle,
    typeStockSource?: TypeStockSource | null,
    codeStockSource?: string | null,
  ): Promise<ArticleStockSource | null> {
    if (!typeStockSource && !codeStockSource) {
      const typeNecessiteStock =
        typeArticle === TYPE_ARTICLE.MATIERE_PREMIERE ||
        typeArticle === TYPE_ARTICLE.PSF ||
        typeArticle === TYPE_ARTICLE.PF;

      if (typeNecessiteStock) {
        throw new BadRequestException('Le lien stock est requis pour ce type article');
      }
      return null;
    }

    if (!typeStockSource || !codeStockSource) {
      throw new BadRequestException('typeStockSource et codeStockSource doivent etre renseignes ensemble');
    }

    if (
      (typeArticle === TYPE_ARTICLE.SERVICE || typeArticle === TYPE_ARTICLE.AUTRE) &&
      typeStockSource
    ) {
      throw new BadRequestException('Un article SERVICE/AUTRE ne peut pas etre lie a un stock');
    }

    if (
      (typeArticle === TYPE_ARTICLE.MATIERE_PREMIERE && typeStockSource !== TYPE_STOCK_SOURCE.MATIERE_PREMIERE) ||
      (typeArticle === TYPE_ARTICLE.PSF && typeStockSource !== TYPE_STOCK_SOURCE.PSF) ||
      (typeArticle === TYPE_ARTICLE.PF && typeStockSource !== TYPE_STOCK_SOURCE.PF)
    ) {
      throw new BadRequestException('typeArticle et typeStockSource sont incoherents');
    }

    return this.resoudreStockSourceStrict(typeStockSource, codeStockSource.trim());
  }

  private async resoudreStockSourceStrict(typeStockSource: TypeStockSource, codeStockSource: string): Promise<ArticleStockSource> {
    switch (typeStockSource) {
      case TYPE_STOCK_SOURCE.MATIERE_PREMIERE: {
        const matiere = await this.prisma.matierePremiere.findUnique({ where: { code: codeStockSource } });
        if (!matiere) {
          throw new NotFoundException(`Matiere premiere ${codeStockSource} introuvable`);
        }
        return { typeStockSource, codeStockSource, element: matiere };
      }
      case TYPE_STOCK_SOURCE.PSF: {
        const psf = await this.prisma.produitSemiFini.findUnique({ where: { code: codeStockSource } });
        if (!psf) {
          throw new NotFoundException(`PSF ${codeStockSource} introuvable`);
        }
        return { typeStockSource, codeStockSource, element: psf };
      }
      case TYPE_STOCK_SOURCE.PF: {
        const pf = await this.prisma.produitFini.findUnique({ where: { code: codeStockSource } });
        if (!pf) {
          throw new NotFoundException(`PF ${codeStockSource} introuvable`);
        }
        return { typeStockSource, codeStockSource, element: pf };
      }
      default:
        throw new BadRequestException(`Type de stock source non supporte: ${typeStockSource}`);
    }
  }

  private validerTypeStockSource(typeStockSource: string): TypeStockSource {
    if (!Object.values(TYPE_STOCK_SOURCE).includes(typeStockSource as TypeStockSource)) {
      throw new BadRequestException(`typeStockSource invalide: ${typeStockSource}`);
    }
    return typeStockSource as TypeStockSource;
  }

  private calculerPrixTtc(prixVenteHt: Prisma.Decimal, tauxTva: TauxTvaArticle) {
    const taux = TAUX_TVA_PAR_ENUM[tauxTva] ?? 0;
    return prixVenteHt.mul(new Prisma.Decimal(1 + taux / 100));
  }

  private decimal(value: string | number | Prisma.Decimal | null | undefined) {
    return new Prisma.Decimal(value ?? 0);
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
