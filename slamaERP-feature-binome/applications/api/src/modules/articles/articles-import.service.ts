import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  ModuleNotification,
  NiveauNotification,
  Prisma,
  StatutImportExecution,
  TauxTvaArticle,
  TypeArticle,
  TypeImportExecution,
  TypeStockSource,
  UniteStock,
} from '@prisma/client';

import {
  ImportPreviewResult,
  construireObjetLigne,
  convertirEnBooleen,
  convertirEnNombre,
  hacherBuffer,
  normaliserStatutGlobal,
  parserFichierTabulaire,
} from '../../commun/imports/import-utils';
import { PrismaService } from '../../commun/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

type LigneArticle = {
  numeroLigne: number;
  codeArticle: string;
  designation: string;
  familleArticleCode: string | null;
  typeArticle: TypeArticle | null;
  typeStockSource: TypeStockSource | null;
  codeStockSource: string | null;
  prixAchatHt: number;
  prixVenteHt: number;
  tauxTva: TauxTvaArticle;
  unite: UniteStock | null;
  seuilAlerte: number | null;
  disponible: boolean;
  actif: boolean;
  erreurs: string[];
  avertissements: string[];
};

@Injectable()
export class ArticlesImportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async preview(file: Express.Multer.File): Promise<ImportPreviewResult<LigneArticle>> {
    const lignes = await this.extraireLignes(file);
    return this.construireRapport(file.originalname, lignes);
  }

  async confirm(file: Express.Multer.File, entrepriseId: string, utilisateurId?: string) {
    const lignes = await this.extraireLignes(file);
    const rapport = this.construireRapport(file.originalname, lignes);

    if (rapport.lignesValides === 0) {
      throw new BadRequestException("Aucune ligne valide a importer pour les articles");
    }

    let lignesImportees = 0;
    let lignesIgnorees = 0;
    const hashFichier = hacherBuffer(file.buffer);

    await this.prisma.$transaction(async (transaction) => {
      for (const ligne of lignes) {
        if (ligne.erreurs.length > 0) {
          lignesIgnorees += 1;
          continue;
        }

        const prixAchatHt = new Prisma.Decimal(ligne.prixAchatHt);
        const prixVenteHt = new Prisma.Decimal(ligne.prixVenteHt);
        const taux = this.tauxVersPourcentage(ligne.tauxTva);
        const prixVenteTtc = prixVenteHt.mul(new Prisma.Decimal(1 + taux / 100));
        const margeVente = prixVenteHt.sub(prixAchatHt);

        await transaction.article.upsert({
          where: { codeArticle: ligne.codeArticle },
          update: {
            designation: ligne.designation,
            familleArticleCode: ligne.familleArticleCode,
            typeArticle: ligne.typeArticle!,
            typeStockSource: ligne.typeStockSource,
            codeStockSource: ligne.codeStockSource,
            prixAchatHt,
            prixVenteHt,
            prixVenteTtc,
            margeVente,
            tauxTva: ligne.tauxTva,
            unite: ligne.unite!,
            seuilAlerte: ligne.seuilAlerte === null ? null : new Prisma.Decimal(ligne.seuilAlerte),
            disponible: ligne.disponible,
            actif: ligne.actif,
          },
          create: {
            codeArticle: ligne.codeArticle,
            designation: ligne.designation,
            familleArticleCode: ligne.familleArticleCode,
            typeArticle: ligne.typeArticle!,
            typeStockSource: ligne.typeStockSource,
            codeStockSource: ligne.codeStockSource,
            prixAchatHt,
            prixVenteHt,
            prixVenteTtc,
            margeVente,
            tauxTva: ligne.tauxTva,
            unite: ligne.unite!,
            seuilAlerte: ligne.seuilAlerte === null ? undefined : new Prisma.Decimal(ligne.seuilAlerte),
            disponible: ligne.disponible,
            actif: ligne.actif,
          },
        });
        lignesImportees += 1;
      }

      await transaction.importExecution.create({
        data: {
          entrepriseId,
          utilisateurId: utilisateurId ?? null,
          typeImport: TypeImportExecution.ARTICLES,
          nomFichier: file.originalname,
          hashFichier,
          totalLignes: rapport.totalLignes,
          lignesValides: rapport.lignesValides,
          lignesImportees,
          lignesIgnorees,
          doublons: rapport.doublons,
          erreursJson: rapport.erreurs as any,
          statutGlobal:
            rapport.statutGlobal === 'SUCCES'
              ? StatutImportExecution.SUCCES
              : rapport.statutGlobal === 'PARTIEL'
                ? StatutImportExecution.PARTIEL
                : StatutImportExecution.ECHEC,
        },
      });
    });

    await this.notificationsService.notifierParPermissionOuModule({
      entrepriseId,
      permission: 'articles.lecture',
      codeModule: 'ARTICLES',
      titre: rapport.statutGlobal === 'SUCCES' ? 'Import articles termine' : 'Import articles avec erreurs',
      message: `${lignesImportees} ligne(s) importee(s), ${lignesIgnorees} ignoree(s).`,
      module: ModuleNotification.IMPORT,
      type: rapport.statutGlobal === 'SUCCES' ? 'IMPORT_TERMINE' : 'IMPORT_AVEC_ERREURS',
      niveau: rapport.statutGlobal === 'SUCCES' ? NiveauNotification.SUCCESS : NiveauNotification.WARNING,
      lienCible: '/articles/import',
      donneesJson: { typeImport: 'ARTICLES', nomFichier: file.originalname },
    });

    return { ...rapport, lignesImportees, lignesIgnorees };
  }

  private construireRapport(nomFichier: string, lignes: LigneArticle[]): ImportPreviewResult<LigneArticle> {
    const erreurs = lignes
      .filter((item) => item.erreurs.length > 0)
      .map((item) => ({ numeroLigne: item.numeroLigne, messages: item.erreurs }));
    const lignesValides = lignes.filter((item) => item.erreurs.length === 0).length;
    return {
      nomFichier,
      totalLignes: lignes.length,
      lignesValides,
      lignesIgnorees: erreurs.length,
      doublons: lignes.filter((item) => item.avertissements.includes('DOUBLON')).length,
      erreurs,
      statutGlobal: normaliserStatutGlobal(erreurs.length, lignesValides),
      apercu: lignes.slice(0, 100),
    };
  }

  private async extraireLignes(file: Express.Multer.File) {
    const parse = parserFichierTabulaire(file);
    const codes = new Set<string>();
    const lignes = await Promise.all(
      parse.rows.map(async (ligne) => {
        const donnees = construireObjetLigne(parse.headers, ligne.values);
        const codeArticle = (donnees.codeArticle || '').trim();
        const designation = (donnees.designation || '').trim();
        const familleArticleCode = nettoyer(donnees.familleArticleCode);
        const erreurs: string[] = [];
        const avertissements: string[] = [];

        if (!codeArticle) {
          erreurs.push('codeArticle obligatoire');
        }
        if (!designation) {
          erreurs.push('designation obligatoire');
        }
        if (codes.has(codeArticle)) {
          avertissements.push('DOUBLON');
        } else if (codeArticle) {
          codes.add(codeArticle);
        }

        const typeArticle = this.convertirTypeArticle(donnees.typeArticle, erreurs);
        const typeStockSource = this.convertirTypeStockSource(donnees.typeStockSource, erreurs);
        const codeStockSource = nettoyer(donnees.codeStockSource);
        const unite = this.convertirUnite(donnees.unite, erreurs);
        const prixAchatHt = convertirEnNombre(donnees.prixAchatHt, 'prixAchatHt') ?? 0;
        const prixVenteHt = convertirEnNombre(donnees.prixVenteHt, 'prixVenteHt') ?? 0;
        const seuilAlerte = convertirEnNombre(donnees.seuilAlerte, 'seuilAlerte');
        const disponible = convertirEnBooleen(donnees.disponible, true);
        const actif = convertirEnBooleen(donnees.actif, true);
        const tauxTva = this.convertirTauxTva(donnees.tauxTva, erreurs);

        if (familleArticleCode) {
          const famille = await this.prisma.familleArticle.findUnique({ where: { code: familleArticleCode } });
          if (!famille) {
            erreurs.push(`familleArticleCode introuvable: ${familleArticleCode}`);
          }
        }

        if (typeStockSource && codeStockSource) {
          await this.verifierStockSource(typeStockSource, codeStockSource, erreurs);
        } else if (typeStockSource || codeStockSource) {
          erreurs.push('typeStockSource et codeStockSource doivent etre renseignes ensemble');
        }

        return {
          numeroLigne: ligne.numeroLigne,
          codeArticle,
          designation,
          familleArticleCode,
          typeArticle,
          typeStockSource,
          codeStockSource,
          prixAchatHt,
          prixVenteHt,
          tauxTva,
          unite,
          seuilAlerte,
          disponible,
          actif,
          erreurs,
          avertissements,
        } satisfies LigneArticle;
      }),
    );

    return lignes;
  }

  private async verifierStockSource(type: TypeStockSource, code: string, erreurs: string[]) {
    switch (type) {
      case TypeStockSource.MATIERE_PREMIERE: {
        const matiere = await this.prisma.matierePremiere.findUnique({ where: { code } });
        if (!matiere) {
          erreurs.push(`codeStockSource introuvable: ${code}`);
        }
        break;
      }
      case TypeStockSource.PSF: {
        const psf = await this.prisma.produitSemiFini.findUnique({ where: { code } });
        if (!psf) {
          erreurs.push(`codeStockSource introuvable: ${code}`);
        }
        break;
      }
      case TypeStockSource.PF: {
        const pf = await this.prisma.produitFini.findUnique({ where: { code } });
        if (!pf) {
          erreurs.push(`codeStockSource introuvable: ${code}`);
        }
        break;
      }
      default:
        throw new NotFoundException();
    }
  }

  private convertirTypeArticle(valeur: string | undefined, erreurs: string[]) {
    const nettoyee = (valeur || '').trim().toUpperCase();
    if (!nettoyee || !(nettoyee in TypeArticle)) {
      erreurs.push('typeArticle invalide');
      return null;
    }
    return TypeArticle[nettoyee as keyof typeof TypeArticle];
  }

  private convertirTypeStockSource(valeur: string | undefined, erreurs: string[]) {
    const nettoyee = (valeur || '').trim().toUpperCase();
    if (!nettoyee) {
      return null;
    }
    if (!(nettoyee in TypeStockSource)) {
      erreurs.push('typeStockSource invalide');
      return null;
    }
    return TypeStockSource[nettoyee as keyof typeof TypeStockSource];
  }

  private convertirUnite(valeur: string | undefined, erreurs: string[]) {
    const nettoyee = (valeur || '').trim().toUpperCase();
    if (!nettoyee || !(nettoyee in UniteStock)) {
      erreurs.push('unite invalide');
      return null;
    }
    return UniteStock[nettoyee as keyof typeof UniteStock];
  }

  private convertirTauxTva(valeur: string | undefined, erreurs: string[]) {
    const mapping: Record<string, TauxTvaArticle> = {
      '0': TauxTvaArticle.TVA_0,
      '7': TauxTvaArticle.TVA_7,
      '12': TauxTvaArticle.TVA_12,
      '19': TauxTvaArticle.TVA_19,
    };
    const nettoyee = (valeur || '').trim();
    const resultat = mapping[nettoyee];
    if (!resultat) {
      erreurs.push('tauxTva invalide (0, 7, 12, 19)');
      return TauxTvaArticle.TVA_0;
    }
    return resultat;
  }

  private tauxVersPourcentage(taux: TauxTvaArticle) {
    switch (taux) {
      case TauxTvaArticle.TVA_7:
        return 7;
      case TauxTvaArticle.TVA_12:
        return 12;
      case TauxTvaArticle.TVA_19:
        return 19;
      default:
        return 0;
    }
  }
}

function nettoyer(valeur?: string | null) {
  const nettoyee = valeur?.trim();
  return nettoyee ? nettoyee : null;
}
