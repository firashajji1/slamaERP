import {
  PrismaClient,
  EtatModeleIa,
  ModuleNotification,
  NiveauNotification,
  StatutAbsence,
  StatutEmploye,
  StatutModule,
  TypeAbsence,
  UniteStock,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const matieresPremieresInitiales = [
  { code: 'MP_ARGILE_ROUGE', nom: 'argile rouge', unite: UniteStock.KG },
  { code: 'MP_CHAMOTTE_FINE', nom: 'chamotte fine', unite: UniteStock.KG },
  { code: 'MP_SILICE', nom: 'silice', unite: UniteStock.KG },
  { code: 'MP_FELDSPATH', nom: 'feldspath', unite: UniteStock.KG },
  { code: 'MP_OXYDE_FER_ROUGE', nom: 'oxyde de fer rouge', unite: UniteStock.G },
  { code: 'MP_ENGOBE_ROUGE', nom: 'engobe rouge', unite: UniteStock.L },
  { code: 'MP_EMAIL_GRIS', nom: 'email gris', unite: UniteStock.KG },
  { code: 'MP_PIGMENT_GRIS', nom: 'pigment gris', unite: UniteStock.G },
  { code: 'MP_OXYDE_MANGANESE', nom: 'oxyde de manganese', unite: UniteStock.G },
  { code: 'MP_GLACURE_TRANSPARENTE', nom: 'email transparent / glacure', unite: UniteStock.L },
  { code: 'MP_FRITTE_CERAMIQUE', nom: 'fritte ceramique', unite: UniteStock.KG },
  { code: 'MP_FONDANT_CERAMIQUE', nom: 'fondant ceramique', unite: UniteStock.KG },
] as const;

async function upsertNotificationCiblee(
  data: {
    entrepriseId: string;
    titre: string;
    message: string;
    module?: ModuleNotification;
    niveau?: NiveauNotification;
    type?: string;
    lienCible?: string | null;
    utilisateurId?: string | null;
    roleGlobalCode?: string | null;
    moduleMetierCode?: string | null;
    pourTous?: boolean;
  },
) {
  const existante = await prisma.notification.findFirst({
    where: {
      entrepriseId: data.entrepriseId,
      titre: data.titre,
      message: data.message,
      module: data.module ?? ModuleNotification.SYSTEME,
      type: data.type ?? 'GENERALE',
      lienCible: data.lienCible ?? null,
      utilisateurId: data.utilisateurId ?? null,
      roleGlobalCode: data.roleGlobalCode ?? null,
      moduleMetierCode: data.moduleMetierCode ?? null,
      pourTous: data.pourTous ?? false,
    },
  });

  if (existante) {
    return existante;
  }

  return prisma.notification.create({
    data: {
      entrepriseId: data.entrepriseId,
      titre: data.titre,
      message: data.message,
      module: data.module ?? ModuleNotification.SYSTEME,
      niveau: data.niveau ?? NiveauNotification.INFO,
      type: data.type ?? 'GENERALE',
      lienCible: data.lienCible ?? null,
      utilisateurId: data.utilisateurId ?? null,
      roleGlobalCode: data.roleGlobalCode ?? null,
      moduleMetierCode: data.moduleMetierCode ?? null,
      pourTous: data.pourTous ?? false,
    },
  });
}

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
      { code: 'DEP-ADM', nom: 'Administration' },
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
      { codeModule: 'RH', nom: 'Ressources Humaines', description: 'Gestion RH interne' },
      { codeModule: 'IA', nom: 'Intelligence Artificielle', description: 'Services IA' },
      { codeModule: 'STOCK', nom: 'Stock', description: 'Catalogue, inventaire, mouvements et transformations' },
      { codeModule: 'ARTICLES', nom: 'Articles', description: 'Catalogue commercial et fiches de reference' },
      { codeModule: 'ACHATS', nom: 'Achats', description: 'Gestion des fournisseurs et approvisionnement' },
      { codeModule: 'VENTES', nom: 'Ventes', description: 'Flux commerciaux, clients et facturation' },
      { codeModule: 'COMPTABILITE', nom: 'Comptabilite', description: 'Finances, tresorerie et rapprochements' },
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
    'absences.lecture',
    'absences.creation',
    'absences.modification',
    'modules_metiers.lecture',
    'modules_metiers.creation',
    'autorisations.lecture',
    'autorisations.modification',
    'journal_audit.lecture',
    'notifications.lecture',
    'notifications.creation',
    'parametres.lecture',
    'parametres.modification',
    'ia.lecture',
    'ia.creation',
    'ia.validation',
    'stock.lecture',
    'stock.creation',
    'stock.modification',
    'stock.mouvement',
    'stock.transformation',
    'articles.lecture',
    'articles.creation',
    'articles.modification',
    'articles.suppression',
    'achats.lecture',
    'achats.creation',
    'achats.modification',
    'achats.validation',
    'achats.reception',
    'achats.suppression',
    'ventes.lecture',
    'ventes.creation',
    'ventes.modification',
    'ventes.suppression',
    'ventes.validation',
    'ventes.livraison',
    'ventes.facturation',
    'ventes.encaissement',
    'comptabilite.lecture',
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
      description: 'Acces complet a la plateforme',
    },
  });

  const roleAdminIt = await prisma.roleGlobal.upsert({
    where: { code: 'ADMIN_IT' },
    update: {},
    create: {
      code: 'ADMIN_IT',
      nom: 'admin_it',
      description: 'Administration technique et des acces',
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
    ['utilisateurs', 'employes', 'modules_metiers', 'autorisations', 'journal_audit', 'notifications', 'parametres'].includes(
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

  const responsableRh = await prisma.utilisateur.upsert({
    where: { email: 'rh@slamaerp.local' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      codeUtilisateur: 'USR-RH-001',
      email: 'rh@slamaerp.local',
      nomUtilisateur: 'responsable_rh',
      prenom: 'Responsable',
      nom: 'RH',
      motDePasseHash: motDePasse,
      changementMotDePasseObligatoire: true,
    },
  });

  const responsableStock = await prisma.utilisateur.upsert({
    where: { email: 'stock@slamaerp.local' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      codeUtilisateur: 'USR-STOCK-001',
      email: 'stock@slamaerp.local',
      nomUtilisateur: 'responsable_stock',
      prenom: 'Responsable',
      nom: 'Stock',
      motDePasseHash: motDePasse,
    },
  });

  const responsableAchats = await prisma.utilisateur.upsert({
    where: { email: 'achats@slamaerp.local' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      codeUtilisateur: 'USR-ACHATS-001',
      email: 'achats@slamaerp.local',
      nomUtilisateur: 'responsable_achats',
      prenom: 'Responsable',
      nom: 'Achats',
      motDePasseHash: motDePasse,
    },
  });

  const responsableVentes = await prisma.utilisateur.upsert({
    where: { email: 'ventes@slamaerp.local' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      codeUtilisateur: 'USR-VENTES-001',
      email: 'ventes@slamaerp.local',
      nomUtilisateur: 'responsable_ventes',
      prenom: 'Responsable',
      nom: 'Ventes',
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
      statutEmploye: StatutEmploye.ACTIF,
      dateEmbauche: new Date('2024-01-15'),
    },
  });

  await prisma.employe.upsert({
    where: { matricule: 'EMP-0002' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      utilisateurId: adminIt.id,
      departementId: departements[3].id,
      code: 'EMP-IT-001',
      matricule: 'EMP-0002',
      prenom: 'Admin',
      nom: 'IT',
      poste: 'Administrateur IT',
      statutEmploye: StatutEmploye.ACTIF,
      dateEmbauche: new Date('2024-02-01'),
    },
  });

  const employeRh = await prisma.employe.upsert({
    where: { matricule: 'EMP-0003' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      utilisateurId: responsableRh.id,
      departementId: departements[0].id,
      code: 'EMP-RH-001',
      matricule: 'EMP-0003',
      prenom: 'Responsable',
      nom: 'RH',
      poste: 'Responsable RH',
      emailProfessionnel: 'rh@slamaerp.local',
      telephone: '+21670000003',
      statutEmploye: StatutEmploye.ACTIF,
      dateEmbauche: new Date('2024-03-10'),
    },
  });

  await prisma.employe.upsert({
    where: { matricule: 'EMP-0004' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      utilisateurId: responsableStock.id,
      departementId: departements[2].id,
      code: 'EMP-STOCK-001',
      matricule: 'EMP-0004',
      prenom: 'Responsable',
      nom: 'Stock',
      poste: 'Responsable Stock',
      emailProfessionnel: 'stock@slamaerp.local',
      telephone: '+21670000004',
      statutEmploye: StatutEmploye.ACTIF,
      dateEmbauche: new Date('2024-04-01'),
    },
  });

  await prisma.employe.upsert({
    where: { matricule: 'EMP-0005' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      utilisateurId: responsableAchats.id,
      departementId: departements[1].id,
      code: 'EMP-ACHATS-001',
      matricule: 'EMP-0005',
      prenom: 'Responsable',
      nom: 'Achats',
      poste: 'Responsable Achats',
      emailProfessionnel: 'achats@slamaerp.local',
      telephone: '+21670000005',
      statutEmploye: StatutEmploye.ACTIF,
      dateEmbauche: new Date('2024-04-08'),
    },
  });

  await prisma.employe.upsert({
    where: { matricule: 'EMP-0006' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      utilisateurId: responsableVentes.id,
      departementId: departements[1].id,
      code: 'EMP-VENTES-001',
      matricule: 'EMP-0006',
      prenom: 'Responsable',
      nom: 'Ventes',
      poste: 'Responsable Ventes',
      emailProfessionnel: 'ventes@slamaerp.local',
      telephone: '+21670000006',
      statutEmploye: StatutEmploye.ACTIF,
      dateEmbauche: new Date('2024-04-15'),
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

  const roleModuleStock = await prisma.roleModule.upsert({
    where: { code: 'RESPONSABLE_STOCK' },
    update: {},
    create: {
      moduleMetierId: modules[3].id,
      code: 'RESPONSABLE_STOCK',
      nom: 'responsable_stock',
      description: 'Responsable du module stock',
    },
  });

  const roleModuleArticles = await prisma.roleModule.upsert({
    where: { code: 'RESPONSABLE_ARTICLES' },
    update: {},
    create: {
      moduleMetierId: modules[4].id,
      code: 'RESPONSABLE_ARTICLES',
      nom: 'responsable_articles',
      description: 'Responsable du module articles',
    },
  });

  const roleModuleAchats = await prisma.roleModule.upsert({
    where: { code: 'RESPONSABLE_ACHATS' },
    update: {},
    create: {
      moduleMetierId: modules[5].id,
      code: 'RESPONSABLE_ACHATS',
      nom: 'responsable_achats',
      description: 'Responsable du module achats',
    },
  });

  const roleModuleVentes = await prisma.roleModule.upsert({
    where: { code: 'RESPONSABLE_VENTES' },
    update: {},
    create: {
      moduleMetierId: modules[6].id,
      code: 'RESPONSABLE_VENTES',
      nom: 'responsable_ventes',
      description: 'Responsable du module ventes',
    },
  });

  const roleModuleComptabilite = await prisma.roleModule.upsert({
    where: { code: 'RESPONSABLE_COMPTABILITE' },
    update: {},
    create: {
      moduleMetierId: modules[7].id,
      code: 'RESPONSABLE_COMPTABILITE',
      nom: 'responsable_comptabilite',
      description: 'Responsable du module comptabilite',
    },
  });

  const permissionsRh = permissions.filter((item: any) => ['employes', 'absences', 'notifications'].includes(item.moduleCible));
  for (const permission of permissionsRh) {
    await prisma.roleModulePermission.upsert({
      where: {
        roleModuleId_permissionId: {
          roleModuleId: roleModuleRh.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleModuleId: roleModuleRh.id,
        permissionId: permission.id,
      },
    });
  }

  const permissionsStock = permissions.filter(
    (item: any) => item.moduleCible === 'stock' || ['ARTICLES_LECTURE', 'NOTIFICATIONS_LECTURE'].includes(item.code),
  );
  for (const permission of permissionsStock) {
    await prisma.roleModulePermission.upsert({
      where: {
        roleModuleId_permissionId: {
          roleModuleId: roleModuleStock.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleModuleId: roleModuleStock.id,
        permissionId: permission.id,
      },
    });
  }

  const permissionsArticles = permissions.filter(
    (item: any) => item.moduleCible === 'articles' || item.code === 'NOTIFICATIONS_LECTURE',
  );
  for (const permission of permissionsArticles) {
    await prisma.roleModulePermission.upsert({
      where: {
        roleModuleId_permissionId: {
          roleModuleId: roleModuleArticles.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleModuleId: roleModuleArticles.id,
        permissionId: permission.id,
      },
    });
  }

  const permissionsAchats = permissions.filter(
    (item: any) => item.moduleCible === 'achats' || ['ARTICLES_LECTURE', 'NOTIFICATIONS_LECTURE'].includes(item.code),
  );
  for (const permission of permissionsAchats) {
    await prisma.roleModulePermission.upsert({
      where: {
        roleModuleId_permissionId: {
          roleModuleId: roleModuleAchats.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleModuleId: roleModuleAchats.id,
        permissionId: permission.id,
      },
    });
  }

  const permissionsVentes = permissions.filter(
    (item: any) => item.moduleCible === 'ventes' || ['ARTICLES_LECTURE', 'NOTIFICATIONS_LECTURE'].includes(item.code),
  );
  for (const permission of permissionsVentes) {
    await prisma.roleModulePermission.upsert({
      where: {
        roleModuleId_permissionId: {
          roleModuleId: roleModuleVentes.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleModuleId: roleModuleVentes.id,
        permissionId: permission.id,
      },
    });
  }

  const permissionsComptabilite = permissions.filter((item: any) => item.moduleCible === 'comptabilite');
  for (const permission of permissionsComptabilite) {
    await prisma.roleModulePermission.upsert({
      where: {
        roleModuleId_permissionId: {
          roleModuleId: roleModuleComptabilite.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: {
        roleModuleId: roleModuleComptabilite.id,
        permissionId: permission.id,
      },
    });
  }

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

  await prisma.affectationModule.upsert({
    where: {
      utilisateurId_moduleMetierId: {
        utilisateurId: responsableStock.id,
        moduleMetierId: modules[3].id,
      },
    },
    update: { roleModuleId: roleModuleStock.id, actif: true },
    create: {
      utilisateurId: responsableStock.id,
      moduleMetierId: modules[3].id,
      roleModuleId: roleModuleStock.id,
      actif: true,
    },
  });

  await prisma.affectationModule.upsert({
    where: {
      utilisateurId_moduleMetierId: {
        utilisateurId: responsableAchats.id,
        moduleMetierId: modules[5].id,
      },
    },
    update: { roleModuleId: roleModuleAchats.id, actif: true },
    create: {
      utilisateurId: responsableAchats.id,
      moduleMetierId: modules[5].id,
      roleModuleId: roleModuleAchats.id,
      actif: true,
    },
  });

  await prisma.affectationModule.upsert({
    where: {
      utilisateurId_moduleMetierId: {
        utilisateurId: responsableVentes.id,
        moduleMetierId: modules[6].id,
      },
    },
    update: { roleModuleId: roleModuleVentes.id, actif: true },
    create: {
      utilisateurId: responsableVentes.id,
      moduleMetierId: modules[6].id,
      roleModuleId: roleModuleVentes.id,
      actif: true,
    },
  });

  await prisma.affectationModule.upsert({
    where: {
      utilisateurId_moduleMetierId: {
        utilisateurId: responsableRh.id,
        moduleMetierId: modules[1].id,
      },
    },
    update: { roleModuleId: roleModuleRh.id, actif: true },
    create: {
      utilisateurId: responsableRh.id,
      moduleMetierId: modules[1].id,
      roleModuleId: roleModuleRh.id,
      actif: true,
    },
  });

  const modeleIa = await prisma.modeleIa.upsert({
    where: { code: 'MODELE-EXEMPLE' },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      code: 'MODELE-EXEMPLE',
      nom: 'Modele Exemple',
      version: '1.0.0',
      type: 'classification',
      etat: EtatModeleIa.ACTIF,
    },
  });

  await upsertNotificationCiblee({
    entrepriseId: entreprise.id,
    pourTous: true,
    titre: 'Bienvenue sur SlamaERP',
    message: 'Votre espace ERP est pret.',
    module: ModuleNotification.SYSTEME,
    niveau: NiveauNotification.INFO,
    type: 'BIENVENUE_GLOBALE',
    lienCible: '/dashboard',
  });

  await upsertNotificationCiblee({
    entrepriseId: entreprise.id,
    moduleMetierCode: 'STOCK',
    titre: 'Stock sous seuil',
    message: 'MP_SILICE est sous le seuil minimum.',
    module: ModuleNotification.STOCK,
    niveau: NiveauNotification.WARNING,
    type: 'STOCK_SOUS_SEUIL',
    lienCible: '/stock/matieres',
  });

  await upsertNotificationCiblee({
    entrepriseId: entreprise.id,
    moduleMetierCode: 'ACHATS',
    titre: 'Commande achat a receptionner',
    message: 'BCA-2026-000001 attend une reception.',
    module: ModuleNotification.ACHATS,
    niveau: NiveauNotification.INFO,
    type: 'COMMANDE_A_RECEPTIONNER',
    lienCible: '/achats/receptions',
  });

  await upsertNotificationCiblee({
    entrepriseId: entreprise.id,
    moduleMetierCode: 'RH',
    titre: 'Absence a valider',
    message: 'Une demande d absence est en attente.',
    module: ModuleNotification.RH,
    niveau: NiveauNotification.INFO,
    type: 'ABSENCE_A_VALIDER',
    lienCible: '/rh/absences',
  });

  await upsertNotificationCiblee({
    entrepriseId: entreprise.id,
    moduleMetierCode: 'VENTES',
    titre: 'Livraison a preparer',
    message: 'BCV-2026-000001 attend une preparation de livraison.',
    module: ModuleNotification.VENTES,
    niveau: NiveauNotification.WARNING,
    type: 'LIVRAISON_A_PREPARER',
    lienCible: '/ventes/livraisons',
  });

  await upsertNotificationCiblee({
    entrepriseId: entreprise.id,
    roleGlobalCode: 'ADMIN_IT',
    titre: 'Nouveau compte module cree',
    message: 'Un compte responsable a ete cree.',
    module: ModuleNotification.ADMIN_IT,
    niveau: NiveauNotification.SUCCESS,
    type: 'COMPTE_MODULE_CREE',
    lienCible: '/admin-it',
  });

  await prisma.parametreEntreprise.upsert({
    where: { entrepriseId: entreprise.id },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      nomCommercial: 'SlamaERP',
      logoUrl: null,
      adresse: 'Site principal',
      telephone: entreprise.telephone,
      email: entreprise.email,
      devise: 'TND',
    },
  });

  const reglesNumerotation = [
    { codeDocument: 'BCA', prefixe: 'BCA' },
    { codeDocument: 'BRA', prefixe: 'BRA' },
    { codeDocument: 'FA', prefixe: 'FA' },
    { codeDocument: 'DV', prefixe: 'DV' },
    { codeDocument: 'BCV', prefixe: 'BCV' },
    { codeDocument: 'BLV', prefixe: 'BLV' },
    { codeDocument: 'FV', prefixe: 'FV' },
    { codeDocument: 'AVV', prefixe: 'AVV' },
  ];

  for (const regle of reglesNumerotation) {
    await prisma.regleNumerotation.upsert({
      where: {
        entrepriseId_codeDocument: {
          entrepriseId: entreprise.id,
          codeDocument: regle.codeDocument,
        },
      },
      update: {},
      create: {
        entrepriseId: entreprise.id,
        codeDocument: regle.codeDocument,
        prefixe: regle.prefixe,
        inclureAnnee: true,
        separateur: '-',
        longueurSequence: 6,
      },
    });
  }

  await prisma.modePaiement.upsert({
    where: { entrepriseId_code: { entrepriseId: entreprise.id, code: 'VIREMENT' } },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      code: 'VIREMENT',
      libelle: 'Virement bancaire',
    },
  });

  await prisma.banque.upsert({
    where: { entrepriseId_code: { entrepriseId: entreprise.id, code: 'BNA' } },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      code: 'BNA',
      nom: 'Banque Nationale',
    },
  });

  await prisma.conditionPaiement.upsert({
    where: { entrepriseId_code: { entrepriseId: entreprise.id, code: 'COMPTANT' } },
    update: {},
    create: {
      entrepriseId: entreprise.id,
      code: 'COMPTANT',
      libelle: 'Paiement comptant',
      delaiJours: 0,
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

  await prisma.absence.upsert({
    where: { id: '11111111-1111-1111-1111-111111111111' },
    update: {},
    create: {
      id: '11111111-1111-1111-1111-111111111111',
      entrepriseId: entreprise.id,
      employeId: employeRh.id,
      typeAbsence: TypeAbsence.CONGE_MALADIE,
      statut: StatutAbsence.VALIDEE,
      estCongeMaladie: true,
      dateDebut: new Date('2026-04-10'),
      dateFin: new Date('2026-04-12'),
      motif: 'Arret medical',
      commentaire: 'Conge maladie initialise pour tests RH',
    },
  });

  await Promise.all(
    matieresPremieresInitiales.map((matierePremiere) =>
      prisma.matierePremiere.upsert({
        where: { code: matierePremiere.code },
        update: {
          nom: matierePremiere.nom,
          unite: matierePremiere.unite,
          actif: true,
        },
        create: {
          code: matierePremiere.code,
          nom: matierePremiere.nom,
          unite: matierePremiere.unite,
          actif: true,
        },
      }),
    ),
  );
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
