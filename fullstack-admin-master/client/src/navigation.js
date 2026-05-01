import {
  AccountBalanceWalletOutlined,
  ArticleOutlined,
  AssignmentTurnedInOutlined,
  BadgeOutlined,
  CalendarMonthOutlined,
  CorporateFareOutlined,
  DashboardOutlined,
  DescriptionOutlined,
  FlashOnOutlined,
  GroupOutlined,
  HandshakeOutlined,
  Inventory2Outlined,
  LocalShippingOutlined,
  ManageAccountsOutlined,
  PaymentsOutlined,
  PeopleAltOutlined,
  ReceiptLongOutlined,
  RequestQuoteOutlined,
  SellOutlined,
  SettingsOutlined,
  SettingsSuggestOutlined,
} from "@mui/icons-material";
import {
  estSuperAdmin,
  peutAccederAdminIt,
  peutVoirActionCenter,
  peutVoirAdministration,
  peutVoirArticles,
  peutVoirAchats,
  peutVoirDashboard,
  peutVoirEmployes,
  peutVoirJournalAudit,
  peutVoirMesTaches,
  peutVoirModulesMetiers,
  peutVoirMonProfil,
  peutVoirParametres,
  peutVoirRh,
  peutVoirRhAbsences,
  peutVoirRhDepartements,
  peutVoirRhEmployes,
  peutVoirStock,
  peutVoirUtilisateurs,
  peutVoirVentes,
} from "./security";

export const MODULE_STATUS = {
  DISPONIBLE: "DISPONIBLE",
  PARTIEL: "PARTIEL",
  EXPERIMENTAL: "EXPERIMENTAL",
  A_VENIR: "A_VENIR",
};

const MODULE_STATUS_META = {
  [MODULE_STATUS.DISPONIBLE]: {
    label: "Disponible",
    color: "success",
    description: "Module exploitable dans l'interface actuelle.",
  },
  [MODULE_STATUS.PARTIEL]: {
    label: "Partiel",
    color: "warning",
    description: "Module utilisable, mais couverture fonctionnelle incomplete.",
  },
  [MODULE_STATUS.EXPERIMENTAL]: {
    label: "Experimental",
    color: "info",
    description: "Module present pour cadrage ou validation progressive.",
  },
  [MODULE_STATUS.A_VENIR]: {
    label: "A venir",
    color: "default",
    description: "Module structure, mais non encore livre.",
  },
};

export const getModuleStatusMeta = (status) =>
  MODULE_STATUS_META[status] ?? MODULE_STATUS_META[MODULE_STATUS.PARTIEL];

const matchPath = (pathname, candidate) =>
  pathname === candidate || pathname.startsWith(`${candidate}/`);

export const isNavigationPathActive = (pathname, item) =>
  [item.path, ...(item.matchPaths ?? [])]
    .filter(Boolean)
    .some((candidate) => matchPath(pathname, candidate));

export const sidebarSections = [
  {
    title: "Pilotage",
    items: [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: DashboardOutlined,
        subtitle: "Vue executive et supervision transversale",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirDashboard,
      },
      {
        label: "Action Center",
        path: "/action-center",
        icon: FlashOnOutlined,
        subtitle: "Alertes, validations et priorites ERP",
        statutModule: MODULE_STATUS.EXPERIMENTAL,
        visible: peutVoirActionCenter,
      },
      {
        label: "Mes taches",
        path: "/mes-taches",
        icon: AssignmentTurnedInOutlined,
        subtitle: "Taches prioritaires calculees depuis vos droits",
        statutModule: MODULE_STATUS.EXPERIMENTAL,
        visible: peutVoirMesTaches,
      },
      {
        label: "Calendrier",
        path: "/calendrier",
        icon: CalendarMonthOutlined,
        subtitle: "Vue calendrier ERP en preparation",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: peutVoirDashboard,
      },
      {
        label: "Rapports",
        path: "/rapports",
        icon: DescriptionOutlined,
        subtitle: "Point d'entree des rapports ERP",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirDashboard,
      },
    ],
  },
  {
    title: "Modules",
    items: [
      {
        label: "RH",
        path: "/rh",
        icon: BadgeOutlined,
        subtitle: "Employes, absences et organisation RH",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirRh,
      },
      {
        label: "Stock",
        path: "/stock",
        icon: Inventory2Outlined,
        subtitle: "Physique, mouvements et transformations",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirStock,
      },
      {
        label: "Articles",
        path: "/articles",
        icon: ArticleOutlined,
        subtitle: "Referentiel commercial et familles",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirArticles,
      },
      {
        label: "Achats",
        path: "/achats",
        icon: HandshakeOutlined,
        subtitle: "Fournisseurs, commandes et receptions",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirAchats,
      },
      {
        label: "Ventes",
        path: "/ventes",
        icon: SellOutlined,
        subtitle: "Clients, devis, livraisons et factures",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
      {
        label: "Comptabilite",
        path: "/comptabilite",
        icon: AccountBalanceWalletOutlined,
        subtitle: "Finances, tresorerie et rapprochements",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: estSuperAdmin,
      },
    ],
  },
  {
    title: "Administration",
    items: [
      {
        label: "Administration",
        path: "/admin-it",
        icon: SettingsSuggestOutlined,
        subtitle: "Utilisateurs, affectations et audits",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirAdministration,
        matchPaths: [
          "/utilisateurs",
          "/employes",
          "/modules-metiers",
          "/journal-audit",
          "/admin-it/creation-compte-module",
          "/admin-it/creation-compte-rh",
        ],
      },
    ],
  },
  {
    title: "Compte",
    items: [
      {
        label: "Mon profil",
        path: "/profil",
        icon: ManageAccountsOutlined,
        subtitle: "Informations personnelles et securite",
        statutModule: MODULE_STATUS.DISPONIBLE,
        visible: peutVoirMonProfil,
      },
      {
        label: "Parametres ERP",
        path: "/parametres",
        icon: SettingsOutlined,
        subtitle: "Entreprise, numerotation et paiement",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirParametres,
      },
    ],
  },
];

export const moduleNavigations = [
  {
    key: "rh",
    label: "RH",
    title: "Ressources Humaines",
    description:
      "Pilotage RH recentre sur l'organisation, les employes et le suivi des absences.",
    statutModule: MODULE_STATUS.PARTIEL,
    rootPath: "/rh",
    visible: peutVoirRh,
    matchPaths: ["/rh"],
    items: [
      {
        label: "Dashboard RH",
        path: "/rh",
        icon: DashboardOutlined,
        subtitle: "Vue d'ensemble RH et indicateurs prioritaires",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirRh,
      },
      {
        label: "Employes",
        path: "/rh/employes",
        icon: AssignmentTurnedInOutlined,
        subtitle: "Referentiel collaborateurs et dossiers RH",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirRhEmployes,
      },
      {
        label: "Absences",
        path: "/rh/absences",
        icon: CalendarMonthOutlined,
        subtitle: "Demandes, statuts et historique complet",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirRhAbsences,
      },
      {
        label: "Conges maladie",
        path: "/rh/conges-maladie",
        icon: CalendarMonthOutlined,
        subtitle: "Filtre dedie aux absences medicales",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirRhAbsences,
      },
      {
        label: "Departements",
        path: "/rh/departements",
        icon: CorporateFareOutlined,
        subtitle: "Structure interne et rattachements",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirRhDepartements,
      },
      {
        label: "Mon profil RH",
        path: "/profil",
        icon: ManageAccountsOutlined,
        subtitle: "Acces self-service et informations personnelles",
        statutModule: MODULE_STATUS.DISPONIBLE,
        visible: peutVoirMonProfil,
      },
    ],
  },
  {
    key: "stock",
    label: "Stock",
    title: "Module Stock",
    description:
      "Source de verite physique pour les matieres, PSF, PF et mouvements de production.",
    statutModule: MODULE_STATUS.PARTIEL,
    rootPath: "/stock",
    visible: peutVoirStock,
    matchPaths: ["/stock"],
    items: [
      {
        label: "Dashboard Stock",
        path: "/stock",
        icon: DashboardOutlined,
        subtitle: "Resume global et alertes de stock",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirStock,
      },
      {
        label: "Matieres premieres",
        path: "/stock/matieres",
        icon: Inventory2Outlined,
        subtitle: "Suivi des bases matieres et seuils d'alerte",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirStock,
      },
      {
        label: "PSF",
        path: "/stock/psf",
        icon: Inventory2Outlined,
        subtitle: "Catalogue des produits semi-finis",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirStock,
      },
      {
        label: "PF",
        path: "/stock/pf",
        icon: Inventory2Outlined,
        subtitle: "Produits finis relies aux flux de production",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirStock,
      },
      {
        label: "Mouvements",
        path: "/stock/mouvements",
        icon: ReceiptLongOutlined,
        subtitle: "Entrees, sorties et historique detaille",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirStock,
      },
      {
        label: "Transformations",
        path: "/stock/transformations",
        icon: LocalShippingOutlined,
        subtitle: "Matieres vers PSF puis PSF vers PF",
        statutModule: MODULE_STATUS.EXPERIMENTAL,
        visible: peutVoirStock,
      },
      {
        label: "Recettes",
        path: "/stock/recettes",
        icon: DescriptionOutlined,
        subtitle: "Recettes a configurer et ratios de transformation",
        statutModule: MODULE_STATUS.EXPERIMENTAL,
        visible: peutVoirStock,
      },
    ],
  },
  {
    key: "articles",
    label: "Articles",
    title: "Module Articles",
    description:
      "Referentiel commercial mutualise pour les achats, ventes, stock et comptabilite.",
    statutModule: MODULE_STATUS.PARTIEL,
    rootPath: "/articles",
    visible: peutVoirArticles,
    matchPaths: ["/articles"],
    items: [
      {
        label: "Catalogue Articles",
        path: "/articles",
        icon: ArticleOutlined,
        subtitle: "Catalogue principal et disponibilites",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirArticles,
      },
      {
        label: "Familles",
        path: "/articles/familles",
        icon: Inventory2Outlined,
        subtitle: "Classification et structuration du catalogue",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirArticles,
      },
      {
        label: "Nouvel article",
        path: "/articles/nouveau",
        icon: PeopleAltOutlined,
        subtitle: "Creation rapide d'une nouvelle reference",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirArticles,
      },
    ],
  },
  {
    key: "achats",
    label: "Achats",
    title: "Module Achats",
    description:
      "Documents d'approvisionnement relies au referentiel articles et au stock physique.",
    statutModule: MODULE_STATUS.PARTIEL,
    rootPath: "/achats",
    visible: peutVoirAchats,
    matchPaths: ["/achats"],
    items: [
      {
        label: "Dashboard Achat",
        path: "/achats",
        icon: DashboardOutlined,
        subtitle: "Synthese approvisionnement et fournisseurs",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirAchats,
      },
      {
        label: "Fournisseurs",
        path: "/achats/fournisseurs",
        icon: GroupOutlined,
        subtitle: "Base fournisseurs et credit",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirAchats,
      },
      {
        label: "Bons de commande",
        path: "/achats/commandes",
        icon: DescriptionOutlined,
        subtitle: "Emission, validation et suivi",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirAchats,
      },
      {
        label: "Bons de reception",
        path: "/achats/receptions",
        icon: ReceiptLongOutlined,
        subtitle: "Reception fournisseur et impact stock",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirAchats,
      },
      {
        label: "Factures fournisseurs",
        path: "/achats/factures",
        icon: RequestQuoteOutlined,
        subtitle: "Point d'entree facture achat",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: estSuperAdmin,
      },
      {
        label: "Avoirs",
        path: "/achats/avoirs",
        icon: PaymentsOutlined,
        subtitle: "Gestion des retours et ajustements",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: estSuperAdmin,
      },
    ],
  },
  {
    key: "ventes",
    label: "Ventes",
    title: "Module Ventes",
    description:
      "Flux commerciaux et documents client organises dans une interface dediee.",
    statutModule: MODULE_STATUS.PARTIEL,
    rootPath: "/ventes",
    visible: peutVoirVentes,
    matchPaths: ["/ventes"],
    items: [
      {
        label: "Dashboard Ventes",
        path: "/ventes",
        icon: DashboardOutlined,
        subtitle: "Vue d'ensemble commerciale",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
      {
        label: "Clients",
        path: "/ventes/clients",
        icon: GroupOutlined,
        subtitle: "Base clients et suivi relationnel",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
      {
        label: "Devis",
        path: "/ventes/devis",
        icon: RequestQuoteOutlined,
        subtitle: "Preparation et validation commerciale",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
      {
        label: "Commandes client",
        path: "/ventes/commandes",
        icon: ReceiptLongOutlined,
        subtitle: "Transformation des devis et execution commerciale",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
      {
        label: "Livraisons",
        path: "/ventes/livraisons",
        icon: LocalShippingOutlined,
        subtitle: "Expeditions et suivi de livraison",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
      {
        label: "Factures",
        path: "/ventes/factures",
        icon: ReceiptLongOutlined,
        subtitle: "Facturation client et trace documentaire",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
      {
        label: "Avoirs",
        path: "/ventes/avoirs",
        icon: PaymentsOutlined,
        subtitle: "Ajustements commerciaux et retours client",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
      {
        label: "Encaissements",
        path: "/ventes/encaissements",
        icon: AccountBalanceWalletOutlined,
        subtitle: "Suivi des paiements et soldes clients",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirVentes,
      },
    ],
  },
  {
    key: "comptabilite",
    label: "Comptabilite",
    title: "Module Comptabilite",
    description:
      "Pilotage financier, tresorerie et organisation comptable centralisee.",
    statutModule: MODULE_STATUS.A_VENIR,
    rootPath: "/comptabilite",
    visible: estSuperAdmin,
    matchPaths: ["/comptabilite"],
    items: [
      {
        label: "Dashboard Compta",
        path: "/comptabilite",
        icon: DashboardOutlined,
        subtitle: "Vue d'ensemble financiere",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: estSuperAdmin,
      },
      {
        label: "Ecritures",
        path: "/comptabilite/ecritures",
        icon: DescriptionOutlined,
        subtitle: "Organisation des ecritures et journaux",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: estSuperAdmin,
      },
      {
        label: "Tresorerie",
        path: "/comptabilite/tresorerie",
        icon: PaymentsOutlined,
        subtitle: "Liquidites et encaissements",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: estSuperAdmin,
      },
      {
        label: "Factures",
        path: "/comptabilite/factures",
        icon: ReceiptLongOutlined,
        subtitle: "Flux fournisseurs et clients consolides",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: estSuperAdmin,
      },
      {
        label: "Rapprochements",
        path: "/comptabilite/rapprochements",
        icon: AccountBalanceWalletOutlined,
        subtitle: "Controle et lettrage des flux",
        statutModule: MODULE_STATUS.A_VENIR,
        visible: estSuperAdmin,
      },
    ],
  },
  {
    key: "admin",
    label: "Administration",
    title: "Administration ERP",
    description:
      "Comptes, modules, affectations et tracabilite sans surcharger la sidebar principale.",
    statutModule: MODULE_STATUS.PARTIEL,
    rootPath: "/admin-it",
    visible: peutVoirAdministration,
    matchPaths: [
      "/admin-it",
      "/utilisateurs",
      "/employes",
      "/modules-metiers",
      "/journal-audit",
      "/admin-it/creation-compte-module",
      "/admin-it/creation-compte-rh",
    ],
    items: [
      {
        label: "Console Admin IT",
        path: "/admin-it",
        icon: DashboardOutlined,
        subtitle: "Tableau de bord technique et affectations",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirAdministration,
      },
      {
        label: "Utilisateurs",
        path: "/utilisateurs",
        icon: GroupOutlined,
        subtitle: "Comptes, statuts et roles globaux",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirUtilisateurs,
      },
      {
        label: "Employes",
        path: "/employes",
        icon: AssignmentTurnedInOutlined,
        subtitle: "Referentiel employes et rattachements",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirEmployes,
      },
      {
        label: "Modules metiers",
        path: "/modules-metiers",
        icon: SettingsSuggestOutlined,
        subtitle: "Modules actifs et couverture fonctionnelle",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirModulesMetiers,
      },
      {
        label: "Creation compte module",
        path: "/admin-it/creation-compte-module",
        icon: PeopleAltOutlined,
        subtitle: "Provisionnement des responsables metier",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutAccederAdminIt,
        matchPaths: ["/admin-it/creation-compte-rh"],
      },
      {
        label: "Journal d'audit",
        path: "/journal-audit",
        icon: ReceiptLongOutlined,
        subtitle: "Historique des actions sensibles",
        statutModule: MODULE_STATUS.PARTIEL,
        visible: peutVoirJournalAudit,
      },
    ],
  },
];

const sidebarItems = sidebarSections.flatMap((section) => section.items);
const moduleItems = moduleNavigations.flatMap(
  (moduleNavigation) => moduleNavigation.items
);

export const navigationItems = [...moduleItems, ...sidebarItems];

export const getNavigationItem = (pathname) =>
  navigationItems
    .filter((item) => isNavigationPathActive(pathname, item))
    .sort((a, b) => {
      const longueurA = Math.max(
        ...[a.path, ...(a.matchPaths ?? [])]
          .filter(Boolean)
          .map((item) => item.length)
      );
      const longueurB = Math.max(
        ...[b.path, ...(b.matchPaths ?? [])]
          .filter(Boolean)
          .map((item) => item.length)
      );

      return longueurB - longueurA;
    })[0];

export const getActiveModuleNavigation = (pathname, profil) =>
  moduleNavigations.find(
    (moduleNavigation) =>
      (typeof moduleNavigation.visible !== "function" ||
        moduleNavigation.visible(profil)) &&
      isNavigationPathActive(pathname, moduleNavigation)
  );
