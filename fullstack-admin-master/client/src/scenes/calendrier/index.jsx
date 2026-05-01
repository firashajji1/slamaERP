import React from "react";
import { Alert, Grid, Typography } from "@mui/material";
import PageCard from "components/PageCard";
import PageView from "components/PageView";

const CalendrierPage = () => (
  <PageView
    title="Calendrier ERP"
    subtitle="Base propre pour consolider absences RH, receptions prevues, livraisons et echeances futures."
  >
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <PageCard>
          <Typography variant="h5" fontWeight={700} mb={2}>
            Sources prevues
          </Typography>
          <Alert severity="info">
            Absences RH, receptions prevues et livraisons seront affichées ici dès que les points d'entree calendrier seront exposes par les APIs metier.
          </Alert>
        </PageCard>
      </Grid>
      <Grid item xs={12} md={6}>
        <PageCard>
          <Typography variant="h5" fontWeight={700} mb={2}>
            Etat actuel
          </Typography>
          <Alert severity="warning">
            Placeholder propre sans donnees trompeuses. Aucun mock calendrier n'a ete ajoute.
          </Alert>
        </PageCard>
      </Grid>
    </Grid>
  </PageView>
);

export default CalendrierPage;
