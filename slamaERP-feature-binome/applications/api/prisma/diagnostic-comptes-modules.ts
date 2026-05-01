import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function formaterBcrypt(hash: string | null | undefined) {
  const valeur = hash ?? '';
  return {
    motDePasseHashPresent: valeur.length > 0 ? 'oui' : 'non',
    longueurHash: valeur.length,
    prefixeBcrypt: valeur.startsWith('$2a$') || valeur.startsWith('$2b$') ? 'oui' : 'non',
  };
}

async function main() {
  const utilisateurs = await prisma.utilisateur.findMany({
    where: {
      supprimeLe: null,
      affectationsModule: {
        some: {},
      },
    },
    include: {
      employe: {
        include: {
          departement: true,
        },
      },
      affectationsModule: {
        include: {
          moduleMetier: true,
          roleModule: true,
        },
      },
      affectationsRoleGlobal: {
        where: { actif: true },
        include: {
          roleGlobal: true,
        },
      },
    },
    orderBy: {
      creeLe: 'desc',
    },
  });

  const resultat = utilisateurs.map((utilisateur) => ({
    email: utilisateur.email,
    nomUtilisateur: utilisateur.nomUtilisateur,
    actif: utilisateur.actif,
    verrouille: utilisateur.verrouille,
    changementMotDePasseObligatoire: utilisateur.changementMotDePasseObligatoire,
    creeLe: utilisateur.creeLe,
    employeLie: utilisateur.employe ? 'oui' : 'non',
    matriculeEmploye: utilisateur.employe?.matricule ?? null,
    departement: utilisateur.employe?.departement?.nom ?? null,
    poste: utilisateur.employe?.poste ?? null,
    modulesAffectes: utilisateur.affectationsModule.map((affectation) => ({
      codeModule: affectation.moduleMetier.codeModule,
      nomModule: affectation.moduleMetier.nom,
      roleModule: affectation.roleModule?.nom ?? null,
      codeRoleModule: affectation.roleModule?.code ?? null,
      actif: affectation.actif,
    })),
    rolesGlobaux: utilisateur.affectationsRoleGlobal.map((affectation) => ({
      code: affectation.roleGlobal.code,
      nom: affectation.roleGlobal.nom,
      actif: affectation.actif,
    })),
    ...formaterBcrypt(utilisateur.motDePasseHash),
  }));

  console.log(JSON.stringify({ total: resultat.length, items: resultat }, null, 2));
}

main()
  .catch((error) => {
    console.error('Diagnostic comptes modules impossible:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
