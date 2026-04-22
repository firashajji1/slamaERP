import { PrismaClient, StatutModule, EtatModeleIa, EtatNotification } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const motDePasse = await bcrypt.hash('SlamaERP@2026', 10);

  const entreprise = await prisma.entreprise.upsert({
    where: { code: 'SLAMA' },
    update: {},
    create: {
      code: 'SLAMA',
      nom: 'Slama ERP Groupe',
      email: 'contact@slamaerp.local',
      telephone: '+21670000000',
    },
  });

  const departements = await Promise.all(
    [
      { code: 'DEP-RH', nom: 'Ressources Humaines' },
      { code: 'DEP-FIN', nom: 'Finance' },
      { code: 'DEP-OPS', nom: 'Exploitation' },
    ].map((departement) =>
      prisma.departement.upsert({
        where: { code: departement.code },
        update: {},
        create: {
          ...departement,
          entrepriseId: entreprise.id,
        },
      }),
    ),
  );

  const modules = await Promise.all(
    [
      { codeModule: 'UTILISATEURS', nom: 'Utilisateurs', description: 'Gestion des comptes' },
      { codeModule: 'RH', nom: 'Ressources Humaines', description: 'Gestion des employés' },
      { codeModule: 'IA', nom: 'Intelligence Artificielle', description: 'Services IA' },
    ].map((moduleMetier) =>
      prisma.moduleMetier.upsert({
        where: { codeModule: moduleMetier.codeModule },
        update: {},
        create: {
          ...moduleMetier,
          entrepriseId: entreprise.id,
          statut: StatutModule.ACTIF,
        },
      }),
    ),
  );

  const permissionsSeed = [
    'utilisateurs.lecture',
    'utilisateurs.creation',
    'utilisateurs.modification',
    'utilisateurs.suppression',
    'employes.lecture',
    'employes.creation',
    'employes.modification',
    'modules_metiers.lecture',
    'modules_metiers.creation',
    'autorisations.lecture',
    'autorisations.modification',
    'journal_audit.lecture',
    'notifications.lecture',
    'notifications.creation',
    'ia.lecture',
    'ia.creation',
    'ia.validation',
  ];

  const permissions = await Promise.all(
    permissionsSeed.map((item) => {
      const [moduleCible, action] = item.split('.');
      return prisma.permission.upsert({
        where: { code: item.toUpperCase().replace('.', '_') },
        update: {},
        create: {
          code: item.toUpperCase().replace('.', '_'),
          moduleCible,
          action,
          description: `${action} sur ${moduleCible}`,
        },
      });
    }),
  );

  const roleSuperAdmin = await prisma.roleGlobal.upsert({
    where: { code: 'SUPER_ADMIN' },
    update: {},
    create: {
      code: 'SUPER_ADMIN',
      nom: 'super_admin',
      description: 'Accès complet à la plateforme',
    },
  });

  const roleAdminIt = await prisma.roleGlobal.upsert({
    where: { code: 'ADMIN_IT' },
    update: {},
    create: {
      code: 'ADMIN_IT',
      nom: 'admin_it',
      description: 'Administration technique et des accès',
    },
  });

  for (const permission of permissions) {
    await prisma.roleGlobalPermission.upsert({
      where: {
        roleGlobalId_permissionId: {
          roleGlobalId: roleSuperAdmin.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleGlobalId: roleSuperAdmin.id,
        permissionId: permission.id,
      },
    });
  }

  for (const permission of permissions.filter((item: any) =>
    ['utilisateurs', 'employes', 'modules_metiers', 'autorisations', 'journal_audit', 'notifications'].includes(
      item.moduleCible,
    ),
  )) {
    await prisma.roleGlobalPermission.upsert({
      where: {
        roleGlobalId_permissionId: {
          roleGlobalId: roleAdminIt.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleGlobalId: roleAdminIt.id,
        permissionId: permission.id,
      },
    });
  }

  const superAdmin = await prisma.utilisateur.upsert({
    where: { email: 'superadmin@slamaerp.local' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      codeUtilisateur: 'USR-SUPER-001',
      email: 'superadmin@slamaerp.local',
      nomUtilisateur: 'super_admin',
      prenom: 'Super',
      nom: 'Admin',
      motDePasseHash: motDePasse,
    },
  });

  const adminIt = await prisma.utilisateur.upsert({
    where: { email: 'adminit@slamaerp.local' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      codeUtilisateur: 'USR-IT-001',
      email: 'adminit@slamaerp.local',
      nomUtilisateur: 'admin_it',
      prenom: 'Admin',
      nom: 'IT',
      motDePasseHash: motDePasse,
    },
  });

  await prisma.employe.upsert({
    where: { matricule: 'EMP-0001' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      utilisateurId: superAdmin.id,
      departementId: departements[0].id,
      code: 'EMP-SUPER-001',
      matricule: 'EMP-0001',
      prenom: 'Super',
      nom: 'Admin',
      poste: 'Direction SI',
    },
  });

  await prisma.employe.upsert({
    where: { matricule: 'EMP-0002' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      utilisateurId: adminIt.id,
      departementId: departements[0].id,
      code: 'EMP-IT-001',
      matricule: 'EMP-0002',
      prenom: 'Admin',
      nom: 'IT',
      poste: 'Administrateur IT',
    },
  });

  await prisma.affectationRoleGlobal.upsert({
    where: {
      utilisateurId_roleGlobalId: {
        utilisateurId: superAdmin.id,
        roleGlobalId: roleSuperAdmin.id,
      },
    },
    update: {},
    create: {
      utilisateurId: superAdmin.id,
      roleGlobalId: roleSuperAdmin.id,
    },
  });

  await prisma.affectationRoleGlobal.upsert({
    where: {
      utilisateurId_roleGlobalId: {
        utilisateurId: adminIt.id,
        roleGlobalId: roleAdminIt.id,
      },
    },
    update: {},
    create: {
      utilisateurId: adminIt.id,
      roleGlobalId: roleAdminIt.id,
    },
  });

  const roleModuleRh = await prisma.roleModule.upsert({
    where: { code: 'RESPONSABLE_RH' },
    update: {},
    create: {
      moduleMetierId: modules[1].id,
      code: 'RESPONSABLE_RH',
      nom: 'responsable_module',
      description: 'Responsable du module RH',
    },
  });

  await prisma.affectationModule.upsert({
    where: {
      utilisateurId_moduleMetierId: {
        utilisateurId: adminIt.id,
        moduleMetierId: modules[1].id,
      },
    },
    update: {},
    create: {
      utilisateurId: adminIt.id,
      moduleMetierId: modules[1].id,
      roleModuleId: roleModuleRh.id,
    },
  });

  const modeleIa = await prisma.modeleIa.upsert({
    where: { code: 'MODELE-EXEMPLE' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      code: 'MODELE-EXEMPLE',
      nom: 'Modèle Exemple',
      version: '1.0.0',
      type: 'classification',
      etat: EtatModeleIa.ACTIF,
    },
  });

  await prisma.notification.create({
    data: {
      entrepriseId: entreprise.id,
      utilisateurId: adminIt.id,
      titre: 'Bienvenue',
      message: 'Votre accès administrateur est prêt.',
      etat: EtatNotification.NON_LU,
    },
  });

  await prisma.predictionIa.create({
    data: {
      entrepriseId: entreprise.id,
      moduleMetierId: modules[2].id,
      utilisateurId: adminIt.id,
      modeleIaId: modeleIa.id,
      entree: { exemple: true },
      sortie: { prediction: 'surveillance_requise' },
      scoreConfiance: 0.87,
    },
  });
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
