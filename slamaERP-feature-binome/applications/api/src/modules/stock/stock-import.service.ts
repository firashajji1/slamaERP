import { BadRequestException, Injectable } from '@nestjs/common';
import {
  ModuleNotification,
  NiveauNotification,
  Prisma,
  StatutImportExecution,
  TypeImportExecution,
  UniteStock,
} from '@prisma/client';

import {
  ImportPreviewResult,
  construireObjetLigne,
  hacherBuffer,
  normaliserStatutGlobal,
  parserFichierTabulaire,
} from '../../commun/imports/import-utils';
import { PrismaService } from '../../commun/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

type LigneCatalogue = {
  numeroLigne: number;
  codePsf: string;
  codePf: string;
  designation: string;
  prix: number | null;
  erreurs: string[];
  avertissements: string[];
};

@Injectable()
export class StockImportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async preview(file: Express.Multer.File): Promise<ImportPreviewResult<LigneCatalogue>> {
    const lignes = this.extraireLignes(file);
    return this.construireRapport(file.originalname, lignes);
  }

  async confirm(file: Express.Multer.File, entrepriseId: string, utilisateurId?: string) {
    const lignes = this.extraireLignes(file);
    const rapport = this.construireRapport(file.originalname, lignes);

    if (rapport.lignesValides === 0) {
      throw new BadRequestException("Aucune ligne valide a importer dans le catalogue stock");
    }

    let psfImportes = 0;
    let pfImportes = 0;
    const hashFichier = hacherBuffer(file.buffer);

    await this.prisma.$transaction(async (transaction) => {
      for (const ligne of lignes.filter((item) => item.erreurs.length === 0)) {
        const prix = ligne.prix === null ? undefined : new Prisma.Decimal(ligne.prix);

        const psfExistant = await transaction.produitSemiFini.findUnique({
          where: { code: ligne.codePsf },
        });
        if (psfExistant) {
          await transaction.produitSemiFini.update({
            where: { code: ligne.codePsf },
            data: {
              designation: ligne.designation || psfExistant.designation,
              ...(prix !== undefined ? { prix } : {}),
              actif: true,
            },
          });
        } else {
          await transaction.produitSemiFini.create({
            data: {
              code: ligne.codePsf,
              designation: ligne.designation,
              ...(prix !== undefined ? { prix } : {}),
              uniteStock: UniteStock.PIECE,
              actif: true,
            },
          });
          psfImportes += 1;
        }

        const pfExistant = await transaction.produitFini.findUnique({
          where: { code: ligne.codePf },
        });
        if (pfExistant) {
          await transaction.produitFini.update({
            where: { code: ligne.codePf },
            data: {
              designation: ligne.designation,
              codePsf: ligne.codePsf,
              ...(prix !== undefined ? { prix } : {}),
              actif: true,
            },
          });
        } else {
          await transaction.produitFini.create({
            data: {
              code: ligne.codePf,
              designation: ligne.designation,
              codePsf: ligne.codePsf,
              ...(prix !== undefined ? { prix } : {}),
              uniteStock: UniteStock.PIECE,
              actif: true,
            },
          });
          pfImportes += 1;
        }
      }

      await transaction.importCatalogueStock.upsert({
        where: { hashFichier },
        update: {
          nomFichier: file.originalname,
          nombrePsf: psfImportes,
          nombrePf: pfImportes,
          erreursJson: rapport.erreurs as any,
        },
        create: {
          nomFichier: file.originalname,
          hashFichier,
          nombrePsf: psfImportes,
          nombrePf: pfImportes,
          erreursJson: rapport.erreurs as any,
        },
      });

      await transaction.importExecution.create({
        data: {
          entrepriseId,
          utilisateurId: utilisateurId ?? null,
          typeImport: TypeImportExecution.STOCK_CATALOGUE,
          nomFichier: file.originalname,
          hashFichier,
          totalLignes: rapport.totalLignes,
          lignesValides: rapport.lignesValides,
          lignesImportees: rapport.lignesValides,
          lignesIgnorees: rapport.lignesIgnorees,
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
      permission: 'stock.lecture',
      codeModule: 'STOCK',
      titre: rapport.statutGlobal === 'SUCCES' ? 'Import catalogue stock termine' : 'Import catalogue stock avec erreurs',
      message: `${rapport.lignesValides} ligne(s) valide(s) sur ${rapport.totalLignes}.`,
      module: ModuleNotification.IMPORT,
      type: rapport.statutGlobal === 'SUCCES' ? 'IMPORT_TERMINE' : 'IMPORT_AVEC_ERREURS',
      niveau: rapport.statutGlobal === 'SUCCES' ? NiveauNotification.SUCCESS : NiveauNotification.WARNING,
      lienCible: '/stock/import-catalogue',
      donneesJson: { typeImport: 'STOCK_CATALOGUE', nomFichier: file.originalname },
    });

    return {
      ...rapport,
      lignesImportees: rapport.lignesValides,
      psfImportes,
      pfImportes,
    };
  }

  private construireRapport(nomFichier: string, lignes: LigneCatalogue[]): ImportPreviewResult<LigneCatalogue> {
    const erreurs = lignes
      .filter((item) => item.erreurs.length > 0)
      .map((item) => ({ numeroLigne: item.numeroLigne, messages: item.erreurs }));
    const lignesValides = lignes.filter((item) => item.erreurs.length === 0).length;
    const doublons = lignes.filter((item) => item.avertissements.includes('DOUBLON_PF')).length;

    return {
      nomFichier,
      totalLignes: lignes.length,
      lignesValides,
      lignesIgnorees: erreurs.length,
      doublons,
      erreurs,
      statutGlobal: normaliserStatutGlobal(erreurs.length, lignesValides),
      apercu: lignes.slice(0, 100),
    };
  }

  private extraireLignes(file: Express.Multer.File) {
    const parse = parserFichierTabulaire(file);
    const premierHeader = parse.headers[0]?.toLowerCase();
    const avecEntete = premierHeader === 'codepsf' || premierHeader === 'code_psf';
    const headers = avecEntete ? parse.headers : ['codePsf', 'codePf', 'designation', 'prix'];
    let dernierCodePsf = '';
    const pfVus = new Set<string>();

    return (avecEntete ? parse.rows : [{ numeroLigne: 1, values: parse.headers }, ...parse.rows]).map((ligne) => {
      const donnees = construireObjetLigne(headers, ligne.values);
      const codePsfLigne = donnees.codePsf?.trim() || donnees.code_psf?.trim() || '';
      const codePf = (donnees.codePf || donnees.code_pf || '').trim();
      const designation = (donnees.designation || '').trim();
      const prixBrut = (donnees.prix || '').trim();
      const erreurs: string[] = [];
      const avertissements: string[] = [];

      if (codePsfLigne) {
        dernierCodePsf = codePsfLigne;
      }

      if (!dernierCodePsf) {
        erreurs.push('codePsf manquant et aucun PSF precedent disponible');
      }
      if (!codePf) {
        erreurs.push('codePf obligatoire');
      }
      if (!designation) {
        erreurs.push('designation obligatoire');
      }
      if (codePf && dernierCodePsf && !codePf.startsWith(dernierCodePsf)) {
        erreurs.push('codePf doit commencer par codePsf');
      }
      if (pfVus.has(codePf)) {
        avertissements.push('DOUBLON_PF');
      } else if (codePf) {
        pfVus.add(codePf);
      }

      let prix: number | null = null;
      if (prixBrut) {
        const normalise = Number(prixBrut.replace(',', '.'));
        if (!Number.isFinite(normalise)) {
          erreurs.push('prix invalide');
        } else if (normalise < 0) {
          erreurs.push('prix doit etre superieur ou egal a 0');
        } else {
          prix = normalise;
        }
      }

      return {
        numeroLigne: ligne.numeroLigne,
        codePsf: dernierCodePsf,
        codePf,
        designation,
        prix,
        erreurs,
        avertissements,
      };
    });
  }
}
