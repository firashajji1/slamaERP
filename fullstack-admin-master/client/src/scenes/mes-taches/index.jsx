import React, { useMemo, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import PageCard from "components/PageCard";
import PageView from "components/PageView";
import { useGetMesTachesQuery } from "state/api";

const MesTachesPage = () => {
  const navigate = useNavigate();
  const [priority, setPriority] = useState("Toutes");
  const tachesQuery = useGetMesTachesQuery();

  const rows = useMemo(() => {
    const items = tachesQuery.data?.items ?? [];
    return priority === "Toutes" ? items : items.filter((item) => item.priorite === priority.toUpperCase());
  }, [priority, tachesQuery.data]);

  return (
    <PageView
      title="Mes taches"
      subtitle="Priorites calculees depuis les vraies donnees metier du profil connecte."
      actions={
        <TextField
          select
          size="small"
          label="Priorite"
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          sx={{ minWidth: 160 }}
        >
          {["Toutes", "HAUTE", "MOYENNE", "BASSE"].map((item) => (
            <MenuItem key={item} value={item}>
              {item}
            </MenuItem>
          ))}
        </TextField>
      }
    >
      {tachesQuery.isLoading ? <Alert severity="info">Chargement des taches...</Alert> : null}
      {!tachesQuery.isLoading && rows.length === 0 ? (
        <Alert severity="success">Aucune tache urgente.</Alert>
      ) : null}
      <Grid container spacing={3}>
        {rows.map((item) => (
          <Grid item xs={12} md={6} lg={4} key={item.id}>
            <PageCard sx={{ height: "100%" }}>
              <Stack spacing={1.5} height="100%">
                <Stack direction="row" justifyContent="space-between" spacing={1}>
                  <Typography variant="h6" fontWeight={700}>
                    {item.titre}
                  </Typography>
                  <Chip size="small" label={item.priorite} color={item.priorite === "HAUTE" ? "error" : item.priorite === "MOYENNE" ? "warning" : "default"} />
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {item.module} | {item.description}
                </Typography>
                <Chip size="small" label={item.statut} variant="outlined" sx={{ alignSelf: "flex-start" }} />
                <Stack direction="row" spacing={1} mt="auto">
                  <Button variant="contained" color="secondary" onClick={() => navigate(item.lien)}>
                    Voir
                  </Button>
                  <Button variant="outlined" onClick={() => navigate(item.lien)}>
                    Traiter
                  </Button>
                </Stack>
              </Stack>
            </PageCard>
          </Grid>
        ))}
      </Grid>
    </PageView>
  );
};

export default MesTachesPage;
