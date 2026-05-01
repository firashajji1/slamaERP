import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../commun/prisma/prisma.service';

type ProfilConnecte = {
  entrepriseId: string;
  permissions?: string[];
  roleGlobalCodes?: string[];
  rolesModules?: Array<{ module?: string }>;
};

@Injectable()
export class RechercheService {
  constructor(private readonly prisma: PrismaService) {}

  async rechercher(profil: ProfilConnecte, q: string) {
    const terme = q.trim();
    if (terme.length < 2) {
      return { query: terme, total: 0, groups: {} };
    }

    const groups: Record<string, unknown[]> = {};

    if (this.peutVoir(profil, 'articles.lecture', 'ARTICLES')) {
      groups.articles = await this.prisma.article.findMany({
        where: {
          OR: [
            { codeArticle: { contains: terme, mode: 'insensitive' } },
            { designation: { contains: terme, mode: 'insensitive' } },
          ],
        },
        take: 8,
        orderBy: { codeArticle: 'asc' },
        select: {
          codeArticle: true,
          designation: true,
          typeArticle: true,
          codeStockSource: true,
        },
      });
    }

    if (this.peutVoir(profil, 'stock.lecture', 'STOCK')) {
      const [matieres, psf, pf, mouvements] = await this.prisma.$transaction([
        this.prisma.matierePremiere.findMany({
          where: {
            OR: [{ code: { contains: terme, mode: 'insensitive' } }, { nom: { contains: terme, mode: 'insensitive' } }],
          },
          take: 5,
          orderBy: { code: 'asc' },
        }),
        this.prisma.produitSemiFini.findMany({
          where: {
            OR: [{ code: { contains: terme, mode: 'insensitive' } }, { designation: { contains: terme, mode: 'insensitive' } }],
          },
          include: { produitsFinis: { take: 3, orderBy: { code: 'asc' } } },
          take: 5,
          orderBy: { code: 'asc' },
        }),
        this.prisma.produitFini.findMany({
          where: {
            OR: [
              { code: { contains: terme, mode: 'insensitive' } },
              { designation: { contains: terme, mode: 'insensitive' } },
              { codePsf: { contains: terme, mode: 'insensitive' } },
            ],
          },
          take: 5,
          orderBy: { code: 'asc' },
        }),
        this.prisma.mouvementStock.findMany({
          where: {
            OR: [
              { codeElement: { contains: terme, mode: 'insensitive' } },
              { reference: { contains: terme, mode: 'insensitive' } },
            ],
          },
          take: 5,
          orderBy: { creeLe: 'desc' },
        }),
      ]);

      groups.stock = [
        ...matieres.map((item) => ({ type: 'MATIERE', code: item.code, designation: item.nom, lien: `/stock/matieres?recherche=${encodeURIComponent(item.code)}` })),
        ...psf.map((item) => ({ type: 'PSF', code: item.code, designation: item.designation, pfLies: item.produitsFinis.map((pfItem) => pfItem.code), lien: `/stock/psf?recherche=${encodeURIComponent(item.code)}` })),
        ...pf.map((item) => ({ type: 'PF', code: item.code, designation: item.designation, parent: item.codePsf, lien: `/stock/pf?recherche=${encodeURIComponent(item.code)}` })),
        ...mouvements.map((item) => ({ type: 'MOUVEMENT', code: item.codeElement, designation: item.reference || item.motif || 'Mouvement recent', lien: `/stock/mouvements?recherche=${encodeURIComponent(item.codeElement)}` })),
      ];
    }

    if (this.peutVoir(profil, 'achats.lecture', 'ACHATS')) {
      const [fournisseurs, commandes, receptions] = await this.prisma.$transaction([
        this.prisma.fournisseur.findMany({
          where: {
            OR: [
              { codeFournisseur: { contains: terme, mode: 'insensitive' } },
              { nom: { contains: terme, mode: 'insensitive' } },
              { nomEntreprise: { contains: terme, mode: 'insensitive' } },
            ],
          },
          take: 5,
          orderBy: { codeFournisseur: 'asc' },
        }),
        this.prisma.bonCommandeAchat.findMany({
          where: {
            OR: [
              { numero: { contains: terme, mode: 'insensitive' } },
              { fournisseurCode: { contains: terme, mode: 'insensitive' } },
            ],
          },
          take: 5,
          orderBy: { dateCommande: 'desc' },
        }),
        this.prisma.bonReceptionAchat.findMany({
          where: {
            OR: [
              { numero: { contains: terme, mode: 'insensitive' } },
              { fournisseurCode: { contains: terme, mode: 'insensitive' } },
              { bonCommandeNumero: { contains: terme, mode: 'insensitive' } },
            ],
          },
          take: 5,
          orderBy: { dateReception: 'desc' },
        }),
      ]);

      groups.fournisseurs = fournisseurs.map((item) => ({
        codeFournisseur: item.codeFournisseur,
        nom: item.nom,
        nomEntreprise: item.nomEntreprise,
        lien: `/achats/fournisseurs/${item.codeFournisseur}?mode=view`,
      }));
      groups.commandes = commandes.map((item) => ({
        numero: item.numero,
        fournisseurCode: item.fournisseurCode,
        statut: item.statut,
        lien: `/achats/commandes/${item.numero}`,
      }));
      groups.receptions = receptions.map((item) => ({
        numero: item.numero,
        fournisseurCode: item.fournisseurCode,
        statut: item.statut,
        lien: `/achats/receptions/${item.numero}`,
      }));
    }

    if (this.peutVoir(profil, 'employes.lecture', 'RH') || this.peutVoir(profil, 'absences.lecture', 'RH')) {
      const [employes, absences] = await this.prisma.$transaction([
        this.prisma.employe.findMany({
          where: {
            entrepriseId: profil.entrepriseId,
            OR: [
              { matricule: { contains: terme, mode: 'insensitive' } },
              { prenom: { contains: terme, mode: 'insensitive' } },
              { nom: { contains: terme, mode: 'insensitive' } },
            ],
          },
          include: { utilisateur: true },
          take: 5,
          orderBy: { matricule: 'asc' },
        }),
        this.prisma.absence.findMany({
          where: {
            entrepriseId: profil.entrepriseId,
            OR: [
              { motif: { contains: terme, mode: 'insensitive' } },
              { employe: { matricule: { contains: terme, mode: 'insensitive' } } },
              { employe: { prenom: { contains: terme, mode: 'insensitive' } } },
              { employe: { nom: { contains: terme, mode: 'insensitive' } } },
            ],
          },
          include: { employe: true },
          take: 5,
          orderBy: { dateDebut: 'desc' },
        }),
      ]);

      groups.employes = employes.map((item) => ({
        id: item.id,
        matricule: item.matricule,
        nomComplet: `${item.prenom} ${item.nom}`,
        compteUtilisateur: item.utilisateur?.nomUtilisateur ?? null,
        lien: `/rh/employes/${item.id}`,
      }));
      groups.absences = absences.map((item) => ({
        id: item.id,
        employe: `${item.employe.prenom} ${item.employe.nom}`,
        matricule: item.employe.matricule,
        statut: item.statut,
        lien: `/rh/absences?recherche=${encodeURIComponent(item.employe.matricule)}`,
      }));
    }

    const total = Object.values(groups).reduce((somme, items) => somme + (Array.isArray(items) ? items.length : 0), 0);
    return { query: terme, total, groups };
  }

  private peutVoir(profil: ProfilConnecte, permission: string, module: string) {
    return (
      (profil.roleGlobalCodes ?? []).includes('SUPER_ADMIN') ||
      (profil.permissions ?? []).includes(permission) ||
      (profil.rolesModules ?? []).some((item) => item?.module === module)
    );
  }
}
