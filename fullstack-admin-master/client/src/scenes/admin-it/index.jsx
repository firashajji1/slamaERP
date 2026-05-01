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
  GroupOutlined,
  PeopleAltOutlined,
  ReceiptLongOutlined,
  SettingsSuggestOutlined,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useGetAffectationsModulesQuery,
  useGetEmployesQuery,
  useGetJournalAuditQuery,
  useGetModulesMetiersQuery,
  useGetRolesModulesQuery,
  useGetUtilisateursQuery,
} from "state/api";
import { estSuperAdmin, peutVoirJournalAudit } from "security";

const StatCard = ({ title, value, subtitle, icon: Icon }) => (
  <PageCard sx={{ height: "100%" }}>
    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
      <Box>
        <Typography variant="overline" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h3" fontWeight={700} mt={0.5}>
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

const QuickLink = ({ to, title, description, icon: Icon }) => (
  <Button
    component={RouterLink}
    to={to}
    variant="outlined"
    color="secondary"
    fullWidth
    sx={{ justifyContent: "flex-start", minHeight: 90, textAlign: "left", p: 2 }}
  >
    <Stack direction="row" spacing={1.5} alignItems="flex-start">
      <Icon />
      <Box>
        <Typography fontWeight={700}>{title}</Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </Box>
    </Stack>
  </Button>
);

const AdminItHome = ({ user }) => {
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
  const { data: rolesModules = [] } = useGetRolesModulesQuery();
  const { data: affectationsModules = [] } = useGetAffectationsModulesQuery();
  const {
    data: journalAudit = [],
    isError: journalAuditError,
  } = useGetJournalAuditQuery(
    { page: 1, limite: 6, recherche: "" },
    { skip: !peutVoirJournalAudit(user) }
  );

  const stats = useMemo(
    () => ({
      utilisateurs: utilisateursData?.total ?? utilisateursData?.donnees?.length ?? 0,
      employes: employesData?.total ?? employesData?.items?.length ?? 0,
      modulesActifs: (modulesData?.items ?? []).filter((item) => item.actif).length,
      rolesModules: rolesModules.length,
      affectationsActives: affectationsModules.filter((item) => item.actif).length,
    }),
    [affectationsModules, employesData?.items?.length, employesData?.total, modulesData?.items, rolesModules.length, utilisateursData?.donnees?.length, utilisateursData?.total]
  );

  const titre = estSuperAdmin(user) ? "Administration centrale" : "Console Admin IT";
  const sousTitre = estSuperAdmin(user)
    ? "Espace d'orchestration des comptes, roles modules et journaux de supervision."
    : "Administration technique, creation de responsables metier et suivi des affectations.";

  return (
    <PageView title={titre} subtitle={sousTitre}>
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Utilisateurs"
            value={stats.utilisateurs}
            subtitle="Comptes visibles par l'administration"
            icon={GroupOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Employes"
            value={stats.employes}
            subtitle="Referentiel rattache au SI"
            icon={PeopleAltOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Modules actifs"
            value={stats.modulesActifs}
            subtitle="Perimetre ERP operationnel"
            icon={SettingsSuggestOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Affectations"
            value={stats.affectationsActives}
            subtitle={`${stats.rolesModules} role(s) module disponibles`}
            icon={ReceiptLongOutlined}
          />
        </Grid>

        <Grid item xs={12} lg={7}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Actions rapides
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/utilisateurs"
                  title="Utilisateurs"
                  description="Superviser comptes, statuts et roles globaux."
                  icon={GroupOutlined}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/admin-it/creation-compte-module"
                  title="Creation compte module"
                  description="Creer un responsable RH, Stock, Achat, Vente ou Comptabilite."
                  icon={PeopleAltOutlined}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/modules-metiers"
                  title="Modules metiers"
                  description="Visualiser le catalogue ERP et les roles rattaches."
                  icon={SettingsSuggestOutlined}
                />
              </Grid>
              {peutVoirJournalAudit(user) ? (
                <Grid item xs={12} md={6}>
                  <QuickLink
                    to="/journal-audit"
                    title="Journal d'audit"
                    description="Consulter les actions sensibles et le provisionnement."
                    icon={ReceiptLongOutlined}
                  />
                </Grid>
              ) : null}
            </Grid>
          </PageCard>
        </Grid>

        <Grid item xs={12} lg={5}>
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
                  <Chip key={`${role.module}-${role.codeRole || role.role}`} label={`${role.module}`} size="small" />
                ))}
              </Stack>
              <Typography color="text.secondary">
                Les sous-ecrans d'administration sont regroupes ici pour garder une sidebar principale legere.
              </Typography>
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Dernieres affectations module
            </Typography>
            {affectationsModules.length === 0 ? (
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

        <Grid item xs={12} md={6}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Journal recent
            </Typography>
            {journalAuditError ? (
              <Alert severity="warning">
                Le journal d'audit n'est pas accessible avec cette session.
              </Alert>
            ) : journalAudit.length === 0 ? (
              <Alert severity="info">Aucune entree d'audit recente.</Alert>
            ) : (
              <Stack spacing={1.25}>
                {journalAudit.map((item) => (
                  <Box
                    key={item.id}
                    sx={{ borderBottom: "1px solid", borderColor: "divider", pb: 1.25 }}
                  >
                    <Typography fontWeight={700}>{item.action}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {item.ressource} | {new Date(item.creeLe).toLocaleString()}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </PageCard>
        </Grid>
      </Grid>
    </PageView>
  );
};

export default AdminItHome;
