import { Prisma, PrismaClient } from '@prisma/client';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import * as path from 'node:path';

type LigneErreur = {
  code: string;
  ligne: number | null;
  message: string;
  contenu?: string;
};

type ProduitSemiFiniImport = {
  code: string;
  designation: string;
  prix: string | null;
  ligneSource: number;
};

type ProduitFiniImport = {
  code: string;
  codePsf: string;
  designation: string;
  prix: string | null;
  ligneSource: number;
};

type StatistiquesImport = {
  totalLignes: number;
  lignesVidesIgnorees: number;
  lignesInvalidesIgnorees: number;
  doublonsFichier: number;
  erreursFormat: number;
  psfCrees: number;
  psfMisAJour: number;
  psfInchanges: number;
  pfCrees: number;
  pfMisAJour: number;
  pfInchanges: number;
};

const prisma = new PrismaClient();
const cheminFichier = path.resolve(__dirname, '..', 'data.txt');
const modeDryRun = process.argv.includes('--dry-run');
const limiteErreursAffichees = 20;
const frequenceJournalProgression = 500;

function parserLigneCsv(ligne: string): string[] {
  const valeurs: string[] = [];
  let courant = '';
  let dansGuillemets = false;

  for (let index = 0; index < ligne.length; index += 1) {
    const caractere = ligne[index];

    if (caractere === '"') {
      if (dansGuillemets && ligne[index + 1] === '"') {
        courant += '"';
        index += 1;
        continue;
      }

      dansGuillemets = !dansGuillemets;
      continue;
    }

    if (caractere === ',' && !dansGuillemets) {
      valeurs.push(courant);
      courant = '';
      continue;
    }

    courant += caractere;
  }

  if (dansGuillemets) {
    throw new Error('guillemet CSV non ferme');
  }

  valeurs.push(courant);
  return valeurs;
}

function normaliserTexte(valeur: string | undefined): string {
  return (valeur ?? '').trim();
}

function normaliserDecimal(valeur: string | null): string | null {
  if (valeur === null) {
    return null;
  }

  let resultat = valeur.trim();
  if (resultat.length === 0) {
    return null;
  }

  resultat = resultat.replace(/\s+/g, '').replace(',', '.');

  if (!/^-?\d+(?:\.\d+)?$/.test(resultat)) {
    throw new Error(`valeur numerique invalide: "${valeur}"`);
  }

  const negatif = resultat.startsWith('-');
  const valeurSansSigne = negatif ? resultat.slice(1) : resultat;
  const [partieEntiereBrute, partieDecimaleBrute = ''] = valeurSansSigne.split('.');
  const partieEntiere = partieEntiereBrute.replace(/^0+(?=\d)/, '') || '0';
  const partieDecimale = partieDecimaleBrute.replace(/0+$/, '');
  const decimalNormalise = partieDecimale.length > 0 ? `${partieEntiere}.${partieDecimale}` : partieEntiere;

  return negatif ? `-${decimalNormalise}` : decimalNormalise;
}

function ajouterErreur(
  erreurs: LigneErreur[],
  statistiques: StatistiquesImport,
  code: string,
  ligne: number | null,
  message: string,
  contenu?: string,
): void {
  erreurs.push({ code, ligne, message, contenu });
  statistiques.lignesInvalidesIgnorees += ligne === null ? 0 : 1;
  statistiques.erreursFormat += 1;
}

function enregistrerPsf(
  psfParCode: Map<string, ProduitSemiFiniImport>,
  statistiques: StatistiquesImport,
  erreurs: LigneErreur[],
  psf: ProduitSemiFiniImport,
  contenuLigne: string,
): void {
  const existant = psfParCode.get(psf.code);

  if (!existant) {
    psfParCode.set(psf.code, psf);
    return;
  }

  if (existant.designation !== psf.designation || normaliserDecimal(existant.prix) !== normaliserDecimal(psf.prix)) {
    statistiques.doublonsFichier += 1;
    erreurs.push({
      code: 'PSF_DUPLIQUE_CONFLIT',
      ligne: psf.ligneSource,
      message: `PSF ${psf.code} deja defini a la ligne ${existant.ligneSource}, conservation de la premiere version.`,
      contenu: contenuLigne,
    });
    return;
  }

  statistiques.doublonsFichier += 1;
}

function enregistrerPf(
  pfParCode: Map<string, ProduitFiniImport>,
  statistiques: StatistiquesImport,
  erreurs: LigneErreur[],
  pf: ProduitFiniImport,
  contenuLigne: string,
): void {
  const existant = pfParCode.get(pf.code);

  if (!existant) {
    pfParCode.set(pf.code, pf);
    return;
  }

  if (
    existant.codePsf !== pf.codePsf ||
    existant.designation !== pf.designation ||
    normaliserDecimal(existant.prix) !== normaliserDecimal(pf.prix)
  ) {
    statistiques.doublonsFichier += 1;
    erreurs.push({
      code: 'PF_DUPLIQUE_CONFLIT',
      ligne: pf.ligneSource,
      message: `PF ${pf.code} deja defini a la ligne ${existant.ligneSource}, conservation de la premiere version.`,
      contenu: contenuLigne,
    });
    return;
  }

  statistiques.doublonsFichier += 1;
}

function afficherProgression(prefixe: string, courant: number, total: number): void {
  if (courant === total || courant % frequenceJournalProgression === 0) {
    console.log(`[${prefixe}] ${courant}/${total}`);
  }
}

function afficherRapport(
  statistiques: StatistiquesImport,
  erreurs: LigneErreur[],
  hashFichier: string,
  dejaImporteLe: Date | null,
): void {
  console.log('');
  console.log('=== Rapport import catalogue stock ===');
  console.log(`Mode                 : ${modeDryRun ? 'dry-run' : 'import'}`);
  console.log(`Fichier              : ${cheminFichier}`);
  console.log(`Hash SHA-256         : ${hashFichier}`);
  console.log(`Deja importe         : ${dejaImporteLe ? dejaImporteLe.toISOString() : 'non'}`);
  console.log(`Lignes lues          : ${statistiques.totalLignes}`);
  console.log(`Lignes vides ignorees: ${statistiques.lignesVidesIgnorees}`);
  console.log(`Lignes invalides     : ${statistiques.lignesInvalidesIgnorees}`);
  console.log(`Doublons fichier     : ${statistiques.doublonsFichier}`);
  console.log(`Erreurs format       : ${statistiques.erreursFormat}`);
  console.log(`PSF crees            : ${statistiques.psfCrees}`);
  console.log(`PSF mis a jour       : ${statistiques.psfMisAJour}`);
  console.log(`PSF inchanges        : ${statistiques.psfInchanges}`);
  console.log(`PF crees             : ${statistiques.pfCrees}`);
  console.log(`PF mis a jour        : ${statistiques.pfMisAJour}`);
  console.log(`PF inchanges         : ${statistiques.pfInchanges}`);
  console.log(`Erreurs journalisees : ${erreurs.length}`);

  if (erreurs.length > 0) {
    console.log('');
    console.log(`Premieres erreurs (${Math.min(erreurs.length, limiteErreursAffichees)}):`);

    erreurs.slice(0, limiteErreursAffichees).forEach((erreur) => {
      const prefixeLigne = erreur.ligne === null ? 'ligne n/a' : `ligne ${erreur.ligne}`;
      console.log(`- [${erreur.code}] ${prefixeLigne}: ${erreur.message}`);
    });
  }
}

async function chargerProduitsExistants<T extends { code: string }>(
  codes: string[],
  chargeur: (lotCodes: string[]) => Promise<T[]>,
): Promise<Map<string, T>> {
  const resultat = new Map<string, T>();
  const tailleLot = 1000;

  for (let index = 0; index < codes.length; index += tailleLot) {
    const lotCodes = codes.slice(index, index + tailleLot);
    const enregistrements = await chargeur(lotCodes);

    enregistrements.forEach((enregistrement) => {
      resultat.set(enregistrement.code, enregistrement);
    });
  }

  return resultat;
}

async function main() {
  const contenu = await readFile(cheminFichier, 'utf8');
  const hashFichier = createHash('sha256').update(contenu).digest('hex');
  const lignes = contenu.split(/\r?\n/);
  const erreurs: LigneErreur[] = [];
  const statistiques: StatistiquesImport = {
    totalLignes: lignes.length,
    lignesVidesIgnorees: 0,
    lignesInvalidesIgnorees: 0,
    doublonsFichier: 0,
    erreursFormat: 0,
    psfCrees: 0,
    psfMisAJour: 0,
    psfInchanges: 0,
    pfCrees: 0,
    pfMisAJour: 0,
    pfInchanges: 0,
  };

  const psfParCode = new Map<string, ProduitSemiFiniImport>();
  const pfParCode = new Map<string, ProduitFiniImport>();
  let codePsfCourant: string | null = null;

  lignes.forEach((ligneBrute, index) => {
    const numeroLigne = index + 1;
    const ligneNettoyee = ligneBrute.trim();

    if (ligneNettoyee.length === 0) {
      statistiques.lignesVidesIgnorees += 1;
      return;
    }

    let colonnes: string[];

    try {
      colonnes = parserLigneCsv(ligneBrute).map((colonne) => normaliserTexte(colonne));
    } catch (error) {
      ajouterErreur(
        erreurs,
        statistiques,
        'CSV_INVALIDE',
        numeroLigne,
        error instanceof Error ? error.message : 'ligne CSV invalide',
        ligneBrute,
      );
      return;
    }

    if (colonnes.length < 3 || colonnes.length > 4) {
      ajouterErreur(
        erreurs,
        statistiques,
        'COLONNES_INVALIDES',
        numeroLigne,
        `nombre de colonnes attendu: 3 ou 4, recu: ${colonnes.length}`,
        ligneBrute,
      );
      return;
    }

    const codePsfBrut = colonnes[0];
    const codePf = colonnes[1];
    const designation = colonnes[2];
    const prixBrut = colonnes[3] ?? '';

    if (codePsfBrut.length > 0) {
      codePsfCourant = codePsfBrut;
    }

    if (!codePsfCourant) {
      ajouterErreur(
        erreurs,
        statistiques,
        'PSF_ABSENT',
        numeroLigne,
        'aucun code PSF courant disponible pour cette ligne',
        ligneBrute,
      );
      return;
    }

    if (designation.length === 0) {
      ajouterErreur(
        erreurs,
        statistiques,
        'DESIGNATION_ABSENTE',
        numeroLigne,
        'designation obligatoire absente',
        ligneBrute,
      );
      return;
    }

    let prix: string | null;

    try {
      prix = normaliserDecimal(prixBrut);
    } catch (error) {
      ajouterErreur(
        erreurs,
        statistiques,
        'PRIX_INVALIDE',
        numeroLigne,
        error instanceof Error ? error.message : 'prix invalide',
        ligneBrute,
      );
      return;
    }

    if (codePsfBrut.length > 0) {
      enregistrerPsf(
        psfParCode,
        statistiques,
        erreurs,
        {
          code: codePsfCourant,
          designation,
          prix,
          ligneSource: numeroLigne,
        },
        ligneBrute,
      );
    }

    if (codePf.length === 0) {
      ajouterErreur(
        erreurs,
        statistiques,
        'PF_ABSENT',
        numeroLigne,
        'code PF obligatoire absent',
        ligneBrute,
      );
      return;
    }

    if (!codePf.startsWith(codePsfCourant)) {
      ajouterErreur(
        erreurs,
        statistiques,
        'RELATION_PSF_PF_INVALIDE',
        numeroLigne,
        `le code PF ${codePf} ne commence pas par le code PSF ${codePsfCourant}`,
        ligneBrute,
      );
      return;
    }

    enregistrerPf(
      pfParCode,
      statistiques,
      erreurs,
      {
        code: codePf,
        codePsf: codePsfCourant,
        designation,
        prix,
        ligneSource: numeroLigne,
      },
      ligneBrute,
    );
  });

  if (modeDryRun) {
    statistiques.psfInchanges = psfParCode.size;
    statistiques.pfInchanges = pfParCode.size;
    afficherRapport(statistiques, erreurs, hashFichier, null);
    return;
  }

  const importExistant = await prisma.importCatalogueStock.findUnique({
    where: { hashFichier },
    select: { importeLe: true },
  });

  const psfExistants = await chargerProduitsExistants([...psfParCode.keys()], (lotCodes) =>
    prisma.produitSemiFini.findMany({
      where: { code: { in: lotCodes } },
      select: { code: true, designation: true, prix: true, actif: true },
    }),
  );

  const pfExistants = await chargerProduitsExistants([...pfParCode.keys()], (lotCodes) =>
    prisma.produitFini.findMany({
      where: { code: { in: lotCodes } },
      select: { code: true, codePsf: true, designation: true, prix: true, actif: true },
    }),
  );

  const listePsf = [...psfParCode.values()];

  for (let index = 0; index < listePsf.length; index += 1) {
    const psf = listePsf[index];
    const existant = psfExistants.get(psf.code);

    try {
      if (!existant) {
        await prisma.produitSemiFini.create({
          data: {
            code: psf.code,
            designation: psf.designation,
            prix: psf.prix,
            actif: true,
          },
        });
        statistiques.psfCrees += 1;
      } else {
        const prixExistant = normaliserDecimal(existant.prix?.toString() ?? null);
        const miseAJourNecessaire =
          existant.designation !== psf.designation || prixExistant !== psf.prix || existant.actif !== true;

        if (!miseAJourNecessaire) {
          statistiques.psfInchanges += 1;
        } else {
          await prisma.produitSemiFini.update({
            where: { code: psf.code },
            data: {
              designation: psf.designation,
              prix: psf.prix,
              actif: true,
            },
          });
          statistiques.psfMisAJour += 1;
        }
      }
    } catch (error) {
      erreurs.push({
        code: 'PSF_PERSISTENCE_ECHEC',
        ligne: psf.ligneSource,
        message: error instanceof Error ? error.message : `echec de persistence du PSF ${psf.code}`,
      });
    }

    afficherProgression('psf', index + 1, listePsf.length);
  }

  const listePf = [...pfParCode.values()];

  for (let index = 0; index < listePf.length; index += 1) {
    const pf = listePf[index];
    const psfAssocie = psfParCode.get(pf.codePsf) ?? psfExistants.get(pf.codePsf);

    if (!psfAssocie) {
      erreurs.push({
        code: 'PSF_PARENT_INTROUVABLE',
        ligne: pf.ligneSource,
        message: `aucun PSF parent persiste pour le PF ${pf.code} avec codePsf ${pf.codePsf}`,
      });
      continue;
    }

    const existant = pfExistants.get(pf.code);

    try {
      if (!existant) {
        await prisma.produitFini.create({
          data: {
            code: pf.code,
            codePsf: pf.codePsf,
            designation: pf.designation,
            prix: pf.prix,
            actif: true,
          },
        });
        statistiques.pfCrees += 1;
      } else {
        const prixExistant = normaliserDecimal(existant.prix?.toString() ?? null);
        const miseAJourNecessaire =
          existant.codePsf !== pf.codePsf ||
          existant.designation !== pf.designation ||
          prixExistant !== pf.prix ||
          existant.actif !== true;

        if (!miseAJourNecessaire) {
          statistiques.pfInchanges += 1;
        } else {
          await prisma.produitFini.update({
            where: { code: pf.code },
            data: {
              codePsf: pf.codePsf,
              designation: pf.designation,
              prix: pf.prix,
              actif: true,
            },
          });
          statistiques.pfMisAJour += 1;
        }
      }
    } catch (error) {
      erreurs.push({
        code: 'PF_PERSISTENCE_ECHEC',
        ligne: pf.ligneSource,
        message: error instanceof Error ? error.message : `echec de persistence du PF ${pf.code}`,
      });
    }

    afficherProgression('pf', index + 1, listePf.length);
  }

  const erreursJson = erreurs.length > 0 ? (erreurs as Prisma.InputJsonValue) : Prisma.JsonNull;

  await prisma.importCatalogueStock.upsert({
    where: { hashFichier },
    update: {
      nomFichier: path.basename(cheminFichier),
      importeLe: new Date(),
      nombrePsf: statistiques.psfCrees + statistiques.psfMisAJour + statistiques.psfInchanges,
      nombrePf: statistiques.pfCrees + statistiques.pfMisAJour + statistiques.pfInchanges,
      erreursJson,
    },
    create: {
      nomFichier: path.basename(cheminFichier),
      hashFichier,
      nombrePsf: statistiques.psfCrees + statistiques.psfMisAJour + statistiques.psfInchanges,
      nombrePf: statistiques.pfCrees + statistiques.pfMisAJour + statistiques.pfInchanges,
      erreursJson,
    },
  });

  afficherRapport(statistiques, erreurs, hashFichier, importExistant?.importeLe ?? null);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
