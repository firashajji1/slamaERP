import { BadRequestException } from '@nestjs/common';
import { createHash } from 'crypto';

export type ImportPreviewRow = {
  numeroLigne: number;
  donnees: Record<string, string>;
  erreurs: string[];
  avertissements: string[];
  statut: 'VALIDE' | 'ERREUR';
};

export type ImportPreviewResult<T = Record<string, string>> = {
  nomFichier: string;
  totalLignes: number;
  lignesValides: number;
  lignesIgnorees: number;
  doublons: number;
  erreurs: Array<{ numeroLigne: number; messages: string[] }>;
  statutGlobal: 'SUCCES' | 'PARTIEL' | 'ECHEC';
  apercu: T[];
};

type ParsedFile = {
  headers: string[];
  rows: Array<{ numeroLigne: number; values: string[] }>;
};

const DELIMITERS = [',', ';', '\t', '|'];

export function lireTexteFichier(file?: Express.Multer.File) {
  if (!file?.buffer?.length) {
    throw new BadRequestException('Fichier vide ou introuvable');
  }

  return file.buffer.toString('utf-8').replace(/^\uFEFF/, '');
}

export function hacherBuffer(buffer: Buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

export function parserFichierTabulaire(file?: Express.Multer.File): ParsedFile {
  const texte = lireTexteFichier(file);
  const lignes = texte
    .split(/\r?\n/)
    .map((ligne) => ligne.trimEnd())
    .filter((ligne) => ligne.trim().length > 0);

  if (lignes.length < 2) {
    throw new BadRequestException('Le fichier doit contenir un en-tete et au moins une ligne de donnees');
  }

  const delimiter = detecterSeparateur(lignes[0]);
  const headers = parseCsvLine(lignes[0], delimiter).map(normaliserHeader);

  if (!headers.length || headers.every((header) => !header)) {
    throw new BadRequestException("L'en-tete du fichier est invalide");
  }

  const rows = lignes.slice(1).map((ligne, index) => ({
    numeroLigne: index + 2,
    values: parseCsvLine(ligne, delimiter),
  }));

  return { headers, rows };
}

export function convertirEnBooleen(valeur: string | undefined, valeurParDefaut = false) {
  if (valeur === undefined || valeur === null || valeur === '') {
    return valeurParDefaut;
  }

  const nettoyee = valeur.trim().toLowerCase();
  if (['1', 'true', 'vrai', 'oui', 'yes', 'actif'].includes(nettoyee)) {
    return true;
  }
  if (['0', 'false', 'faux', 'non', 'no', 'inactif'].includes(nettoyee)) {
    return false;
  }

  throw new BadRequestException(`Valeur booleenne invalide: ${valeur}`);
}

export function convertirEnNombre(valeur: string | undefined, champ: string, obligatoire = false) {
  if (valeur === undefined || valeur === null || valeur.trim() === '') {
    if (obligatoire) {
      throw new BadRequestException(`${champ} est obligatoire`);
    }
    return null;
  }

  const normalisee = valeur.replace(/\s/g, '').replace(',', '.');
  const nombre = Number(normalisee);
  if (!Number.isFinite(nombre)) {
    throw new BadRequestException(`${champ} invalide`);
  }
  return nombre;
}

export function construireObjetLigne(
  headers: string[],
  values: string[],
): Record<string, string> {
  const entree = Object.fromEntries(headers.map((header, index) => [header, (values[index] ?? '').trim()]));
  return entree;
}

export function normaliserStatutGlobal(erreurs: number, valides: number) {
  if (erreurs === 0) {
    return 'SUCCES' as const;
  }
  if (valides === 0) {
    return 'ECHEC' as const;
  }
  return 'PARTIEL' as const;
}

function detecterSeparateur(ligne: string) {
  const resultat = DELIMITERS
    .map((delimiter) => ({ delimiter, score: parseCsvLine(ligne, delimiter).length }))
    .sort((a, b) => b.score - a.score)[0];

  return resultat?.score > 1 ? resultat.delimiter : ';';
}

function normaliserHeader(header: string) {
  return header.replace(/^\uFEFF/, '').trim();
}

function parseCsvLine(line: string, delimiter: string) {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];

    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && char === delimiter) {
      values.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}
