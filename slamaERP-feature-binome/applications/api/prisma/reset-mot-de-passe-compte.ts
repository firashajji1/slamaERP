import * as bcrypt from 'bcryptjs';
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
  const password = lireArgument('password');

  if (!login || !password) {
    throw new Error(
      'Usage: npx ts-node prisma/reset-mot-de-passe-compte.ts --login EMAIL_OU_IDENTIFIANT --password NouveauMotDePasse',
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

  const motDePasseHash = await bcrypt.hash(password, 10);

  const resultat = await prisma.utilisateur.update({
    where: { id: utilisateur.id },
    data: {
      motDePasseHash,
      changementMotDePasseObligatoire: true,
      actif: true,
      verrouille: false,
    },
    select: {
      email: true,
      nomUtilisateur: true,
      actif: true,
      verrouille: true,
      changementMotDePasseObligatoire: true,
    },
  });

  console.log(
    JSON.stringify(
      {
        ...resultat,
        motDePasseHashPresent: 'oui',
        longueurHash: motDePasseHash.length,
        prefixeBcrypt: motDePasseHash.startsWith('$2a$') || motDePasseHash.startsWith('$2b$') ? 'oui' : 'non',
        message: 'Mot de passe reinitialise avec succes.',
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error('Reset mot de passe impossible:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
