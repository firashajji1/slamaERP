import React, { useMemo } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import {
  AssignmentTurnedInOutlined,
  CalendarMonthOutlined,
  CorporateFareOutlined,
  MedicalServicesOutlined,
  PersonOutlineOutlined,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";
import MonProfilCard from "components/MonProfilCard";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import {
  useGetDepartementsQuery,
  useGetEmployesQuery,
  useGetRhAbsencesQuery,
} from "state/api";
import {
  absenceStatusLabel,
  absenceTypeLabel,
  employeeStatusLabel,
  formatDate,
} from "./constants";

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

const QuickLink = ({ to, title, description }) => (
  <Button
    component={RouterLink}
    to={to}
    variant="contained"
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

const EspaceRh = ({ user, variant = "page" }) => {
  const {
    data: derniersEmployesData,
    isLoading: employesLoading,
    isError: employesError,
  } = useGetEmployesQuery({ page: 1, limite: 5, recherche: "" });
  const {
    data: dernieresAbsencesData,
    isLoading: absencesLoading,
    isError: absencesError,
  } = useGetRhAbsencesQuery({ page: 1, limite: 5, recherche: "" });
  const { data: employesActifsData } = useGetEmployesQuery({
    page: 1,
    limite: 1,
    recherche: "",
    statutEmploye: "ACTIF",
  });
  const { data: employesEnCongeData } = useGetEmployesQuery({
    page: 1,
    limite: 1,
    recherche: "",
    statutEmploye: "EN_CONGE",
  });
  const { data: absencesEnAttenteData } = useGetRhAbsencesQuery({
    page: 1,
    limite: 1,
    recherche: "",
    statut: "EN_ATTENTE",
  });
  const { data: congesMaladieData } = useGetRhAbsencesQuery({
    page: 1,
    limite: 1,
    recherche: "",
    typeAbsence: "CONGE_MALADIE",
  });
  const { data: departementsData } = useGetDepartementsQuery({
    page: 1,
    limite: 1,
    recherche: "",
  });

  const employes = derniersEmployesData?.items ?? [];
  const absences = dernieresAbsencesData?.items ?? [];

  const stats = useMemo(
    () => ({
      totalEmployes: derniersEmployesData?.total ?? 0,
      actifs: employesActifsData?.total ?? 0,
      enConge: employesEnCongeData?.total ?? 0,
      congesMaladie: congesMaladieData?.total ?? 0,
      enAttente: absencesEnAttenteData?.total ?? 0,
      departements: departementsData?.total ?? 0,
    }),
    [
      absencesEnAttenteData?.total,
      congesMaladieData?.total,
      departementsData?.total,
      derniersEmployesData?.total,
      employesActifsData?.total,
      employesEnCongeData?.total,
    ]
  );

  const titre = variant === "dashboard" ? "Dashboard RH" : "Espace RH";
  const sousTitre =
    variant === "dashboard"
      ? "Pilotage RH recentre sur les employes, les absences et les conges maladie."
      : "Administration RH complete dans le frontend principal, sans exposition des ecrans non RH.";

  return (
    <PageView
      title={titre}
      subtitle={sousTitre}
      actions={
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <Button component={RouterLink} to="/rh/employes/nouveau" variant="outlined" color="secondary">
            Ajouter un employe
          </Button>
          <Button component={RouterLink} to="/rh/absences/nouvelle" variant="contained" color="secondary">
            Declarer une absence
          </Button>
        </Stack>
      }
    >
      <Grid container spacing={3}>
        <Grid item xs={12} md={3}>
          <MetricCard
            title="Employes"
            value={employesLoading ? "..." : stats.totalEmployes}
            subtitle="Referentiel RH disponible"
            icon={AssignmentTurnedInOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <MetricCard
            title="Employes actifs"
            value={employesLoading ? "..." : stats.actifs}
            subtitle="Collaborateurs en activite"
            icon={PersonOutlineOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <MetricCard
            title="Absences en attente"
            value={absencesLoading ? "..." : stats.enAttente}
            subtitle="Demandes a traiter"
            icon={CalendarMonthOutlined}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <MetricCard
            title="Conges maladie"
            value={absencesLoading ? "..." : stats.congesMaladie}
            subtitle="Entrees maladie enregistrees"
            icon={MedicalServicesOutlined}
          />
        </Grid>

        <Grid item xs={12} md={7}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Priorites RH
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/rh/employes"
                  title="Gestion des employes"
                  description="Recherche, edition, ajout, statut, coordonnees et rattachements."
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/rh/absences"
                  title="Gestion des absences"
                  description="Absences simples, conges maladie, filtres et suivi des statuts."
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/rh/departements"
                  title="Departements RH"
                  description={`Structure RH et maintenance des ${stats.departements} departement(s).`}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/profil"
                  title="Mon profil"
                  description="Coordonnees personnelles et informations self-service."
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/rh/absences/nouvelle"
                  title="Nouveau conge maladie"
                  description="Saisie rapide d'un arret ou d'une absence employee."
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <QuickLink
                  to="/rh/departements"
                  title="Structure RH"
                  description="Creation et nettoyage des departements sans casser les rattachements employes."
                />
              </Grid>
            </Grid>
          </PageCard>
        </Grid>

        <Grid item xs={12} md={5}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Profil RH connecte
            </Typography>
            <Stack spacing={1.25}>
              <Typography fontWeight={600}>
                {[user?.prenom, user?.nom].filter(Boolean).join(" ") || "Utilisateur RH"}
              </Typography>
              <Typography color="text.secondary">{user?.email || "-"}</Typography>
              <Typography color="text.secondary">
                Roles modules: {(user?.rolesModules ?? []).map((item) => `${item.module} - ${item.role}`).join(", ") || "-"}
              </Typography>
              <Typography color="text.secondary">
                Cette vue masque totalement les menus non RH et les ecrans d'administration IT.
              </Typography>
              <Chip
                icon={<CorporateFareOutlined />}
                label={`${stats.departements} departement(s) actifs`}
                variant="outlined"
                color="secondary"
              />
              {employesError || absencesError ? (
                <Alert severity="warning">
                  Certaines donnees RH n'ont pas pu etre chargees. Les ecrans de travail restent accessibles.
                </Alert>
              ) : null}
            </Stack>
          </PageCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Derniers employes
            </Typography>
            {employesLoading ? (
              <CircularProgress />
            ) : employes.length === 0 ? (
              <Alert severity="info">Aucun employe disponible.</Alert>
            ) : (
              <Stack spacing={1.5}>
                {employes.map((employe) => (
                  <Stack
                    key={employe.id}
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    spacing={1}
                    sx={{ borderBottom: "1px solid", borderColor: "divider", pb: 1.5 }}
                  >
                    <Box>
                      <Typography fontWeight={700}>
                        {[employe.prenom, employe.nom].filter(Boolean).join(" ")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {employe.poste || "-"} • {employe.departement?.nom || "Sans departement"}
                      </Typography>
                    </Box>
                    <Chip label={employeeStatusLabel(employe.statutEmploye)} color="secondary" variant="outlined" />
                  </Stack>
                ))}
              </Stack>
            )}
          </PageCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <PageCard sx={{ height: "100%" }}>
            <Typography variant="h5" fontWeight="bold" mb={2}>
              Dernieres absences
            </Typography>
            {absencesLoading ? (
              <CircularProgress />
            ) : absences.length === 0 ? (
              <Alert severity="info">Aucune absence enregistree.</Alert>
            ) : (
              <Stack spacing={1.5}>
                {absences.map((absence) => (
                  <Box
                    key={absence.id}
                    sx={{ borderBottom: "1px solid", borderColor: "divider", pb: 1.5 }}
                  >
                    <Stack direction="row" justifyContent="space-between" spacing={1} mb={0.5}>
                      <Typography fontWeight={700}>
                        {[absence.employe?.prenom, absence.employe?.nom].filter(Boolean).join(" ")}
                      </Typography>
                      <Chip label={absenceStatusLabel(absence.statut)} size="small" color="secondary" />
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {absenceTypeLabel(absence.typeAbsence)} • {formatDate(absence.dateDebut)} au {formatDate(absence.dateFin)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {absence.motif}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            )}
          </PageCard>
        </Grid>

        <Grid item xs={12}>
          <MonProfilCard
            title="Mon profil RH"
            subtitle="Consultation et mise a jour des informations personnelles du compte RH connecte."
          />
        </Grid>
      </Grid>
    </PageView>
  );
};

export default EspaceRh;
