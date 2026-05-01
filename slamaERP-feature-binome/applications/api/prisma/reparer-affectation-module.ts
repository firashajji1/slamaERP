import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function lireArgument(nom: string) {
  const index = process.argv.indexOf(`--${nom}`);
  if (index === -1) {
    return '';
  }

  return process.argv[index + 1] ?? '';
}

async function main() {
  const login = lireArgument('login').trim();
  const moduleCode = lireArgument('module').trim().toUpperCase();
  const roleCode = lireArgument('role').trim().toUpperCase();

  if (!login || !moduleCode || !roleCode) {
    throw new Error(
      'Usage: npx ts-node prisma/reparer-affectation-module.ts --login EMAIL_OU_IDENTIFIANT --module CODE_MODULE --role CODE_ROLE',
    );
  }

  const emailNormalise = login.toLowerCase();
  const utilisateur = await prisma.utilisateur.findFirst({
    where: {
      supprimeLe: null,
      OR: [{ email: emailNormalise }, { nomUtilisateur: login }],
    },
    select: {
      id: true,
      email: true,
      nomUtilisateur: true,
    },
  });

  if (!utilisateur) {
    throw new Error(`Utilisateur introuvable pour login=${login}`);
  }

  const moduleMetier = await prisma.moduleMetier.findFirst({
    where: {
      supprimeLe: null,
      codeModule: moduleCode,
    },
    select: {
      id: true,
      codeModule: true,
      nom: true,
    },
  });

  if (!moduleMetier) {
    throw new Error(`Module introuvable pour code=${moduleCode}`);
  }

  const roleModule = await prisma.roleModule.findFirst({
    where: {
      moduleMetierId: moduleMetier.id,
      code: roleCode,
    },
    select: {
      id: true,
      code: true,
      nom: true,
    },
  });

  if (!roleModule) {
    throw new Error(`Role module introuvable pour code=${roleCode} dans module=${moduleCode}`);
  }

  const existante = await prisma.affectationModule.findUnique({
    where: {
      utilisateurId_moduleMetierId: {
        utilisateurId: utilisateur.id,
        moduleMetierId: moduleMetier.id,
      },
    },
    include: {
      moduleMetier: true,
      roleModule: true,
    },
  });

  const affectation = existante
    ? await prisma.affectationModule.update({
        where: { id: existante.id },
        data: {
          roleModuleId: roleModule.id,
          actif: true,
        },
        include: {
          moduleMetier: true,
          roleModule: true,
        },
      })
    : await prisma.affectationModule.create({
        data: {
          utilisateurId: utilisateur.id,
          moduleMetierId: moduleMetier.id,
          roleModuleId: roleModule.id,
          actif: true,
        },
        include: {
          moduleMetier: true,
          roleModule: true,
        },
      });

  console.log(
    JSON.stringify(
      {
        utilisateur: {
          email: utilisateur.email,
          nomUtilisateur: utilisateur.nomUtilisateur,
        },
        module: {
          codeModule: affectation.moduleMetier.codeModule,
          nom: affectation.moduleMetier.nom,
        },
        role: {
          code: affectation.roleModule?.code ?? null,
          nom: affectation.roleModule?.nom ?? null,
        },
        actif: affectation.actif,
        action: existante ? 'reactivation-ou-mise-a-jour' : 'creation',
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error('Reparation affectation impossible:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
