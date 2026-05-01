import { Injectable } from '@nestjs/common';
import { TauxTvaArticle } from '@prisma/client';

import { PrismaService } from '../../commun/prisma/prisma.service';
import { ModifierParametresPaiementDto } from './dto/modifier-parametres-paiement.dto';
import { ModifierParametreEntrepriseDto } from './dto/modifier-parametre-entreprise.dto';
import { ModifierReglesNumerotationDto } from './dto/modifier-regles-numerotation.dto';

const REGLES_PAR_DEFAUT = [
  { codeDocument: 'BCA', prefixe: 'BCA', inclureAnnee: true, separateur: '-', sequenceActuelle: 0, longueurSequence: 6, actif: true },
  { codeDocument: 'BRA', prefixe: 'BRA', inclureAnnee: true, separateur: '-', sequenceActuelle: 0, longueurSequence: 6, actif: true },
  { codeDocument: 'FA', prefixe: 'FA', inclureAnnee: true, separateur: '-', sequenceActuelle: 0, longueurSequence: 6, actif: true },
  { codeDocument: 'DV', prefixe: 'DV', inclureAnnee: true, separateur: '-', sequenceActuelle: 0, longueurSequence: 6, actif: true },
  { codeDocument: 'FV', prefixe: 'FV', inclureAnnee: true, separateur: '-', sequenceActuelle: 0, longueurSequence: 6, actif: true },
] as const;

@Injectable()
export class ParametresService {
  constructor(private readonly prisma: PrismaService) {}

  async getEntreprise(entrepriseId: string) {
    const parametres = await this.prisma.parametreEntreprise.findUnique({
      where: { entrepriseId },
    });

    if (parametres) {
      return parametres;
    }

    const entreprise = await this.prisma.entreprise.findUnique({ where: { id: entrepriseId } });
    return {
      entrepriseId,
      nomCommercial: entreprise?.nom ?? 'SlamaERP',
      logoUrl: null,
      adresse: entreprise?.adresse ?? null,
      matriculeFiscal: null,
      telephone: entreprise?.telephone ?? null,
      email: entreprise?.email ?? null,
      devise: 'TND',
      tvaParDefaut: TauxTvaArticle.TVA_19,
    };
  }

  async updateEntreprise(entrepriseId: string, dto: ModifierParametreEntrepriseDto) {
    const entreprise = await this.prisma.entreprise.findUnique({ where: { id: entrepriseId } });

    return this.prisma.parametreEntreprise.upsert({
      where: { entrepriseId },
      update: {
        ...(dto.nomCommercial !== undefined ? { nomCommercial: dto.nomCommercial.trim() } : {}),
        ...(dto.logoUrl !== undefined ? { logoUrl: nettoyer(dto.logoUrl) } : {}),
        ...(dto.adresse !== undefined ? { adresse: nettoyer(dto.adresse) } : {}),
        ...(dto.matriculeFiscal !== undefined ? { matriculeFiscal: nettoyer(dto.matriculeFiscal) } : {}),
        ...(dto.telephone !== undefined ? { telephone: nettoyer(dto.telephone) } : {}),
        ...(dto.email !== undefined ? { email: nettoyer(dto.email) } : {}),
        ...(dto.devise !== undefined ? { devise: dto.devise.trim().toUpperCase() } : {}),
        ...(dto.tvaParDefaut !== undefined ? { tvaParDefaut: dto.tvaParDefaut } : {}),
      },
      create: {
        entrepriseId,
        nomCommercial: dto.nomCommercial?.trim() || entreprise?.nom || 'SlamaERP',
        logoUrl: nettoyer(dto.logoUrl),
        adresse: nettoyer(dto.adresse ?? entreprise?.adresse ?? undefined),
        matriculeFiscal: nettoyer(dto.matriculeFiscal),
        telephone: nettoyer(dto.telephone ?? entreprise?.telephone ?? undefined),
        email: nettoyer(dto.email ?? entreprise?.email ?? undefined),
        devise: dto.devise?.trim().toUpperCase() || 'TND',
        tvaParDefaut: dto.tvaParDefaut ?? TauxTvaArticle.TVA_19,
      },
    });
  }

  async getEntreprisePublique() {
    const entreprise = await this.prisma.entreprise.findFirst({
      where: { actif: true, supprimeLe: null },
      orderBy: { creeLe: 'asc' },
      select: { id: true, nom: true, adresse: true, email: true, telephone: true },
    });

    if (!entreprise) {
      return {
        nomCommercial: 'SlamaERP',
        logoUrl: null,
        adresse: null,
        email: null,
        telephone: null,
        devise: 'TND',
        slogan: "ERP centralise pour la gestion de l'entreprise",
      };
    }

    const parametres = await this.prisma.parametreEntreprise.findUnique({
      where: { entrepriseId: entreprise.id },
    });

    return {
      nomCommercial: parametres?.nomCommercial ?? entreprise.nom ?? 'SlamaERP',
      logoUrl: parametres?.logoUrl ?? null,
      adresse: parametres?.adresse ?? entreprise.adresse ?? null,
      email: parametres?.email ?? entreprise.email ?? null,
      telephone: parametres?.telephone ?? entreprise.telephone ?? null,
      devise: parametres?.devise ?? 'TND',
      slogan: "ERP centralise pour la gestion de l'entreprise",
    };
  }

  async getNumerotation(entrepriseId: string) {
    const regles = await this.prisma.regleNumerotation.findMany({
      where: { entrepriseId },
      orderBy: { codeDocument: 'asc' },
    });

    return {
      items: regles.length ? regles : REGLES_PAR_DEFAUT,
    };
  }

  async updateNumerotation(entrepriseId: string, dto: ModifierReglesNumerotationDto) {
    await this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.regleNumerotation.upsert({
          where: {
            entrepriseId_codeDocument: {
              entrepriseId,
              codeDocument: item.codeDocument.trim().toUpperCase(),
            },
          },
          update: {
            ...(item.prefixe !== undefined ? { prefixe: item.prefixe.trim().toUpperCase() } : {}),
            ...(item.inclureAnnee !== undefined ? { inclureAnnee: item.inclureAnnee } : {}),
            ...(item.separateur !== undefined ? { separateur: item.separateur } : {}),
            ...(item.sequenceActuelle !== undefined ? { sequenceActuelle: item.sequenceActuelle } : {}),
            ...(item.longueurSequence !== undefined ? { longueurSequence: item.longueurSequence } : {}),
            ...(item.actif !== undefined ? { actif: item.actif } : {}),
          },
          create: {
            entrepriseId,
            codeDocument: item.codeDocument.trim().toUpperCase(),
            prefixe: item.prefixe?.trim().toUpperCase() || item.codeDocument.trim().toUpperCase(),
            inclureAnnee: item.inclureAnnee ?? true,
            separateur: item.separateur ?? '-',
            sequenceActuelle: item.sequenceActuelle ?? 0,
            longueurSequence: item.longueurSequence ?? 6,
            actif: item.actif ?? true,
          },
        }),
      ),
    );

    return this.getNumerotation(entrepriseId);
  }

  async getPaiement(entrepriseId: string) {
    const [modesPaiement, banques, conditionsPaiement] = await this.prisma.$transaction([
      this.prisma.modePaiement.findMany({ where: { entrepriseId }, orderBy: { code: 'asc' } }),
      this.prisma.banque.findMany({ where: { entrepriseId }, orderBy: { code: 'asc' } }),
      this.prisma.conditionPaiement.findMany({ where: { entrepriseId }, orderBy: { code: 'asc' } }),
    ]);

    return { modesPaiement, banques, conditionsPaiement };
  }

  async updatePaiement(entrepriseId: string, dto: ModifierParametresPaiementDto) {
    await this.prisma.$transaction(async (transaction) => {
      for (const item of dto.modesPaiement ?? []) {
        await transaction.modePaiement.upsert({
          where: { entrepriseId_code: { entrepriseId, code: item.code.trim().toUpperCase() } },
          update: {
            libelle: item.libelle.trim(),
            ...(item.actif !== undefined ? { actif: item.actif } : {}),
          },
          create: {
            entrepriseId,
            code: item.code.trim().toUpperCase(),
            libelle: item.libelle.trim(),
            actif: item.actif ?? true,
          },
        });
      }

      for (const item of dto.banques ?? []) {
        await transaction.banque.upsert({
          where: { entrepriseId_code: { entrepriseId, code: item.code.trim().toUpperCase() } },
          update: {
            nom: item.nom.trim(),
            rib: nettoyer(item.rib),
            ...(item.actif !== undefined ? { actif: item.actif } : {}),
          },
          create: {
            entrepriseId,
            code: item.code.trim().toUpperCase(),
            nom: item.nom.trim(),
            rib: nettoyer(item.rib),
            actif: item.actif ?? true,
          },
        });
      }

      for (const item of dto.conditionsPaiement ?? []) {
        await transaction.conditionPaiement.upsert({
          where: { entrepriseId_code: { entrepriseId, code: item.code.trim().toUpperCase() } },
          update: {
            libelle: item.libelle.trim(),
            delaiJours: item.delaiJours,
            ...(item.actif !== undefined ? { actif: item.actif } : {}),
          },
          create: {
            entrepriseId,
            code: item.code.trim().toUpperCase(),
            libelle: item.libelle.trim(),
            delaiJours: item.delaiJours,
            actif: item.actif ?? true,
          },
        });
      }
    });

    return this.getPaiement(entrepriseId);
  }
}

function nettoyer(valeur?: string | null) {
  const nettoyee = valeur?.trim();
  return nettoyee ? nettoyee : null;
}
