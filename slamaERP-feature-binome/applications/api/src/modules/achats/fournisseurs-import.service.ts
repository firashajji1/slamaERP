import { BadRequestException, Injectable } from '@nestjs/common';
import { ModuleNotification, NiveauNotification, Prisma, StatutImportExecution, TypeImportExecution } from '@prisma/client';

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

type LigneFournisseur = {
  numeroLigne: number;
  codeFournisseur: string;
  nom: string;
  nomEntreprise: string | null;
  matriculeFiscal: string | null;
  rib: string | null;
  telephone: string | null;
  email: string | null;
  adresse: string | null;
  ville: string | null;
  pays: string | null;
  plafondCredit: number;
  soldeCourant: number;
  actif: boolean;
  notes: string | null;
  erreurs: string[];
  avertissements: string[];
};

@Injectable()
export class FournisseursImportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async preview(file: Express.Multer.File): Promise<ImportPreviewResult<LigneFournisseur>> {
    const lignes = await this.extraireLignes(file);
    return this.construireRapport(file.originalname, lignes);
  }

  async confirm(file: Express.Multer.File, entrepriseId: string, utilisateurId?: string) {
    const lignes = await this.extraireLignes(file);
    const rapport = this.construireRapport(file.originalname, lignes);

    if (rapport.lignesValides === 0) {
      throw new BadRequestException("Aucune ligne valide a importer pour les fournisseurs");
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

        await transaction.fournisseur.upsert({
          where: { codeFournisseur: ligne.codeFournisseur },
          update: {
            nom: ligne.nom,
            nomEntreprise: ligne.nomEntreprise,
            matriculeFiscal: ligne.matriculeFiscal,
            rib: ligne.rib,
            telephone: ligne.telephone || '',
            email: ligne.email || '',
            adresse: ligne.adresse || '',
            ville: ligne.ville || '',
            pays: ligne.pays || '',
            plafondCredit: new Prisma.Decimal(ligne.plafondCredit),
            soldeCourant: new Prisma.Decimal(ligne.soldeCourant),
            actif: ligne.actif,
            notes: ligne.notes,
          },
          create: {
            codeFournisseur: ligne.codeFournisseur,
            nom: ligne.nom,
            nomEntreprise: ligne.nomEntreprise,
            matriculeFiscal: ligne.matriculeFiscal,
            rib: ligne.rib,
            telephone: ligne.telephone || '',
            email: ligne.email || '',
            adresse: ligne.adresse || '',
            ville: ligne.ville || '',
            pays: ligne.pays || '',
            plafondCredit: new Prisma.Decimal(ligne.plafondCredit),
            soldeCourant: new Prisma.Decimal(ligne.soldeCourant),
            actif: ligne.actif,
            notes: ligne.notes,
          },
        });

        lignesImportees += 1;
      }

      await transaction.importExecution.create({
        data: {
          entrepriseId,
          utilisateurId: utilisateurId ?? null,
          typeImport: TypeImportExecution.FOURNISSEURS,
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
      permission: 'achats.lecture',
      codeModule: 'ACHATS',
      titre: rapport.statutGlobal === 'SUCCES' ? 'Import fournisseurs termine' : 'Import fournisseurs avec erreurs',
      message: `${lignesImportees} ligne(s) importee(s), ${lignesIgnorees} ignoree(s).`,
      module: ModuleNotification.IMPORT,
      type: rapport.statutGlobal === 'SUCCES' ? 'IMPORT_TERMINE' : 'IMPORT_AVEC_ERREURS',
      niveau: rapport.statutGlobal === 'SUCCES' ? NiveauNotification.SUCCESS : NiveauNotification.WARNING,
      lienCible: '/achats/fournisseurs/import',
      donneesJson: { typeImport: 'FOURNISSEURS', nomFichier: file.originalname },
    });

    return { ...rapport, lignesImportees, lignesIgnorees };
  }

  private construireRapport(nomFichier: string, lignes: LigneFournisseur[]): ImportPreviewResult<LigneFournisseur> {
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
        const erreurs: string[] = [];
        const avertissements: string[] = [];
        const codeFournisseur = (donnees.codeFournisseur || '').trim();
        const nom = (donnees.nom || '').trim();
        const nomEntreprise = nettoyer(donnees.nomEntreprise);
        const matriculeFiscal = nettoyer(donnees.matriculeFiscal);
        const rib = nettoyer(donnees.rib);
        const telephone = nettoyer(donnees.telephone);
        const email = nettoyer(donnees.email);
        const adresse = nettoyer(donnees.adresse);
        const ville = nettoyer(donnees.ville);
        const pays = nettoyer(donnees.pays);
        const plafondCredit = convertirEnNombre(donnees.plafondCredit, 'plafondCredit') ?? 0;
        const soldeCourant = convertirEnNombre(donnees.soldeCourant, 'soldeCourant') ?? 0;
        const actif = convertirEnBooleen(donnees.actif, true);
        const notes = nettoyer(donnees.notes);

        if (!codeFournisseur) {
          erreurs.push('codeFournisseur obligatoire');
        }
        if (!nom && !nomEntreprise) {
          erreurs.push('nom ou nomEntreprise obligatoire');
        }
        if (plafondCredit < 0) {
          erreurs.push('plafondCredit doit etre superieur ou egal a 0');
        }
        if (soldeCourant < 0) {
          erreurs.push('soldeCourant doit etre superieur ou egal a 0');
        }
        if (codes.has(codeFournisseur)) {
          avertissements.push('DOUBLON');
        } else if (codeFournisseur) {
          codes.add(codeFournisseur);
        }

        if (matriculeFiscal) {
          const utilise = await this.prisma.fournisseur.findFirst({
            where: {
              matriculeFiscal,
              NOT: { codeFournisseur },
            },
            select: { codeFournisseur: true },
          });
          if (utilise) {
            erreurs.push(`matriculeFiscal deja utilise par ${utilise.codeFournisseur}`);
          }
        }

        if (rib) {
          const utilise = await this.prisma.fournisseur.findFirst({
            where: {
              rib,
              NOT: { codeFournisseur },
            },
            select: { codeFournisseur: true },
          });
          if (utilise) {
            erreurs.push(`rib deja utilise par ${utilise.codeFournisseur}`);
          }
        }

        return {
          numeroLigne: ligne.numeroLigne,
          codeFournisseur,
          nom,
          nomEntreprise,
          matriculeFiscal,
          rib,
          telephone,
          email,
          adresse,
          ville,
          pays,
          plafondCredit,
          soldeCourant,
          actif,
          notes,
          erreurs,
          avertissements,
        } satisfies LigneFournisseur;
      }),
    );

    return lignes;
  }
}

function nettoyer(valeur?: string | null) {
  const nettoyee = valeur?.trim();
  return nettoyee ? nettoyee : null;
}
