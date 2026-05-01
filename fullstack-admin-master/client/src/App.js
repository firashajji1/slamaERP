import { Box, CssBaseline, ThemeProvider, Typography } from "@mui/material";
import { createTheme } from "@mui/material/styles";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import {
  useAnnulerCommandeVenteMutation,
  useAnnulerDevisVenteMutation,
  useAnnulerFactureVenteMutation,
  useCreateCommandeVenteMutation,
  useCreateDevisVenteMutation,
  useCreateFactureVenteMutation,
  useCreateLivraisonVenteMutation,
  useGetDetailCommandeVenteQuery,
  useGetDetailDevisVenteQuery,
  useGetDetailFactureVenteQuery,
  useGetDetailLivraisonVenteQuery,
  useGetCommandesVenteQuery,
  useGetDevisVenteQuery,
  useGetFacturesVenteQuery,
  useGetLivraisonsVenteQuery,
  useProfilQuery,
  useUpdateCommandeVenteMutation,
  useUpdateDevisVenteMutation,
  useUpdateFactureVenteMutation,
  useUpdateLivraisonVenteMutation,
  useValiderCommandeVenteMutation,
  useValiderDevisVenteMutation,
  useValiderFactureVenteMutation,
  useValiderLivraisonVenteMutation,
} from "state/api";
import { themeSettings } from "theme";
import Layout from "scenes/layout";
import Dashboard from "scenes/dashboard";
import ActionCenterPage from "scenes/action-center";
import CalendrierPage from "scenes/calendrier";
import Employes from "scenes/employes";
import Login from "scenes/login";
import MesTachesPage from "scenes/mes-taches";
import AdminItHome from "scenes/admin-it";
import CreationCompteModule from "scenes/admin-it/creation-compte-module";
import ChangerMotDePasse from "scenes/changer-mot-de-passe";
import JournalAuditPage from "scenes/journal-audit";
import ModulePlaceholderPage from "scenes/module-placeholder";
import ModulesMetiers from "scenes/modules-metiers";
import ArticlesPage from "scenes/articles";
import ArticlesImportPage from "scenes/articles/import";
import ArticleFormPage from "scenes/articles/form";
import FamillesArticlesPage from "scenes/articles/familles";
import FamilleArticleFormPage from "scenes/articles/familles/form";
import AchatsDashboardPage from "scenes/achats";
import FournisseursPage from "scenes/achats/fournisseurs";
import FournisseursImportPage from "scenes/achats/fournisseurs/import";
import FournisseurFormPage from "scenes/achats/fournisseurs/form";
import BonsCommandeAchatPage from "scenes/achats/commandes";
import BonCommandeAchatFormPage from "scenes/achats/commandes/form";
import BonCommandeAchatDetailPage from "scenes/achats/commandes/detail";
import BonsReceptionAchatPage from "scenes/achats/receptions";
import BonReceptionAchatFormPage from "scenes/achats/receptions/form";
import BonReceptionAchatDetailPage from "scenes/achats/receptions/detail";
import ProfilPage from "scenes/profil";
import ParametresPage from "scenes/parametres";
import RapportsPage from "scenes/rapports";
import EspaceRh from "scenes/rh";
import StockDashboard from "scenes/stock";
import StockMatieresPage from "scenes/stock/matieres";
import StockMouvementsPage from "scenes/stock/mouvements";
import StockPfPage from "scenes/stock/pf";
import StockPsfPage from "scenes/stock/psf";
import StockImportCataloguePage from "scenes/stock/import-catalogue";
import StockRecettesPage from "scenes/stock/recettes";
import StockTransformationsPage from "scenes/stock/transformations";
import RhAbsenceFormPage from "scenes/rh/absences/detail";
import RhAbsencesPage from "scenes/rh/absences";
import RhDepartementsPage from "scenes/rh/departements";
import RhEmployeFormPage from "scenes/rh/employes/detail";
import RhEmployesPage from "scenes/rh/employes";
import Utilisateurs from "scenes/utilisateurs";
import VentesDashboardPage from "scenes/ventes";
import ClientsVentePage from "scenes/ventes/clients";
import ClientVentePage from "scenes/ventes/clients/page";
import DocumentListPage from "scenes/ventes/document-list";
import DocumentPage from "scenes/ventes/document-page";
import AvoirsVentePage from "scenes/ventes/avoirs";
import EncaissementsVentePage from "scenes/ventes/encaissements";
import {
  changementMotDePasseObligatoire,
  peutAccederAdminIt,
  peutAccederRh,
  peutVoirActionCenter,
  peutVoirAdministration,
  peutVoirArticles,
  peutVoirAchats,
  peutVoirComptabilite,
  peutVoirDashboard,
  peutVoirEmployes,
  peutVoirJournalAudit,
  peutVoirModulesMetiers,
  peutVoirMesTaches,
  peutVoirRhAbsences,
  peutVoirRhDepartements,
  peutVoirRhEmployes,
  peutVoirParametres,
  peutVoirStock,
  peutVoirTravail,
  peutVoirUtilisateurs,
  peutVoirVentes,
  routeParDefaut,
  routeRepli,
} from "./security";

const DevisVenteListPage = () => (
  <DocumentListPage type="devis" useListQuery={useGetDevisVenteQuery} />
);

const DevisVentePage = () => (
  <DocumentPage
    type="devis"
    useDetailQuery={useGetDetailDevisVenteQuery}
    useCreateMutation={useCreateDevisVenteMutation}
    useUpdateMutation={useUpdateDevisVenteMutation}
    useValidateMutation={useValiderDevisVenteMutation}
    useCancelMutation={useAnnulerDevisVenteMutation}
  />
);

const CommandesVenteListPage = () => (
  <DocumentListPage type="commandes" useListQuery={useGetCommandesVenteQuery} />
);

const CommandeVentePage = () => (
  <DocumentPage
    type="commandes"
    useDetailQuery={useGetDetailCommandeVenteQuery}
    useCreateMutation={useCreateCommandeVenteMutation}
    useUpdateMutation={useUpdateCommandeVenteMutation}
    useValidateMutation={useValiderCommandeVenteMutation}
    useCancelMutation={useAnnulerCommandeVenteMutation}
  />
);

const LivraisonsVenteListPage = () => (
  <DocumentListPage type="livraisons" useListQuery={useGetLivraisonsVenteQuery} />
);

const LivraisonVentePage = () => (
  <DocumentPage
    type="livraisons"
    useDetailQuery={useGetDetailLivraisonVenteQuery}
    useCreateMutation={useCreateLivraisonVenteMutation}
    useUpdateMutation={useUpdateLivraisonVenteMutation}
    useValidateMutation={useValiderLivraisonVenteMutation}
    useCancelMutation={useNoopMutation}
  />
);

const FacturesVenteListPage = () => (
  <DocumentListPage type="factures" useListQuery={useGetFacturesVenteQuery} />
);

const FactureVentePage = () => (
  <DocumentPage
    type="factures"
    useDetailQuery={useGetDetailFactureVenteQuery}
    useCreateMutation={useCreateFactureVenteMutation}
    useUpdateMutation={useUpdateFactureVenteMutation}
    useValidateMutation={useValiderFactureVenteMutation}
    useCancelMutation={useAnnulerFactureVenteMutation}
  />
);

const PageChargement = () => (
  <Box minHeight="100vh" display="grid" placeItems="center" px={3}>
    <Typography variant="h5">Chargement de la session...</Typography>
  </Box>
);

const useNoopMutation = () => [null, { isLoading: false }];

function AppRoutes() {
  const location = useLocation();
  const estSurLogin = location.pathname === "/login";
  const { data: profil, isLoading, isFetching, isError } = useProfilQuery(undefined, {
    skip: estSurLogin,
  });

  const authEnCours = !estSurLogin && !profil && (isLoading || isFetching);
  const estConnecte = Boolean(profil) && !isError;
  const changementObligatoire = changementMotDePasseObligatoire(profil);
  const destinationParDefaut = routeParDefaut(profil);
  const destinationRepli = routeRepli(profil);

  if (authEnCours) {
    return <PageChargement />;
  }

  if (
    estConnecte &&
    changementObligatoire &&
    location.pathname !== "/changer-mot-de-passe"
  ) {
    return <Navigate to="/changer-mot-de-passe" replace />;
  }

  if (
    estConnecte &&
    !changementObligatoire &&
    location.pathname === "/changer-mot-de-passe"
  ) {
    return <Navigate to={destinationParDefaut} replace />;
  }

  const RouteAutorisee = ({ autorise, children }) =>
    autorise ? children : <Navigate to={destinationRepli} replace />;

  return (
    <Routes>
      <Route
        path="/login"
        element={estConnecte ? <Navigate to={destinationParDefaut} replace /> : <Login />}
      />
      <Route
        path="/changer-mot-de-passe"
        element={
          estConnecte ? <ChangerMotDePasse /> : <Navigate to="/login" replace />
        }
      />
      <Route
        element={
          estConnecte ? <Layout user={profil} /> : <Navigate to="/login" replace />
        }
      >
        <Route path="/" element={<Navigate to={destinationParDefaut} replace />} />
        <Route
          path="/dashboard"
          element={
            <RouteAutorisee autorise={peutVoirDashboard(profil)}>
              <Dashboard user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/action-center"
          element={
            <RouteAutorisee autorise={peutVoirActionCenter(profil)}>
              <ActionCenterPage user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/mes-taches"
          element={
            <RouteAutorisee autorise={peutVoirMesTaches(profil)}>
              <MesTachesPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/calendrier"
          element={
            <RouteAutorisee autorise={peutVoirDashboard(profil)}>
              <CalendrierPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rapports"
          element={
            <RouteAutorisee autorise={peutVoirDashboard(profil)}>
              <RapportsPage />
            </RouteAutorisee>
          }
        />
        <Route path="/profil" element={<ProfilPage />} />
        <Route
          path="/parametres"
          element={
            <RouteAutorisee autorise={peutVoirParametres(profil)}>
              <ParametresPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/admin-it"
          element={
            <RouteAutorisee autorise={peutVoirAdministration(profil)}>
              <AdminItHome user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/utilisateurs"
          element={
            <RouteAutorisee autorise={peutVoirUtilisateurs(profil)}>
              <Utilisateurs />
            </RouteAutorisee>
          }
        />
        <Route
          path="/employes"
          element={
            <RouteAutorisee autorise={peutVoirEmployes(profil)}>
              <Employes />
            </RouteAutorisee>
          }
        />
        <Route
          path="/modules-metiers"
          element={
            <RouteAutorisee autorise={peutVoirModulesMetiers(profil)}>
              <ModulesMetiers />
            </RouteAutorisee>
          }
        />
        <Route
          path="/admin-it/creation-compte-module"
          element={
            <RouteAutorisee autorise={peutAccederAdminIt(profil)}>
              <CreationCompteModule />
            </RouteAutorisee>
          }
        />
        <Route
          path="/admin-it/creation-compte-rh"
          element={
            <RouteAutorisee autorise={peutAccederAdminIt(profil)}>
              <Navigate to="/admin-it/creation-compte-module?module=RH" replace />
            </RouteAutorisee>
          }
        />
        <Route
          path="/journal-audit"
          element={
            <RouteAutorisee autorise={peutVoirJournalAudit(profil)}>
              <JournalAuditPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh"
          element={
            <RouteAutorisee autorise={peutAccederRh(profil)}>
              <EspaceRh user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh/employes"
          element={
            <RouteAutorisee autorise={peutVoirRhEmployes(profil)}>
              <RhEmployesPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh/employes/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirRhEmployes(profil)}>
              <RhEmployeFormPage mode="create" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh/employes/:id"
          element={
            <RouteAutorisee autorise={peutVoirRhEmployes(profil)}>
              <RhEmployeFormPage mode="edit" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh/absences"
          element={
            <RouteAutorisee autorise={peutVoirRhAbsences(profil)}>
              <RhAbsencesPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh/conges-maladie"
          element={
            <RouteAutorisee autorise={peutVoirRhAbsences(profil)}>
              <RhAbsencesPage
                defaultTypeAbsence="CONGE_MALADIE"
                title="Conges maladie RH"
                subtitle="Vue filtree sur les conges maladie et les arrets medicaux du module RH."
              />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh/absences/nouvelle"
          element={
            <RouteAutorisee autorise={peutVoirRhAbsences(profil)}>
              <RhAbsenceFormPage mode="create" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh/absences/:id"
          element={
            <RouteAutorisee autorise={peutVoirRhAbsences(profil)}>
              <RhAbsenceFormPage mode="edit" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/rh/departements"
          element={
            <RouteAutorisee autorise={peutVoirRhDepartements(profil)}>
              <RhDepartementsPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/stock"
          element={
            <RouteAutorisee autorise={peutVoirStock(profil)}>
              <StockDashboard />
            </RouteAutorisee>
          }
        />
        <Route
          path="/stock/matieres"
          element={
            <RouteAutorisee autorise={peutVoirStock(profil)}>
              <StockMatieresPage user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/stock/psf"
          element={
            <RouteAutorisee autorise={peutVoirStock(profil)}>
              <StockPsfPage user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/stock/pf"
          element={
            <RouteAutorisee autorise={peutVoirStock(profil)}>
              <StockPfPage user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/stock/mouvements"
          element={
            <RouteAutorisee autorise={peutVoirStock(profil)}>
              <StockMouvementsPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/stock/transformations"
          element={
            <RouteAutorisee autorise={peutVoirStock(profil)}>
              <StockTransformationsPage user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/stock/recettes"
          element={
            <RouteAutorisee autorise={peutVoirStock(profil)}>
              <StockRecettesPage user={profil} />
            </RouteAutorisee>
          }
        />
        <Route
          path="/stock/import-catalogue"
          element={
            <RouteAutorisee autorise={peutVoirStock(profil)}>
              <StockImportCataloguePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/articles/import"
          element={
            <RouteAutorisee autorise={peutVoirArticles(profil)}>
              <ArticlesImportPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/articles"
          element={
            <RouteAutorisee autorise={peutVoirArticles(profil)}>
              <ArticlesPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/articles/familles"
          element={
            <RouteAutorisee autorise={peutVoirArticles(profil)}>
              <FamillesArticlesPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/articles/familles/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirArticles(profil)}>
              <FamilleArticleFormPage mode="create" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/articles/familles/:code"
          element={
            <RouteAutorisee autorise={peutVoirArticles(profil)}>
              <FamilleArticleFormPage mode="edit" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/articles/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirArticles(profil)}>
              <ArticleFormPage mode="create" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/articles/:codeArticle"
          element={
            <RouteAutorisee autorise={peutVoirArticles(profil)}>
              <ArticleFormPage mode="edit" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <AchatsDashboardPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/fournisseurs"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <FournisseursPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/fournisseurs/import"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <FournisseursImportPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/fournisseurs/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <FournisseurFormPage mode="create" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/fournisseurs/:code"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <FournisseurFormPage mode="edit" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/commandes"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <BonsCommandeAchatPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/commandes/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <BonCommandeAchatFormPage mode="create" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/commandes/:numero"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <BonCommandeAchatDetailPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/commandes/:numero/modifier"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <BonCommandeAchatFormPage mode="edit" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/receptions"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <BonsReceptionAchatPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/receptions/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <BonReceptionAchatFormPage mode="create" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/receptions/:numero"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <BonReceptionAchatDetailPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/receptions/:numero/modifier"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <BonReceptionAchatFormPage mode="edit" />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/factures"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <ModulePlaceholderPage
                title="Factures fournisseurs"
                subtitle="Preparation de la couche facture achat rattachee aux receptions et a la comptabilite."
                status="A_VENIR"
                plannedFeatures={[
                  "Rattachement aux receptions fournisseur",
                  "Controle des montants et taxes achat",
                  "Preparation du lien vers comptabilite",
                ]}
              />
            </RouteAutorisee>
          }
        />
        <Route
          path="/achats/avoirs"
          element={
            <RouteAutorisee autorise={peutVoirAchats(profil)}>
              <ModulePlaceholderPage
                title="Avoirs achat"
                subtitle="Gestion future des retours fournisseurs et ajustements documentaires."
                status="A_VENIR"
                plannedFeatures={[
                  "Retours fournisseur",
                  "Ajustements documentaires achat",
                  "Traitement futur du lien avec stock et comptabilite",
                ]}
              />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <VentesDashboardPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/clients"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <ClientsVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/clients/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <ClientVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/clients/:codeClient"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <ClientVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/devis"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <DevisVenteListPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/devis/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <DevisVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/devis/:numero"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <DevisVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/commandes"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <CommandesVenteListPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/commandes/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <CommandeVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/commandes/:numero"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <CommandeVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/livraisons"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <LivraisonsVenteListPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/livraisons/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <LivraisonVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/livraisons/:numero"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <LivraisonVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/factures"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <FacturesVenteListPage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/factures/nouveau"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <FactureVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/factures/:numero"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <FactureVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/avoirs"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <AvoirsVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/ventes/encaissements"
          element={
            <RouteAutorisee autorise={peutVoirVentes(profil)}>
              <EncaissementsVentePage />
            </RouteAutorisee>
          }
        />
        <Route
          path="/comptabilite"
          element={
            <RouteAutorisee autorise={peutVoirComptabilite(profil)}>
              <ModulePlaceholderPage
                title="Comptabilite"
                subtitle="Pilotage comptable et tresorerie, organise comme module ERP autonome."
                status="A_VENIR"
                plannedFeatures={[
                  "Vue d'ensemble comptable",
                  "Organisation des journaux et ecritures",
                  "Consolidation des flux achats et ventes",
                ]}
              />
            </RouteAutorisee>
          }
        />
        <Route
          path="/comptabilite/ecritures"
          element={
            <RouteAutorisee autorise={peutVoirComptabilite(profil)}>
              <ModulePlaceholderPage
                title="Ecritures comptables"
                subtitle="Preparation des journaux et des ecritures avec navigation deja structuree."
                status="A_VENIR"
                plannedFeatures={[
                  "Journaux comptables",
                  "Saisie et consultation des ecritures",
                  "Traitement des pieces justificatives",
                ]}
              />
            </RouteAutorisee>
          }
        />
        <Route
          path="/comptabilite/tresorerie"
          element={
            <RouteAutorisee autorise={peutVoirComptabilite(profil)}>
              <ModulePlaceholderPage
                title="Tresorerie"
                subtitle="Vue reservee au module comptabilite pour le suivi des flux de liquidite."
                status="A_VENIR"
                plannedFeatures={[
                  "Suivi des encaissements et decaissements",
                  "Vision bancaire et liquidites",
                  "Rapprochement futur avec ventes et achats",
                ]}
              />
            </RouteAutorisee>
          }
        />
        <Route
          path="/comptabilite/factures"
          element={
            <RouteAutorisee autorise={peutVoirComptabilite(profil)}>
              <ModulePlaceholderPage
                title="Factures comptables"
                subtitle="Consolidation future des flux factures dans l'espace comptable."
                status="A_VENIR"
                plannedFeatures={[
                  "Consolidation achats et ventes",
                  "Vision transversale des factures",
                  "Preparation du lettrage comptable",
                ]}
              />
            </RouteAutorisee>
          }
        />
        <Route
          path="/comptabilite/rapprochements"
          element={
            <RouteAutorisee autorise={peutVoirComptabilite(profil)}>
              <ModulePlaceholderPage
                title="Rapprochements"
                subtitle="Structure d'accueil pour les rapprochements et controles comptables."
                status="A_VENIR"
                plannedFeatures={[
                  "Rapprochements bancaires",
                  "Controles comptables",
                  "Verification des ecarts documentaires",
                ]}
              />
            </RouteAutorisee>
          }
        />
        <Route
          path="/travail"
          element={
            <RouteAutorisee autorise={peutVoirTravail(profil)}>
              <ModulePlaceholderPage
                title="Travail"
                subtitle="Organisation des operations, taches et execution."
                status="A_VENIR"
                plannedFeatures={[
                  "Suivi des operations",
                  "Execution terrain ou atelier",
                  "Vue de coordination des taches",
                ]}
              />
            </RouteAutorisee>
          }
        />
      </Route>
      <Route
        path="*"
        element={<Navigate to={estConnecte ? destinationRepli : "/login"} replace />}
      />
    </Routes>
  );
}

function App() {
  const mode = useSelector((state) => state.global.mode);
  const theme = useMemo(() => createTheme(themeSettings(mode)), [mode]);

  return (
    <div className="app">
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <AppRoutes />
        </ThemeProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
