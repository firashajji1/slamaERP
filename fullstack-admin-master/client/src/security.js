export const aPermission = (profil, permission) =>
  (profil?.permissions ?? []).includes(permission);

export const aModuleRole = (profil, codeModule) =>
  (profil?.rolesModules ?? []).some((item) => item?.module === codeModule && item?.role);

export const estSuperAdmin = (profil) =>
  (profil?.roleGlobalCodes ?? []).includes("SUPER_ADMIN") ||
  (profil?.rolesGlobaux ?? []).includes("super_admin");

export const estAdminIt = (profil) =>
  (profil?.roleGlobalCodes ?? []).includes("ADMIN_IT") ||
  (profil?.rolesGlobaux ?? []).includes("admin_it");

export const changementMotDePasseObligatoire = (profil) =>
  Boolean(profil?.changementMotDePasseObligatoire);

export const peutVoirMonProfil = (profil) => Boolean(profil);
export const peutVoirActionCenter = (profil) => Boolean(profil);
export const peutVoirMesTaches = (profil) => Boolean(profil);
export const peutVoirParametres = (profil) =>
  estSuperAdmin(profil) || aPermission(profil, "parametres.lecture");

export const peutVoirDashboard = (profil) =>
  estSuperAdmin(profil) || estAdminIt(profil);

export const peutAccederAdminIt = (profil) =>
  estSuperAdmin(profil) ||
  estAdminIt(profil) ||
  [
    "utilisateurs.creation",
    "employes.creation",
    "autorisations.modification",
  ].every((permission) => aPermission(profil, permission));

export const peutVoirAdministration = (profil) => peutAccederAdminIt(profil);

export const peutVoirJournalAudit = (profil) =>
  estSuperAdmin(profil) || aPermission(profil, "journal_audit.lecture");

export const peutVoirRh = (profil) =>
  estSuperAdmin(profil) || aModuleRole(profil, "RH");

export const peutAccederRh = (profil) => peutVoirRh(profil);

export const peutVoirUtilisateurs = (profil) =>
  peutAccederAdminIt(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "utilisateurs.lecture"));

export const peutVoirEmployes = (profil) =>
  peutAccederAdminIt(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "employes.lecture"));

export const peutVoirRhEmployes = (profil) =>
  peutVoirRh(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "employes.lecture"));

export const peutVoirRhDepartements = (profil) =>
  peutVoirRh(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "employes.lecture"));

export const peutGererRhDepartements = (profil) =>
  peutVoirRh(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "employes.modification"));

export const peutGererRhEmployes = (profil) =>
  peutVoirRh(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "employes.creation"));

export const peutVoirRhAbsences = (profil) =>
  peutVoirRh(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "absences.lecture"));

export const peutGererRhAbsences = (profil) =>
  peutVoirRh(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "absences.creation"));

export const peutVoirModulesMetiers = (profil) =>
  peutAccederAdminIt(profil) &&
  (estSuperAdmin(profil) || aPermission(profil, "modules_metiers.lecture"));

export const peutVoirArticles = (profil) =>
  estSuperAdmin(profil) ||
  aPermission(profil, "articles.lecture") ||
  aModuleRole(profil, "ARTICLES");

export const peutVoirStock = (profil) =>
  estSuperAdmin(profil) ||
  aPermission(profil, "stock.lecture") ||
  aModuleRole(profil, "STOCK");

export const peutModifierStock = (profil) =>
  estSuperAdmin(profil) ||
  aPermission(profil, "stock.modification") ||
  aPermission(profil, "stock.creation");

export const peutGererMouvementsStock = (profil) =>
  estSuperAdmin(profil) || aPermission(profil, "stock.mouvement");

export const peutTransformerStock = (profil) =>
  estSuperAdmin(profil) || aPermission(profil, "stock.transformation");

export const peutVoirAchats = (profil) =>
  estSuperAdmin(profil) ||
  aPermission(profil, "achats.lecture") ||
  aPermission(profil, "achats.reception") ||
  aModuleRole(profil, "ACHATS");

export const peutVoirVentes = (profil) =>
  estSuperAdmin(profil) ||
  aPermission(profil, "ventes.lecture") ||
  aPermission(profil, "ventes.creation") ||
  aPermission(profil, "ventes.facturation") ||
  aPermission(profil, "ventes.livraison") ||
  aModuleRole(profil, "VENTES");

export const peutVoirComptabilite = (profil) =>
  estSuperAdmin(profil) || aModuleRole(profil, "COMPTABILITE");

export const peutVoirTravail = (profil) =>
  estSuperAdmin(profil) || aModuleRole(profil, "TRAVAIL");

export const typeDashboard = (profil) => {
  if (estSuperAdmin(profil)) {
    return "super_admin";
  }

  if (estAdminIt(profil) || peutAccederAdminIt(profil)) {
    return "admin_it";
  }

  if (peutVoirRh(profil)) {
    return "rh";
  }

  return "standard";
};

const premiereRouteMetier = (profil) => {
  const routes = [
    { autorise: peutVoirRh(profil), path: "/rh" },
    { autorise: peutVoirStock(profil), path: "/stock" },
    { autorise: peutVoirAchats(profil), path: "/achats" },
    { autorise: peutVoirArticles(profil), path: "/articles" },
    { autorise: peutVoirVentes(profil), path: "/ventes" },
    { autorise: peutVoirComptabilite(profil), path: "/comptabilite" },
    { autorise: peutVoirTravail(profil), path: "/travail" },
  ];

  return routes.find((item) => item.autorise)?.path;
};

export const routeParDefaut = (profil) => {
  if (changementMotDePasseObligatoire(profil)) {
    return "/changer-mot-de-passe";
  }

  if (peutVoirDashboard(profil)) {
    return "/dashboard";
  }

  return premiereRouteMetier(profil) || (peutVoirMonProfil(profil) ? "/profil" : "/dashboard");
};

export const routeRepli = (profil) => routeParDefaut(profil);
