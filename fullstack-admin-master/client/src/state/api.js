import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL?.trim() || "http://localhost:3000/api";
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");
const AUTH_MESSAGE_KEY = "erp_auth_message";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
});

let erpApi;

const enregistrerMessageAuth = (message) => {
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(AUTH_MESSAGE_KEY, message);
  }
};

const redirigerVersLogin = () => {
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
};

export const resolveApiAssetUrl = (path) => {
  if (!path) {
    return "";
  }

  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  return `${API_ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
};

const reinitialiserSession = (api, message) => {
  if (erpApi) {
    api.dispatch(erpApi.util.resetApiState());
  }

  if (message) {
    enregistrerMessageAuth(message);
  }

  redirigerVersLogin();
};

const extraireUrl = (args) => {
  if (typeof args === "string") {
    return args;
  }

  return args?.url ?? "";
};

const nettoyerParams = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== ""
    )
  );

const normaliserLimite = (limite, maximum = 100) => {
  const valeur = Number(limite);

  if (!Number.isFinite(valeur) || valeur < 1) {
    return 20;
  }

  return Math.min(valeur, maximum);
};

const normaliserReponsePaginee = (response, queryArgs = {}) => {
  if (response && Array.isArray(response.items)) {
    return response;
  }

  const items = Array.isArray(response) ? response : [];
  const page = Number(queryArgs?.page) || 1;
  const limite = normaliserLimite(queryArgs?.limite ?? items.length ?? 20);
  const total = items.length;

  return {
    items,
    total,
    page,
    limite,
    totalPages: Math.ceil(total / limite) || 1,
  };
};

const baseQueryAvecSession = async (args, api, extraOptions) => {
  let result = await rawBaseQuery(args, api, extraOptions);
  const url = extraireUrl(args);
  const estRouteConnexion = url.includes("authentification/connexion");
  const estRouteRafraichissement = url.includes("authentification/rafraichir");

  if (
    result.error?.status === 401 &&
    !estRouteConnexion &&
    !estRouteRafraichissement
  ) {
    const refreshResult = await rawBaseQuery(
      {
        url: "authentification/rafraichir",
        method: "POST",
      },
      api,
      extraOptions
    );

    if (refreshResult.data) {
      result = await rawBaseQuery(args, api, extraOptions);
    } else {
      reinitialiserSession(
        api,
        "Votre session a expire. Veuillez vous reconnecter."
      );
    }
  }

  if (result.error?.status === 401 && estRouteConnexion) {
    return result;
  }

  return result;
};

export const api = createApi({
  baseQuery: baseQueryAvecSession,
  reducerPath: "adminApi",
  tagTypes: [
    "Auth",
    "Profil",
    "MonProfil",
    "Utilisateurs",
    "Employes",
    "Employe",
    "Departements",
    "Absences",
    "Absence",
    "ModulesMetiers",
    "Notifications",
    "RolesModules",
    "RolesGlobaux",
    "AffectationsModules",
    "JournalAudit",
    "Articles",
    "FamillesArticles",
    "Fournisseurs",
    "BonsCommandeAchat",
    "BonsReceptionAchat",
    "AchatsDashboard",
    "StockMatieres",
    "StockPsf",
    "StockPf",
    "StockMouvements",
    "StockCapacite",
    "StockDashboard",
    "RecettesStock",
    "Stock",
    "CapaciteStock",
    "TransformationsStock",
    "Parametres",
    "VentesDashboard",
    "ClientsVente",
    "DevisVente",
    "CommandesVente",
    "LivraisonsVente",
    "FacturesVente",
    "AvoirsVente",
    "EncaissementsClient",
    "MesTaches",
    "Recherche",
    "Imports",
  ],
  endpoints: (build) => ({
    login: build.mutation({
      query: (body) => ({
        url: "authentification/connexion",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Auth", "Profil"],
    }),
    logout: build.mutation({
      query: () => ({
        url: "authentification/deconnexion",
        method: "POST",
      }),
      invalidatesTags: [
        "Auth",
        "Profil",
        "Utilisateurs",
        "Employes",
        "Employe",
        "Absences",
        "Absence",
        "ModulesMetiers",
      ],
    }),
    changePassword: build.mutation({
      query: (body) => ({
        url: "authentification/changer-mot-de-passe",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Profil", "Auth"],
    }),
    profil: build.query({
      query: () => "authentification/profil",
      providesTags: ["Profil"],
    }),
    monProfil: build.query({
      query: () => "mon-profil",
      providesTags: ["MonProfil"],
    }),
    updateMonProfil: build.mutation({
      query: (body) => ({
        url: "mon-profil",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["MonProfil", "Profil", "Employes", "Employe"],
    }),
    uploadMonProfilPhoto: build.mutation({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: "mon-profil/photo",
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["MonProfil", "Profil", "Employes", "Employe"],
    }),
    deleteMonProfilPhoto: build.mutation({
      query: () => ({
        url: "mon-profil/photo",
        method: "DELETE",
      }),
      invalidatesTags: ["MonProfil", "Profil", "Employes", "Employe"],
    }),
    getUtilisateurs: build.query({
      query: ({ page = 1, limite = 20, recherche = "" } = {}) => ({
        url: "utilisateurs",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
        }),
      }),
      providesTags: ["Utilisateurs"],
    }),
    getEmployes: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        departementId,
        statutEmploye,
        actif,
      } = {}) => ({
        url: "employes",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          departementId,
          statutEmploye,
          actif,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["Employes"],
    }),
    getEmploye: build.query({
      query: (id) => ({
        url: `employes/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Employe", id }],
    }),
    createEmploye: build.mutation({
      query: (body) => ({
        url: "employes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Employes", "Employe"],
    }),
    updateEmploye: build.mutation({
      query: ({ id, ...body }) => ({
        url: `employes/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Employes",
        { type: "Employe", id },
      ],
    }),
    deleteEmploye: build.mutation({
      query: (id) => ({
        url: `employes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Employes", "Employe"],
    }),
    getDepartements: build.query({
      query: ({ page = 1, limite = 100, recherche = "" } = {}) => ({
        url: "departements",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["Departements"],
    }),
    createDepartement: build.mutation({
      query: (body) => ({
        url: "departements",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Departements", "Employes", "Employe"],
    }),
    updateDepartement: build.mutation({
      query: ({ id, ...body }) => ({
        url: `departements/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Departements", "Employes", "Employe"],
    }),
    deleteDepartement: build.mutation({
      query: (id) => ({
        url: `departements/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Departements", "Employes", "Employe"],
    }),
    getRhAbsences: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        employeId,
        typeAbsence,
        statut,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "rh/absences",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          employeId,
          typeAbsence,
          statut,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["Absences"],
    }),
    getRhAbsence: build.query({
      query: (id) => ({
        url: `rh/absences/${id}`,
        method: "GET",
      }),
      providesTags: (_result, _error, id) => [{ type: "Absence", id }],
    }),
    createRhAbsence: build.mutation({
      query: (body) => ({
        url: "rh/absences",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Absences", "Absence"],
    }),
    updateRhAbsence: build.mutation({
      query: ({ id, ...body }) => ({
        url: `rh/absences/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        "Absences",
        { type: "Absence", id },
      ],
    }),
    getModulesMetiers: build.query({
      query: ({ page = 1, limite = 20, recherche = "" } = {}) => ({
        url: "modules-metiers",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["ModulesMetiers"],
    }),
    getNotifications: build.query({
      query: ({ page = 1, limite = 10, recherche = "" } = {}) => ({
        url: "notifications",
        method: "GET",
        params: nettoyerParams({ page, limite, recherche }),
      }),
      transformResponse: (response, _meta, arg) =>
        response?.items
          ? response
          : { items: [], nonLues: 0, total: 0, page: arg?.page ?? 1, limite: arg?.limite ?? 10, totalPages: 1 },
      providesTags: ["Notifications"],
    }),
    getUnreadNotificationsCount: build.query({
      query: () => ({
        url: "notifications/non-lues/compteur",
        method: "GET",
      }),
      transformResponse: (response) => ({ nonLues: response?.nonLues ?? 0 }),
      providesTags: ["Notifications"],
    }),
    markNotificationRead: build.mutation({
      query: (id) => ({
        url: `notifications/${id}/lire`,
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),
    markAllNotificationsRead: build.mutation({
      query: () => ({
        url: "notifications/tout-lire",
        method: "PATCH",
      }),
      invalidatesTags: ["Notifications"],
    }),
    getRolesModules: build.query({
      query: () => ({
        url: "autorisations/roles-modules",
        method: "GET",
      }),
      providesTags: ["RolesModules"],
    }),
    getRolesGlobaux: build.query({
      query: () => ({
        url: "autorisations/roles-globaux",
        method: "GET",
      }),
      providesTags: ["RolesGlobaux"],
    }),
    getAffectationsModules: build.query({
      query: () => ({
        url: "autorisations/affectations-modules",
        method: "GET",
      }),
      providesTags: ["AffectationsModules"],
    }),
    getJournalAudit: build.query({
      query: ({ page = 1, limite = 10, recherche = "" } = {}) => ({
        url: "journal-audit",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
        }),
      }),
      providesTags: ["JournalAudit"],
    }),
    createCompteRhComplet: build.mutation({
      query: (body) => ({
        url: "utilisateurs/creation-complete-rh",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "Utilisateurs",
        "Employes",
        "Employe",
        "ModulesMetiers",
        "RolesModules",
        "RolesGlobaux",
        "AffectationsModules",
        "JournalAudit",
      ],
    }),
    createCompteModuleComplet: build.mutation({
      query: (body) => ({
        url: "utilisateurs/creation-complete-module",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "Utilisateurs",
        "Employes",
        "Employe",
        "ModulesMetiers",
        "RolesModules",
        "RolesGlobaux",
        "AffectationsModules",
        "JournalAudit",
      ],
    }),
    getAchatsDashboard: build.query({
      query: () => ({
        url: "achats/dashboard",
        method: "GET",
      }),
      providesTags: ["AchatsDashboard"],
    }),
    getFournisseurs: build.query({
      query: ({ page = 1, limite = 20, recherche = "", actif, ville } = {}) => ({
        url: "achats/fournisseurs",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          actif,
          ville,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["Fournisseurs"],
    }),
    getFournisseur: build.query({
      query: (code) => ({
        url: `achats/fournisseurs/${encodeURIComponent(code)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, code) => [{ type: "Fournisseurs", id: code }],
    }),
    createFournisseur: build.mutation({
      query: (body) => ({
        url: "achats/fournisseurs",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fournisseurs", "AchatsDashboard"],
    }),
    updateFournisseur: build.mutation({
      query: ({ code, ...body }) => ({
        url: `achats/fournisseurs/${encodeURIComponent(code)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { code }) => [
        "Fournisseurs",
        "AchatsDashboard",
        { type: "Fournisseurs", id: code },
      ],
    }),
    deleteFournisseur: build.mutation({
      query: (code) => ({
        url: `achats/fournisseurs/${encodeURIComponent(code)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Fournisseurs", "AchatsDashboard"],
    }),
    getBonsCommandeAchat: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        fournisseurCode,
        statut,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "achats/commandes",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          fournisseurCode,
          statut,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["BonsCommandeAchat"],
    }),
    getBonCommandeAchat: build.query({
      query: (numero) => ({
        url: `achats/commandes/${encodeURIComponent(numero)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, numero) => [{ type: "BonsCommandeAchat", id: numero }],
    }),
    createBonCommandeAchat: build.mutation({
      query: (body) => ({
        url: "achats/commandes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["BonsCommandeAchat", "AchatsDashboard"],
    }),
    updateBonCommandeAchat: build.mutation({
      query: ({ numero, ...body }) => ({
        url: `achats/commandes/${encodeURIComponent(numero)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { numero }) => [
        "BonsCommandeAchat",
        "AchatsDashboard",
        { type: "BonsCommandeAchat", id: numero },
      ],
    }),
    validerBonCommandeAchat: build.mutation({
      query: (numero) => ({
        url: `achats/commandes/${encodeURIComponent(numero)}/valider`,
        method: "POST",
      }),
      invalidatesTags: ["BonsCommandeAchat", "AchatsDashboard"],
    }),
    annulerBonCommandeAchat: build.mutation({
      query: (numero) => ({
        url: `achats/commandes/${encodeURIComponent(numero)}/annuler`,
        method: "POST",
      }),
      invalidatesTags: ["BonsCommandeAchat", "AchatsDashboard"],
    }),
    getBonsReceptionAchat: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        fournisseurCode,
        bonCommandeNumero,
        statut,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "achats/receptions",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          fournisseurCode,
          bonCommandeNumero,
          statut,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["BonsReceptionAchat"],
    }),
    getBonReceptionAchat: build.query({
      query: (numero) => ({
        url: `achats/receptions/${encodeURIComponent(numero)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, numero) => [{ type: "BonsReceptionAchat", id: numero }],
    }),
    createBonReceptionAchat: build.mutation({
      query: (body) => ({
        url: "achats/receptions",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "BonsReceptionAchat",
        "BonsCommandeAchat",
        "AchatsDashboard",
        "StockMatieres",
        "StockPsf",
        "StockPf",
        "StockMouvements",
      ],
    }),
    updateBonReceptionAchat: build.mutation({
      query: ({ numero, ...body }) => ({
        url: `achats/receptions/${encodeURIComponent(numero)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { numero }) => [
        "BonsReceptionAchat",
        "BonsCommandeAchat",
        "AchatsDashboard",
        "StockMatieres",
        "StockPsf",
        "StockPf",
        "StockMouvements",
        { type: "BonsReceptionAchat", id: numero },
      ],
    }),
    validerBonReceptionAchat: build.mutation({
      query: (numero) => ({
        url: `achats/receptions/${encodeURIComponent(numero)}/valider`,
        method: "POST",
      }),
      invalidatesTags: [
        "BonsReceptionAchat",
        "BonsCommandeAchat",
        "AchatsDashboard",
        "StockMatieres",
        "StockPsf",
        "StockPf",
        "StockMouvements",
      ],
    }),
    annulerBonReceptionAchat: build.mutation({
      query: (numero) => ({
        url: `achats/receptions/${encodeURIComponent(numero)}/annuler`,
        method: "POST",
      }),
      invalidatesTags: ["BonsReceptionAchat", "BonsCommandeAchat", "AchatsDashboard"],
    }),
    creerReceptionDepuisCommandeAchat: build.mutation({
      query: (numeroCommande) => ({
        url: `achats/commandes/${encodeURIComponent(numeroCommande)}/creer-reception`,
        method: "POST",
      }),
      invalidatesTags: [
        "BonsReceptionAchat",
        "BonsCommandeAchat",
        "AchatsDashboard",
      ],
    }),
    getFamillesArticles: build.query({
      query: ({ page = 1, limite = 20, recherche = "" } = {}) => ({
        url: "articles/familles",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["FamillesArticles"],
    }),
    getFamilleArticle: build.query({
      query: (code) => ({
        url: `articles/familles/${encodeURIComponent(code)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, code) => [{ type: "FamillesArticles", id: code }],
    }),
    createFamilleArticle: build.mutation({
      query: (body) => ({
        url: "articles/familles",
        method: "POST",
        body,
      }),
      invalidatesTags: ["FamillesArticles", "Articles"],
    }),
    updateFamilleArticle: build.mutation({
      query: ({ code, ...body }) => ({
        url: `articles/familles/${encodeURIComponent(code)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { code }) => [
        "FamillesArticles",
        "Articles",
        { type: "FamillesArticles", id: code },
      ],
    }),
    deleteFamilleArticle: build.mutation({
      query: (code) => ({
        url: `articles/familles/${encodeURIComponent(code)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["FamillesArticles", "Articles"],
    }),
    getArticles: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        familleArticleCode,
        typeArticle,
        tauxTva,
        actif,
        disponible,
      } = {}) => ({
        url: "articles",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          familleArticleCode,
          typeArticle,
          tauxTva,
          actif,
          disponible,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["Articles"],
    }),
    previewArticlesImport: build.mutation({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: "articles/import/preview",
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["Imports"],
    }),
    confirmArticlesImport: build.mutation({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: "articles/import/confirm",
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["Imports", "Articles", "FamillesArticles"],
    }),
    getArticle: build.query({
      query: (codeArticle) => ({
        url: `articles/${encodeURIComponent(codeArticle)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, codeArticle) => [{ type: "Articles", id: codeArticle }],
    }),
    createArticle: build.mutation({
      query: (body) => ({
        url: "articles",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Articles", "FamillesArticles"],
    }),
    updateArticle: build.mutation({
      query: ({ codeArticle, ...body }) => ({
        url: `articles/${encodeURIComponent(codeArticle)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { codeArticle }) => [
        "Articles",
        "FamillesArticles",
        { type: "Articles", id: codeArticle },
      ],
    }),
    deleteArticle: build.mutation({
      query: (codeArticle) => ({
        url: `articles/${encodeURIComponent(codeArticle)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Articles", "FamillesArticles"],
    }),
    resolveArticleStockSource: build.query({
      query: ({ typeStockSource, codeStockSource }) => ({
        url: "articles/resoudre-stock-source",
        method: "GET",
        params: nettoyerParams({ typeStockSource, codeStockSource }),
      }),
    }),
    getMatieresStock: build.query({
      query: ({ page = 1, limite = 20, recherche = "" } = {}) => ({
        url: "stock/matieres",
        method: "GET",
        params: nettoyerParams({ page, limite: normaliserLimite(limite), recherche }),
      }),
      transformResponse: (response, _meta, arg) => normaliserReponsePaginee(response, arg),
      providesTags: ["StockMatieres", "Stock"],
    }),
    previewStockCatalogueImport: build.mutation({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: "stock/import-catalogue/preview",
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["Imports"],
    }),
    confirmStockCatalogueImport: build.mutation({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: "stock/import-catalogue/confirm",
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["Imports", "StockMatieres", "StockPsf", "StockPf", "StockDashboard", "Stock"],
    }),
    getStockDashboard: build.query({
      query: () => ({
        url: "stock/dashboard",
        method: "GET",
      }),
      providesTags: ["StockDashboard", "Stock"],
    }),
    getPsfStock: build.query({
      query: ({ page = 1, limite = 20, recherche = "" } = {}) => ({
        url: "stock/psf",
        method: "GET",
        params: nettoyerParams({ page, limite: normaliserLimite(limite), recherche }),
      }),
      transformResponse: (response, _meta, arg) => normaliserReponsePaginee(response, arg),
      providesTags: ["StockPsf", "Stock"],
    }),
    getPsfStockDetail: build.query({
      query: (code) => ({
        url: `stock/psf/${encodeURIComponent(code)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, code) => [
        { type: "StockPsf", id: code },
        { type: "Stock", id: `psf:${code}` },
      ],
    }),
    getPfStock: build.query({
      query: ({ page = 1, limite = 20, recherche = "", codePsf } = {}) => ({
        url: "stock/pf",
        method: "GET",
        params: nettoyerParams({ page, limite: normaliserLimite(limite), recherche, codePsf }),
      }),
      transformResponse: (response, _meta, arg) => normaliserReponsePaginee(response, arg),
      providesTags: ["StockPf", "Stock"],
    }),
    getPfStockDetail: build.query({
      query: (code) => ({
        url: `stock/pf/${encodeURIComponent(code)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, code) => [
        { type: "StockPf", id: code },
        { type: "Stock", id: `pf:${code}` },
      ],
    }),
    getPfParPsf: build.query({
      query: (codePsf) => ({
        url: `stock/pf-par-psf/${encodeURIComponent(codePsf)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, codePsf) => [
        { type: "StockPf", id: `psf:${codePsf}` },
        { type: "Stock", id: `psf:${codePsf}` },
      ],
    }),
    getRecettesPsf: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        codePsf,
        codeMatiere,
      } = {}) => ({
        url: "stock/recettes/psf",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          codePsf,
          codeMatiere,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["RecettesStock", "Stock", "CapaciteStock", "TransformationsStock"],
    }),
    getRecettePsf: build.query({
      query: (codePsf) => ({
        url: `stock/recettes/psf/${encodeURIComponent(codePsf)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, codePsf) => [
        { type: "RecettesStock", id: `psf:${codePsf}` },
        { type: "CapaciteStock", id: `psf:${codePsf}` },
        { type: "TransformationsStock", id: `psf:${codePsf}` },
      ],
    }),
    createRecettePsf: build.mutation({
      query: (body) => ({
        url: "stock/recettes/psf",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "RecettesStock",
        "Stock",
        "StockPsf",
        "StockPf",
        "StockDashboard",
        "StockCapacite",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    updateRecettePsf: build.mutation({
      query: ({ id, ...body }) => ({
        url: `stock/recettes/psf/${encodeURIComponent(id)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [
        "RecettesStock",
        "Stock",
        "StockPsf",
        "StockPf",
        "StockDashboard",
        "StockCapacite",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    deleteRecettePsf: build.mutation({
      query: (id) => ({
        url: `stock/recettes/psf/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        "RecettesStock",
        "Stock",
        "StockPsf",
        "StockPf",
        "StockDashboard",
        "StockCapacite",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    getRecettesPf: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        codePf,
        codePsf,
      } = {}) => ({
        url: "stock/recettes/pf",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          codePf,
          codePsf,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["RecettesStock", "Stock", "CapaciteStock", "TransformationsStock"],
    }),
    getRecettePf: build.query({
      query: (codePf) => ({
        url: `stock/recettes/pf/${encodeURIComponent(codePf)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, codePf) => [
        { type: "RecettesStock", id: `pf:${codePf}` },
        { type: "CapaciteStock", id: `pf:${codePf}` },
        { type: "TransformationsStock", id: `pf:${codePf}` },
      ],
    }),
    createRecettePf: build.mutation({
      query: (body) => ({
        url: "stock/recettes/pf",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "RecettesStock",
        "Stock",
        "StockPsf",
        "StockPf",
        "StockDashboard",
        "StockCapacite",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    updateRecettePf: build.mutation({
      query: ({ id, ...body }) => ({
        url: `stock/recettes/pf/${encodeURIComponent(id)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: [
        "RecettesStock",
        "Stock",
        "StockPsf",
        "StockPf",
        "StockDashboard",
        "StockCapacite",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    deleteRecettePf: build.mutation({
      query: (id) => ({
        url: `stock/recettes/pf/${encodeURIComponent(id)}`,
        method: "DELETE",
      }),
      invalidatesTags: [
        "RecettesStock",
        "Stock",
        "StockPsf",
        "StockPf",
        "StockDashboard",
        "StockCapacite",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    resolveStockCode: build.query({
      query: (code) => ({
        url: "stock/resoudre-code",
        method: "GET",
        params: nettoyerParams({ code }),
      }),
    }),
    createStockEntree: build.mutation({
      query: (body) => ({
        url: "stock/entree",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "StockMatieres",
        "StockPsf",
        "StockPf",
        "StockMouvements",
        "StockCapacite",
        "StockDashboard",
        "Stock",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    createStockSortie: build.mutation({
      query: (body) => ({
        url: "stock/sortie",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "StockMatieres",
        "StockPsf",
        "StockPf",
        "StockMouvements",
        "StockCapacite",
        "StockDashboard",
        "Stock",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    transformToPsf: build.mutation({
      query: (body) => ({
        url: "stock/transformation/psf",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "StockMatieres",
        "StockPsf",
        "StockPf",
        "StockMouvements",
        "StockCapacite",
        "StockDashboard",
        "Stock",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    transformToPf: build.mutation({
      query: (body) => ({
        url: "stock/transformation/pf",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "StockMatieres",
        "StockPsf",
        "StockPf",
        "StockMouvements",
        "StockCapacite",
        "StockDashboard",
        "Stock",
        "CapaciteStock",
        "TransformationsStock",
      ],
    }),
    getStockMouvements: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        typeElement,
        codeElement,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "stock/mouvements",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          typeElement,
          codeElement,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) => normaliserReponsePaginee(response, arg),
      providesTags: ["StockMouvements"],
    }),
    getCapacitePsf: build.query({
      query: (codePsf) => ({
        url: `stock/capacite/psf/${encodeURIComponent(codePsf)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, codePsf) => [
        { type: "StockCapacite", id: `psf:${codePsf}` },
        { type: "CapaciteStock", id: `psf:${codePsf}` },
        { type: "TransformationsStock", id: `psf:${codePsf}` },
      ],
    }),
    getCapacitePf: build.query({
      query: (codePf) => ({
        url: `stock/capacite/pf/${encodeURIComponent(codePf)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, codePf) => [
        { type: "StockCapacite", id: `pf:${codePf}` },
        { type: "CapaciteStock", id: `pf:${codePf}` },
        { type: "TransformationsStock", id: `pf:${codePf}` },
      ],
    }),
    previewFournisseursImport: build.mutation({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: "achats/fournisseurs/import/preview",
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["Imports"],
    }),
    confirmFournisseursImport: build.mutation({
      query: (file) => {
        const body = new FormData();
        body.append("file", file);
        return {
          url: "achats/fournisseurs/import/confirm",
          method: "POST",
          body,
        };
      },
      invalidatesTags: ["Imports", "Fournisseurs", "AchatsDashboard"],
    }),
    getVentesDashboard: build.query({
      query: () => ({ url: "ventes", method: "GET" }),
      providesTags: ["VentesDashboard"],
    }),
    getClientsVente: build.query({
      query: ({ page = 1, limite = 20, recherche = "", actif, ville } = {}) => ({
        url: "ventes/clients",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          actif,
          ville,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["ClientsVente"],
    }),
    getClientVente: build.query({
      query: (codeClient) => ({
        url: `ventes/clients/${encodeURIComponent(codeClient)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, codeClient) => [
        { type: "ClientsVente", id: codeClient },
      ],
    }),
    createClientVente: build.mutation({
      query: (body) => ({
        url: "ventes/clients",
        method: "POST",
        body,
      }),
      invalidatesTags: ["ClientsVente", "VentesDashboard"],
    }),
    updateClientVente: build.mutation({
      query: ({ codeClient, ...body }) => ({
        url: `ventes/clients/${encodeURIComponent(codeClient)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { codeClient }) => [
        "ClientsVente",
        "VentesDashboard",
        { type: "ClientsVente", id: codeClient },
      ],
    }),
    deleteClientVente: build.mutation({
      query: (codeClient) => ({
        url: `ventes/clients/${encodeURIComponent(codeClient)}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ClientsVente", "VentesDashboard"],
    }),
    getDevisVente: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        clientCode,
        statut,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "ventes/devis",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          clientCode,
          statut,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["DevisVente"],
    }),
    getDetailDevisVente: build.query({
      query: (numero) => ({
        url: `ventes/devis/${encodeURIComponent(numero)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, numero) => [
        { type: "DevisVente", id: numero },
      ],
    }),
    createDevisVente: build.mutation({
      query: (body) => ({
        url: "ventes/devis",
        method: "POST",
        body,
      }),
      invalidatesTags: ["DevisVente", "VentesDashboard", "ClientsVente"],
    }),
    updateDevisVente: build.mutation({
      query: ({ numero, ...body }) => ({
        url: `ventes/devis/${encodeURIComponent(numero)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { numero }) => [
        "DevisVente",
        "VentesDashboard",
        { type: "DevisVente", id: numero },
      ],
    }),
    validerDevisVente: build.mutation({
      query: (numero) => ({
        url: `ventes/devis/${encodeURIComponent(numero)}/valider`,
        method: "POST",
      }),
      invalidatesTags: ["DevisVente", "VentesDashboard", "ClientsVente"],
    }),
    annulerDevisVente: build.mutation({
      query: (numero) => ({
        url: `ventes/devis/${encodeURIComponent(numero)}/annuler`,
        method: "POST",
      }),
      invalidatesTags: ["DevisVente", "VentesDashboard", "ClientsVente"],
    }),
    getCommandesVente: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        clientCode,
        statut,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "ventes/commandes",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          clientCode,
          statut,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["CommandesVente"],
    }),
    getDetailCommandeVente: build.query({
      query: (numero) => ({
        url: `ventes/commandes/${encodeURIComponent(numero)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, numero) => [
        { type: "CommandesVente", id: numero },
      ],
    }),
    createCommandeVente: build.mutation({
      query: (body) => ({
        url: "ventes/commandes",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "CommandesVente",
        "VentesDashboard",
        "ClientsVente",
        "DevisVente",
      ],
    }),
    updateCommandeVente: build.mutation({
      query: ({ numero, ...body }) => ({
        url: `ventes/commandes/${encodeURIComponent(numero)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { numero }) => [
        "CommandesVente",
        "VentesDashboard",
        { type: "CommandesVente", id: numero },
      ],
    }),
    validerCommandeVente: build.mutation({
      query: (numero) => ({
        url: `ventes/commandes/${encodeURIComponent(numero)}/valider`,
        method: "POST",
      }),
      invalidatesTags: ["CommandesVente", "VentesDashboard", "ClientsVente"],
    }),
    annulerCommandeVente: build.mutation({
      query: (numero) => ({
        url: `ventes/commandes/${encodeURIComponent(numero)}/annuler`,
        method: "POST",
      }),
      invalidatesTags: ["CommandesVente", "VentesDashboard", "ClientsVente"],
    }),
    getLivraisonsVente: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        clientCode,
        statut,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "ventes/livraisons",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          clientCode,
          statut,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["LivraisonsVente"],
    }),
    getDetailLivraisonVente: build.query({
      query: (numero) => ({
        url: `ventes/livraisons/${encodeURIComponent(numero)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, numero) => [
        { type: "LivraisonsVente", id: numero },
      ],
    }),
    createLivraisonVente: build.mutation({
      query: (body) => ({
        url: "ventes/livraisons",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "LivraisonsVente",
        "VentesDashboard",
        "CommandesVente",
        "ClientsVente",
      ],
    }),
    updateLivraisonVente: build.mutation({
      query: ({ numero, ...body }) => ({
        url: `ventes/livraisons/${encodeURIComponent(numero)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { numero }) => [
        "LivraisonsVente",
        "VentesDashboard",
        { type: "LivraisonsVente", id: numero },
      ],
    }),
    validerLivraisonVente: build.mutation({
      query: (numero) => ({
        url: `ventes/livraisons/${encodeURIComponent(numero)}/valider`,
        method: "POST",
      }),
      invalidatesTags: [
        "LivraisonsVente",
        "VentesDashboard",
        "CommandesVente",
        "ClientsVente",
        "StockPf",
        "StockMouvements",
      ],
    }),
    getFacturesVente: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        clientCode,
        statut,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "ventes/factures",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          clientCode,
          statut,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["FacturesVente"],
    }),
    getDetailFactureVente: build.query({
      query: (numero) => ({
        url: `ventes/factures/${encodeURIComponent(numero)}`,
        method: "GET",
      }),
      providesTags: (_result, _error, numero) => [
        { type: "FacturesVente", id: numero },
      ],
    }),
    createFactureVente: build.mutation({
      query: (body) => ({
        url: "ventes/factures",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "FacturesVente",
        "VentesDashboard",
        "CommandesVente",
        "LivraisonsVente",
        "ClientsVente",
      ],
    }),
    updateFactureVente: build.mutation({
      query: ({ numero, ...body }) => ({
        url: `ventes/factures/${encodeURIComponent(numero)}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { numero }) => [
        "FacturesVente",
        "VentesDashboard",
        { type: "FacturesVente", id: numero },
      ],
    }),
    validerFactureVente: build.mutation({
      query: (numero) => ({
        url: `ventes/factures/${encodeURIComponent(numero)}/valider`,
        method: "POST",
      }),
      invalidatesTags: [
        "FacturesVente",
        "VentesDashboard",
        "ClientsVente",
        "CommandesVente",
      ],
    }),
    annulerFactureVente: build.mutation({
      query: (numero) => ({
        url: `ventes/factures/${encodeURIComponent(numero)}/annuler`,
        method: "POST",
      }),
      invalidatesTags: [
        "FacturesVente",
        "VentesDashboard",
        "ClientsVente",
        "CommandesVente",
      ],
    }),
    getAvoirsVente: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        clientCode,
        statut,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "ventes/avoirs",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          clientCode,
          statut,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["AvoirsVente"],
    }),
    createAvoirVente: build.mutation({
      query: (body) => ({
        url: "ventes/avoirs",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "AvoirsVente",
        "VentesDashboard",
        "FacturesVente",
        "ClientsVente",
      ],
    }),
    getEncaissementsClient: build.query({
      query: ({
        page = 1,
        limite = 20,
        recherche = "",
        clientCode,
        dateDebut,
        dateFin,
      } = {}) => ({
        url: "ventes/encaissements",
        method: "GET",
        params: nettoyerParams({
          page,
          limite: normaliserLimite(limite),
          recherche,
          clientCode,
          dateDebut,
          dateFin,
        }),
      }),
      transformResponse: (response, _meta, arg) =>
        normaliserReponsePaginee(response, arg),
      providesTags: ["EncaissementsClient"],
    }),
    createEncaissementClient: build.mutation({
      query: (body) => ({
        url: "ventes/encaissements",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        "EncaissementsClient",
        "VentesDashboard",
        "FacturesVente",
        "ClientsVente",
      ],
    }),
    getParametresEntreprise: build.query({
      query: () => ({ url: "parametres/entreprise", method: "GET" }),
      providesTags: ["Parametres"],
    }),
    updateParametresEntreprise: build.mutation({
      query: (body) => ({ url: "parametres/entreprise", method: "PATCH", body }),
      invalidatesTags: ["Parametres"],
    }),
    getNumerotationParametres: build.query({
      query: () => ({ url: "parametres/numerotation", method: "GET" }),
      providesTags: ["Parametres"],
    }),
    updateNumerotationParametres: build.mutation({
      query: (body) => ({ url: "parametres/numerotation", method: "PATCH", body }),
      invalidatesTags: ["Parametres"],
    }),
    getPaiementParametres: build.query({
      query: () => ({ url: "parametres/paiement", method: "GET" }),
      providesTags: ["Parametres"],
    }),
    updatePaiementParametres: build.mutation({
      query: (body) => ({ url: "parametres/paiement", method: "PATCH", body }),
      invalidatesTags: ["Parametres"],
    }),
    getMesTaches: build.query({
      query: () => ({ url: "mes-taches", method: "GET" }),
      transformResponse: (response) =>
        response?.items ? response : { items: Array.isArray(response) ? response : [], total: Array.isArray(response) ? response.length : 0 },
      providesTags: ["MesTaches"],
    }),
    globalSearch: build.query({
      query: (q) => ({
        url: "recherche",
        method: "GET",
        params: nettoyerParams({ q }),
      }),
      providesTags: ["Recherche"],
    }),
  }),
});

erpApi = api;

export { AUTH_MESSAGE_KEY, enregistrerMessageAuth };

export const {
  useLoginMutation,
  useLogoutMutation,
  useChangePasswordMutation,
  useProfilQuery,
  useMonProfilQuery,
  useUpdateMonProfilMutation,
  useUploadMonProfilPhotoMutation,
  useDeleteMonProfilPhotoMutation,
  useGetUtilisateursQuery,
  useGetEmployesQuery,
  useGetEmployeQuery,
  useCreateEmployeMutation,
  useUpdateEmployeMutation,
  useDeleteEmployeMutation,
  useGetDepartementsQuery,
  useCreateDepartementMutation,
  useUpdateDepartementMutation,
  useDeleteDepartementMutation,
  useGetRhAbsencesQuery,
  useGetRhAbsenceQuery,
  useCreateRhAbsenceMutation,
  useUpdateRhAbsenceMutation,
  useGetModulesMetiersQuery,
  useGetNotificationsQuery,
  useGetUnreadNotificationsCountQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useGetRolesModulesQuery,
  useGetRolesGlobauxQuery,
  useGetAffectationsModulesQuery,
  useGetJournalAuditQuery,
  useCreateCompteRhCompletMutation,
  useCreateCompteModuleCompletMutation,
  useGetAchatsDashboardQuery,
  useGetFournisseursQuery,
  useGetFournisseurQuery,
  useCreateFournisseurMutation,
  useUpdateFournisseurMutation,
  useDeleteFournisseurMutation,
  useGetBonsCommandeAchatQuery,
  useGetBonCommandeAchatQuery,
  useCreateBonCommandeAchatMutation,
  useUpdateBonCommandeAchatMutation,
  useValiderBonCommandeAchatMutation,
  useAnnulerBonCommandeAchatMutation,
  useGetBonsReceptionAchatQuery,
  useGetBonReceptionAchatQuery,
  useCreateBonReceptionAchatMutation,
  useUpdateBonReceptionAchatMutation,
  useValiderBonReceptionAchatMutation,
  useAnnulerBonReceptionAchatMutation,
  useCreerReceptionDepuisCommandeAchatMutation,
  useGetFamillesArticlesQuery,
  useGetFamilleArticleQuery,
  useCreateFamilleArticleMutation,
  useUpdateFamilleArticleMutation,
  useDeleteFamilleArticleMutation,
  useGetArticlesQuery,
  usePreviewArticlesImportMutation,
  useConfirmArticlesImportMutation,
  useGetArticleQuery,
  useCreateArticleMutation,
  useUpdateArticleMutation,
  useDeleteArticleMutation,
  useResolveArticleStockSourceQuery,
  useGetMatieresStockQuery,
  usePreviewStockCatalogueImportMutation,
  useConfirmStockCatalogueImportMutation,
  useGetStockDashboardQuery,
  useGetPsfStockQuery,
  useGetPsfStockDetailQuery,
  useGetPfStockQuery,
  useGetPfStockDetailQuery,
  useGetPfParPsfQuery,
  useGetRecettesPsfQuery,
  useGetRecettePsfQuery,
  useCreateRecettePsfMutation,
  useUpdateRecettePsfMutation,
  useDeleteRecettePsfMutation,
  useGetRecettesPfQuery,
  useGetRecettePfQuery,
  useCreateRecettePfMutation,
  useUpdateRecettePfMutation,
  useDeleteRecettePfMutation,
  useResolveStockCodeQuery,
  useCreateStockEntreeMutation,
  useCreateStockSortieMutation,
  useTransformToPsfMutation,
  useTransformToPfMutation,
  useGetStockMouvementsQuery,
  useGetCapacitePsfQuery,
  useGetCapacitePfQuery,
  usePreviewFournisseursImportMutation,
  useConfirmFournisseursImportMutation,
  useGetVentesDashboardQuery,
  useGetClientsVenteQuery,
  useGetClientVenteQuery,
  useCreateClientVenteMutation,
  useUpdateClientVenteMutation,
  useDeleteClientVenteMutation,
  useGetDevisVenteQuery,
  useGetDetailDevisVenteQuery,
  useCreateDevisVenteMutation,
  useUpdateDevisVenteMutation,
  useValiderDevisVenteMutation,
  useAnnulerDevisVenteMutation,
  useGetCommandesVenteQuery,
  useGetDetailCommandeVenteQuery,
  useCreateCommandeVenteMutation,
  useUpdateCommandeVenteMutation,
  useValiderCommandeVenteMutation,
  useAnnulerCommandeVenteMutation,
  useGetLivraisonsVenteQuery,
  useGetDetailLivraisonVenteQuery,
  useCreateLivraisonVenteMutation,
  useUpdateLivraisonVenteMutation,
  useValiderLivraisonVenteMutation,
  useGetFacturesVenteQuery,
  useGetDetailFactureVenteQuery,
  useCreateFactureVenteMutation,
  useUpdateFactureVenteMutation,
  useValiderFactureVenteMutation,
  useAnnulerFactureVenteMutation,
  useGetAvoirsVenteQuery,
  useCreateAvoirVenteMutation,
  useGetEncaissementsClientQuery,
  useCreateEncaissementClientMutation,
  useGetParametresEntrepriseQuery,
  useUpdateParametresEntrepriseMutation,
  useGetNumerotationParametresQuery,
  useUpdateNumerotationParametresMutation,
  useGetPaiementParametresQuery,
  useUpdatePaiementParametresMutation,
  useGetMesTachesQuery,
  useGlobalSearchQuery,
} = api;
