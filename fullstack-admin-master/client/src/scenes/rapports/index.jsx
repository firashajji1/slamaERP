import React from "react";
import { Alert, Grid, Stack, Typography } from "@mui/material";
import ModuleStatusChip from "components/ModuleStatusChip";
import PageCard from "components/PageCard";
import PageView from "components/PageView";

const rapportItems = [
  "Rapport stock",
  "Rapport achats",
  "Rapport RH",
  "Rapport articles",
  "Rapport audit",
];

const RapportsPage = () => (
  <PageView
    title="Rapports"
    subtitle="Socle frontend pour centraliser les rapports ERP avec filtres et exports CSV/PDF."
  >
    <Grid container spacing={3}>
      <Grid item xs={12} lg={7}>
        <PageCard>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={1}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", sm: "center" }}
            mb={2}
          >
            <Typography variant="h5" fontWeight={700}>
              Rapports prepares
            </Typography>
            <ModuleStatusChip status="PARTIEL" variant="outlined" />
          </Stack>
          <Stack spacing={1.25}>
            {rapportItems.map((item) => (
              <Alert key={item} severity="info">{item}</Alert>
            ))}
          </Stack>
        </PageCard>
      </Grid>
      <Grid item xs={12} lg={5}>
        <PageCard>
          <Typography variant="h5" fontWeight={700} mb={2}>
            Etat actuel
          </Typography>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Module en construction partielle. Les rapports consolides attendent
            encore des endpoints backend dedies pour eviter des agregations
            trompeuses cote frontend.
          </Alert>
          <Typography variant="body2" color="text.secondary">
            Aucune statistique globale n'est affichee ici tant que les donnees
            ne sont pas consolidees de facon fiable.
          </Typography>
        </PageCard>
      </Grid>
    </Grid>
  </PageView>
);

export default RapportsPage;
