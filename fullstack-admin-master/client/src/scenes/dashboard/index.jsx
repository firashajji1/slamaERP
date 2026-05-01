import React, { useMemo } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import {
  AssignmentTurnedInOutlined,
  GroupOutlined,
  HubOutlined,
  Inventory2Outlined,
  SecurityOutlined,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import ModuleStatusChip from "components/ModuleStatusChip";
import EspaceRh from "scenes/rh";
import {
  useGetAffectationsModulesQuery,
  useGetEmployesQuery,
  useGetJournalAuditQuery,
  useGetMatieresStockQuery,
  useGetModulesMetiersQuery,
  useGetPfStockQuery,
  useGetPsfStockQuery,
  useGetStockMouvementsQuery,
  useGetUtilisateursQuery,
} from "state/api";
import {
  estAdminIt,
  estSuperAdmin,
  peutVoirAchats,
  peutVoirArticles,
  peutVoirComptabilite,
  peutVoirRh,
  peutVoirStock,
  peutVoirVentes,
  typeDashboard,
} from "../../security";
import { navigationItems } from "../../navigation";

const MetricCard = ({ title, value, subtitle, icon: Icon }) => (
  <PageCard sx={{ height: "100%" }}>
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
      <Box>
        <Typography variant="overline" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h3" fontWeight="bold" mt={0.5}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={1}>
          {subtitle}
        </Typography>
      </Box>
      <Icon color="secondary" />
    </Stack>
  </PageCard>
);

const QuickLink = ({ to, title, description, variant = "contained" }) => (
  <Button
    component={RouterLink}
    to={to}
    variant={variant}
    color="secondary"
    fullWidth
    sx={{ justifyContent: "flex-start", minHeight: 88, textAlign: "left", p: 2 }}
  >
    <Stack alignItems="flex-start" spacing={0.5}>
      <Typography fontWeight={700}>{title}</Typography>
      <Typography variant="body2" sx={{ opacity: 0.9 }}>
        {description}
      </Typography>
    </Stack>
  </Button>
);

const AuditFeed = ({ entries, emptyMessage }) => (
  <Stack spacing={1.25}>
    {entries.length === 0 ? (
      <Alert severity="info">{emptyMessage}</Alert>
    ) : (
      entries.map((entry) => (
        <Box
          key={entry.id}
          sx={{ borderBottom: "1px solid", borderColor: "divider", pb: 1.25 }}
        >
          <Typography fontWeight={700}>{entry.action}</Typography>
          <Typography variant="body2" color="text.secondary">
            {entry.ressource} | {new Date(entry.creeLe).toLocaleString()}
          </Typography>
        </Box>
      ))
    )}
  </Stack>
);

const DashboardAdmin = ({ user, variant }) => {
  const { data: utilisateursData } = useGetUtilisateursQuery({
    page: 1,
    limite: 100,
    recherche: "",
  });
  const { data: employesData } = useGetEmployesQuery({
    page: 1,
    limite: 100,
    recherche: "",
  });
  const { data: modulesData } = useGetModulesMetiersQuery({
    page: 1,
    limite: 100,
    recherche: "",
  });
  const { data: affectationsModules = [] } = useGetAffectationsModulesQuery();
  const { data: journalAudit = [] } = useGetJournalAuditQuery({
    page: 1,
    limite: 6,
    recherche: "",
  });
  const { data: matieresData } = useGetMatieresStockQuery(
    { page: 1, limite: 1, recherche: "" },
    { skip: variant !== "super_admin" }
  );
  const { data: psfData } = useGetPsfStockQuery(
    { page: 1, limite: 1, recherche: "" },
    { skip: variant !== "super_admin" }
  );
  const { data: pfData } = useGetPfStockQuery(
    { page: 1, limite: 1, recherche: "" },
    { skip: variant !== "super_admin" }
  );
  const { data: mouvementsData = { items: [] } } = useGetStockMouvementsQuery(
    { page: 1, limite: 5, recherche: "" },
    { skip: variant !== "super_admin" }
  );

  const stats = useMemo(() => {
    const utilisateurs = utilisateursData?.donnees ?? [];

    return {
      utilisateurs: utilisateursData?.total ?? utilisateurs.length,
      employes: employesData?.total ?? employesData?.items?.length ?? 0,
      modulesActifs: (modulesData?.items ?? []).filter((item) => item.actif).length,
      affectationsActives: affectationsModules.filter((item) => item.actif).length,
      journalRecent: journalAudit.length,
      stockGlobal:
        (matieresData?.total ?? 0) + (psfData?.total ?? 0) + (pfData?.total ?? 0),
      comptesSensibles: utilisateurs.filter((utilisateur) =>
        (utilisateur.affectationsRoleGlobal ?? []).some((affectation) =>
          ["SUPER_ADMIN", "ADMIN_IT"].includes(affectation?.roleGlobal?.code)
        )
      ).length,
    };
  }, [
    affectationsModules,
    employesData?.items?.length,
    employesData?.total,
    journalAudit.length,
    matieresData?.total,
    modulesData?.items,
    pfData?.total,
    psfData?.total,
    utilisateursData?.donnees,
    utilisateursData?.total,
  ]);

  const titre =
    variant === "super_admin" ? "Dashboard Super Admin" : "Dashboard Admin IT";
  const sousTitre =
    variant === "super_admin"
      ? "Vision globale de SlamaERP, des modules actifs et des derniers evenements de pilotage."
      : "Pilotage technique des comptes, roles modules et journaux d'administration.";

  const liens =
    variant === "super_admin"
      ? [
          { to: "/action-center", title: "Action Center", description: "Centraliser les alertes et validations prioritaires.", variant: "contained" },
          { to: "/admin-it/creation-compte-module", title: "Creation compte module", description: "Provisionner un nouveau responsable metier.", variant: "contained" },
          { to: "/admin-it", title: "Administration", description: "Ouvrir la console comptes, affectations et audit.", variant: "outlined" },
          { to: "/stock", title: "Stock", description: "Acceder au module stock et a ses sous-pages.", variant: "outlined" },
          { to: "/achats", title: "Achats", description: "Verifier l'approvisionnement et les documents achat.", variant: "outlined" },
          { to: "/articles", title: "Articles", description: "Consulter le referentiel commercial central.", variant: "outlined" },
          { to: "/rh", title: "RH", description: "Ouvrir le cockpit RH et ses priorites.", variant: "outlined" },
        ]
      : [
          { to: "/action-center", title: "Action Center", description: "Regrouper les priorites transverses visibles par votre session.", variant: "contained" },
          { to: "/admin-it", title: "Console Administration", description: "Centraliser comptes, modules et affectations.", variant: "contained" },
          { to: "/utilisateurs", title: "Utilisateurs", description: "Superviser les comptes et les statuts.", variant: "outlined" },
          { to: "/admin-it/creation-compte-module", title: "Creation compte responsable", description: "Creer un responsable RH, Stock, Achat, Vente ou Compta.", variant: "outlined" },
          { to: "/modules-metiers", title: "Modules metiers", description: "Lister les modules actifs et leurs roles.", variant: "outlined" },
          { to: "/journal-audit", title: "Journal d'audit", description: "Suivre les actions sensibles et le provisioning.", variant: "outlined" },
        ];

  return (
    <PageView title={titre} subtitle={sousTitre}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <MetricCard
            title="Utilisateurs"
            value={stats.utilisateurs}
            subtitle="Comptes visibles dans l'ERP"
            icon={GroupOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <MetricCard
            title="Employes"
            value={stats.employes}
            subtitle="Referentiel humain synchronise"
            icon={AssignmentTurnedInOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <MetricCard
            title={variant === "super_admin" ? "Modules actifs" : "Affectations actives"}
            value={variant === "super_admin" ? stats.modulesActifs : stats.affectationsActives}
            subtitle={
              variant === "super_admin"
                ? "Couverture fonctionnelle exploitable"
                : "Utilisateurs relies a un module metier"
            }
            icon={HubOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <MetricCard
            title={variant === "super_admin" ? "Stock global" : "Comptes sensibles"}
            value={variant === "super_admin" ? stats.stockGlobal : stats.comptesSensibles}
            subtitle={
              variant === "super_admin"
                ? "Matieres, PSF et PF suivis"
                : "Super Admin et Admin IT visibles"
            }
            icon={variant === "super_admin" ? Inventory2Outlined : SecurityOutlined}
          />
        </Grid>

        <Grid item xs={12} lg={8}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Acces rapides
            </Typography>
            <Grid container spacing={2}>
              {liens.map((lien) => (
                <Grid item xs={12} md={6} key={lien.to}>
                  <QuickLink
                    to={lien.to}
                    title={lien.title}
                    description={lien.description}
                    variant={lien.variant}
                  />
                </Grid>
              ))}
            </Grid>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={4}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Session connectee
            </Typography>
            <Stack spacing={1.25}>
              <Typography fontWeight={700}>
                {[user?.prenom, user?.nom].filter(Boolean).join(" ") || "Administrateur"}
              </Typography>
              <Typography color="text.secondary">{user?.email || "-"}</Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {(user?.rolesGlobaux ?? []).map((role) => (
                  <Chip key={role} label={role} size="small" color="secondary" variant="outlined" />
                ))}
                {(user?.rolesModules ?? []).map((role) => (
                  <Chip key={`${role.module}-${role.codeRole || role.role}`} label={role.module} size="small" />
                ))}
              </Stack>
              <Typography color="text.secondary">
                {variant === "super_admin"
                  ? "Ce dashboard garde une vue executive de tous les grands modules."
                  : "Cette vue se concentre sur la gouvernance applicative et les comptes."}
              </Typography>
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Dernieres actions
            </Typography>
            <AuditFeed
              entries={journalAudit}
              emptyMessage="Aucune action d'audit recente."
            />
          </PageCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              {variant === "super_admin" ? "Modules surveilles" : "Affectations recentes"}
            </Typography>
            {variant === "super_admin" ? (
              <Stack spacing={1.25}>
                {(modulesData?.items ?? []).slice(0, 6).map((moduleMetier) => (
                  <Stack
                    key={moduleMetier.id}
                    direction="row"
                    justifyContent="space-between"
                    sx={{ borderBottom: "1px solid", borderColor: "divider", pb: 1 }}
                  >
                    <Box>
                      <Typography fontWeight={700}>{moduleMetier.nom}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {moduleMetier.codeModule}
                      </Typography>
                    </Box>
                    <Chip label={moduleMetier.statut || "N/A"} size="small" color="secondary" variant="outlined" />
                  </Stack>
                ))}
              </Stack>
            ) : affectationsModules.length === 0 ? (
              <Alert severity="info">Aucune affectation module disponible.</Alert>
            ) : (
              <Stack spacing={1.25}>
                {affectationsModules.slice(0, 6).map((item) => (
                  <Box
                    key={item.id}
                    sx={{ borderBottom: "1px solid", borderColor: "divider", pb: 1.25 }}
                  >
                    <Typography fontWeight={700}>
                      {[item.utilisateur?.prenom, item.utilisateur?.nom].filter(Boolean).join(" ") || item.utilisateur?.email || "Utilisateur"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.moduleMetier?.nom || item.moduleMetier?.codeModule} | {item.roleModule?.code || item.roleModule?.nom || "Sans role"}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </PageCard>
        </Grid>

        {variant === "super_admin" ? (
          <Grid item xs={12}>
            <PageCard>
              <Typography variant="h5" fontWeight="bold" mb={2}>
                Resume stock global
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Typography fontWeight={700}>Matieres premieres</Typography>
                  <Typography color="text.secondary">{matieresData?.total ?? 0} reference(s)</Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography fontWeight={700}>PSF</Typography>
                  <Typography color="text.secondary">{psfData?.total ?? 0} reference(s)</Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography fontWeight={700}>PF</Typography>
                  <Typography color="text.secondary">{pfData?.total ?? 0} reference(s)</Typography>
                </Grid>
              </Grid>
              <Stack spacing={1.25} mt={3}>
                <Typography fontWeight={700}>Derniers mouvements visibles</Typography>
                {mouvementsData.items?.length ? (
                  mouvementsData.items.map((item) => (
                    <Box
                      key={item.id}
                      sx={{ borderBottom: "1px solid", borderColor: "divider", pb: 1.25 }}
                    >
                      <Typography fontWeight={700}>{item.codeElement}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.typeMouvement} | {item.typeElement} | {new Date(item.creeLe).toLocaleString()}
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Alert severity="info">Aucun mouvement stock recent.</Alert>
                )}
              </Stack>
            </PageCard>
          </Grid>
        ) : null}
      </Grid>
    </PageView>
  );
};

const DashboardRh = ({ user }) => <EspaceRh user={user} variant="dashboard" />;

const DashboardStandard = ({ user }) => {
  const modulesAccessibles = [
    peutVoirRh(user) ? { to: "/rh", label: "RH" } : null,
    peutVoirStock(user) ? { to: "/stock", label: "Stock" } : null,
    peutVoirAchats(user) ? { to: "/achats", label: "Achats" } : null,
    peutVoirArticles(user) ? { to: "/articles", label: "Articles" } : null,
    peutVoirVentes(user) ? { to: "/ventes", label: "Ventes" } : null,
    peutVoirComptabilite(user)
      ? { to: "/comptabilite", label: "Comptabilite" }
      : null,
  ].filter(Boolean);

  const modulesAvecStatut = modulesAccessibles.map((item) => {
    const navigationItem = navigationItems.find(
      (navigationEntry) => navigationEntry.path === item.to
    );

    return {
      ...item,
      statutModule: navigationItem?.statutModule ?? "PARTIEL",
    };
  });

  return (
    <PageView title="Dashboard" subtitle="Point d'entree securise de SlamaERP selon votre profil.">
      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Profil connecte
            </Typography>
            <Stack spacing={1}>
              <Typography>
                <strong>Nom :</strong> {[user?.prenom, user?.nom].filter(Boolean).join(" ")}
              </Typography>
              <Typography>
                <strong>Email :</strong> {user?.email}
              </Typography>
              <Typography>
                <strong>Identifiant :</strong> {user?.nomUtilisateur}
              </Typography>
            </Stack>
          </PageCard>
        </Grid>
        <Grid item xs={12} md={5}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Acces disponibles
            </Typography>
            {modulesAvecStatut.length === 0 ? (
              <Alert severity="info">Aucun module supplementaire visible pour cette session.</Alert>
            ) : (
              <Stack spacing={1.25}>
                {modulesAvecStatut.map((item) => (
                  <Button
                    key={item.to}
                    component={RouterLink}
                    to={item.to}
                    variant="outlined"
                    color="secondary"
                    sx={{ justifyContent: "space-between" }}
                  >
                    <span>Ouvrir {item.label}</span>
                    <ModuleStatusChip
                      status={item.statutModule}
                      size="small"
                      variant="outlined"
                    />
                  </Button>
                ))}
              </Stack>
            )}
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

const Dashboard = ({ user }) => {
  const type = typeDashboard(user);

  if (type === "super_admin" || estSuperAdmin(user)) {
    return <DashboardAdmin user={user} variant="super_admin" />;
  }

  if (type === "admin_it" || estAdminIt(user)) {
    return <DashboardAdmin user={user} variant="admin_it" />;
  }

  if (type === "rh") {
    return <DashboardRh user={user} />;
  }

  return <DashboardStandard user={user} />;
};

export default Dashboard;
